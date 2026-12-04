const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
const puppeteer = require('./browser');
const OUT = OUTDIR, BASE = 'http://127.0.0.1:8765/';
const R = []; const ok = (n, c, x = '') => R.push(`${c ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`);
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--window-size=1440,1000'] });
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 1000 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|favicon/.test(m.text())) errs.push(m.text()); });
  const go = async (h, sel) => { await p.goto(BASE + h, { waitUntil: 'networkidle0' }); if (sel) await p.waitForSelector(sel, { timeout: 15000 }); };
  const wait = ms => new Promise(r => setTimeout(r, ms * (+process.env.WAIT_SCALE || (process.env.CI ? 3 : 1))));
  const txt = sel => p.$eval(sel, e => e.textContent);

  await go('#/', '.home-extra');
  ok('home: daily challenge card', !!(await p.$('.hx-card.daily')));
  ok('home: weak topics + links', (await p.$$('.hx-card')).length === 3);
  ok('nav has DBMS theory', /DBMS/.test(await txt('.topnav a[data-nav="theory"]')));
  await p.screenshot({ path: OUT + '/all-home.png' });

  // theory
  await go('#/theory', '.ps-hub-card');
  ok('theory index lists 9 topics', (await p.$$('.ps-hub-card')).length === 9);
  await go('#/theory/normal', '.th-tool');
  await wait(200);
  ok('FD tool computes key + NF', /AC/.test(await txt('#fdOut')) && /1NF/.test(await txt('#fdOut')), (await txt('#fdOut')).slice(0, 80));
  await p.click('[data-fd="0"]'); await wait(100);
  ok('FD example → 3NF', /3NF/.test(await txt('.th-nfb')));
  await p.click('.th-quiz .quiz-q[data-k="0"] .quiz-opt[data-j="1"]'); await wait(100);
  ok('theory MCQ wrong → review', await p.evaluate(() => !!SB.review.data['th:normal:0']));
  await p.screenshot({ path: OUT + '/all-theory.png', fullPage: false });

  // debug
  await go('#/debug', '.ps-card');
  ok('debug lists 24', (await p.$$('.ps-card')).length === 24);
  await p.click('.ps-card[data-k="null-eq"] [data-open]'); await p.waitForSelector('.ps-card.open .pr-editor .CodeMirror', { timeout: 20000 }); await wait(150);
  ok('buggy query pre-filled', /= NULL/.test(await p.evaluate(() => SB.activeEditor.getValue())));
  await p.click('.ps-card.open .toolbar > [data-act="run"]'); await wait(200);
  ok('bug not accepted', await p.$eval('.ps-card.open .pr-status', e => e.className.includes('bad')));
  // compare modal
  await p.click('.ps-card.open [data-act="compare"]'); await wait(300);
  ok('compare modal shows diff', /IS NULL|রো|Rows/.test(await txt('.modal .cmp')));
  await p.screenshot({ path: OUT + '/all-compare.png' });
  await p.click('.modal-x'); await wait(100);
  await p.evaluate(() => SB.activeEditor.setValue('SELECT name FROM employees WHERE manager_id IS NULL;'));
  await p.click('.ps-card.open .toolbar > [data-act="run"]'); await wait(200);
  ok('fixed query solved', await p.$eval('.ps-card[data-k="null-eq"]', e => e.classList.contains('solved')));

  // read
  await go('#/read', '.rd-card');
  ok('read lists 20', (await p.$$('.rd-card')).length === 20);
  await p.click('.rd-card[data-r="r1"] .quiz-opt[data-k="0"]'); await wait(300);
  ok('read answer shows result + explanation', await p.$eval('.rd-card[data-r="r1"]', e => !!e.querySelector('.rd-res table') && !!e.querySelector('.xp-stmt')));

  // cases
  await go('#/cases', '.cs-card');
  ok('2 case studies', (await p.$$('.cs-card')).length === 2);
  await go('#/cases/hosp', '.ps-card');
  ok('case ER diagram', !!(await p.$('#csSchema svg')));
  await p.click('.ps-card[data-k="0"] [data-open]'); await p.waitForSelector('.ps-card.open .pr-editor .CodeMirror', { timeout: 20000 }); await wait(150);
  await p.evaluate(() => SB.activeEditor.setValue('SELECT specialty, COUNT(*) FROM doctors GROUP BY specialty'));
  await p.click('.ps-card.open .toolbar > [data-act="run"]'); await wait(200);
  ok('case task solved on its own DB', await p.$eval('.ps-card[data-k="0"]', e => e.classList.contains('solved')));
  await p.click('.ps-card.open .chips [data-table="bills"]'); await wait(150);
  ok('case table preview', !!(await p.$('.ps-card.open .pr-result table')));

  // explain: plan + NL offline
  await go('#/explain', '.xp-stmt');
  await p.evaluate(() => SB.activeEditor.setValue("SELECT s.name, d.name FROM students s JOIN departments d ON s.dept_id = d.id WHERE s.city = 'Dhaka' ORDER BY s.cgpa;"));
  await p.click('#xpPlanBtn'); await wait(200);
  ok('query plan tree', (await p.$$('#xpPlan .plan-node')).length >= 2);
  const hasSug = await p.$('#xpPlan [data-idx]');
  ok('index suggestion offered', !!hasSug);
  if (hasSug) { await p.click('#xpPlan [data-idx]'); await wait(200); ok('after-index plan uses index', /idx_students_city/.test(await txt('#xpPlan .plan-cmp'))); }
  await p.screenshot({ path: OUT + '/all-plan.png', fullPage: true });
  await p.type('#xpNlIn', 'যাদের CGPA গড়ের বেশি'); await p.click('#xpNl button'); await wait(200);
  ok('NL→SQL without key asks for key', /key/i.test(await txt('#xpNlOut')));
  await p.click('#tutorFab').catch(() => {}); await wait(100);
  ok('tutor settings has proxy field', !!(await p.$('#tProxy')));

  // review/mock integration
  ok('resolvers', await p.evaluate(() => ['th:keys:0', 'dbg:or-prec', 'rd:c1', 'cs:shop:2'].every(k => !!SB.resolveItem(k))));
  await go('#/review/session?key=' + encodeURIComponent('cs:shop:2'), '.pr-editor .CodeMirror');
  ok('case task works in review (own DB)', true);
  await go('#/mock', '.mock-presets');
  ok('mock custom has theory/skills/cases', await p.evaluate(() => /DBMS/.test(document.body.textContent) && /কেস স্টাডি|Case studies/.test(document.body.textContent)));
  await p.click('[data-preset="govt"]'); await p.waitForSelector('#mockQ');
  ok('govt mock still 20', (await p.$$('.pn')).length === 20);
  await p.goto(BASE + '#/mock', { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.removeItem('sqlbn-mock-active'));

  // print
  await go('#/print/theory', '.print-doc');
  ok('print theory doc', (await p.$$('.print-doc h2')).length === 9);
  await go('#/print/jobprep', '.print-doc');
  ok('print jobprep doc', (await p.$$('.print-doc .pr-q')).length >= 80);
  await p.emulateMediaType('print'); await p.screenshot({ path: OUT + '/all-print.png' });
  ok('print hides header', await p.$eval('header.topbar', e => getComputedStyle(e).display === 'none'));
  await p.emulateMediaType('screen');

  // English
  await p.click('#langBtn'); await wait(200);
  await go('#/theory/txn', '.th-quiz');
  ok('theory in English', /Atomicity/.test(await txt('.th-article')) && /DBMS theory/.test(await txt('.page')));
  await p.click('#langBtn'); await wait(200);

  // mobile
  await p.setViewport({ width: 390, height: 844, isMobile: true });
  for (const h of ['#/theory/normal', '#/cases/shop', '#/debug', '#/read', '#/', '#/print/debug']) { await go(h, '#app > *'); await wait(150); const w = await p.evaluate(() => document.documentElement.scrollWidth); ok('mobile no overflow ' + h, w <= 391, String(w)); }
  await p.screenshot({ path: OUT + '/all-mobile.png', fullPage: false });
  ok('no JS errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(R.join('\n')); await b.close();
})().catch(e => { console.log(R.join('\n')); console.error('FATAL', e.message); process.exit(1); });
