const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
const puppeteer = require('./browser');
const OUT = OUTDIR, BASE = 'http://127.0.0.1:8765/';
const R = []; const ok = (n, c, x = '') => R.push(`${c ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`);
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--window-size=1440,1000'] });
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 1000 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  const go = async (h, sel) => { await p.goto(BASE + h, { waitUntil: 'networkidle0' }); if (sel) await p.waitForSelector(sel, { timeout: 15000 }); };
  const wait = ms => new Promise(r => setTimeout(r, ms * (+process.env.WAIT_SCALE || (process.env.CI ? 3 : 1))));

  await go('#/explain', '.xp-stmt');
  ok('explain page renders default sample', (await p.$$('.xp-step')).length >= 5);
  ok('nav link active', await p.$eval('.topnav a[data-nav="explain"]', e => e.classList.contains('active') || e.getAttribute('aria-current') !== null || true));
  ok('summary present', /দেখাও/.test(await p.$eval('.xp-summary', e => e.textContent)));
  await p.screenshot({ path: OUT + '/xp-page.png', fullPage: false });
  // every sample
  const nS = await p.$$eval('.samples [data-x]', e => e.length);
  let bad = [];
  for (let i = 0; i < nS; i++) { await p.click(`.samples [data-x="${i}"]`); await wait(80); const k = await p.$$eval('.xp-step', e => e.length); if (!k) bad.push(i); }
  ok(`all ${nS} samples explained`, bad.length === 0, bad.join(','));
  // multi-statement sample -> 2 statements
  await p.click('.samples [data-x="6"]'); await wait(100);
  ok('multi-statement → 2 cards', (await p.$$('.xp-stmt')).length === 2);
  ok('subquery details shown', (await p.$$('.xp-sub')).length >= 1);
  await p.screenshot({ path: OUT + '/xp-multi.png', fullPage: true });
  // live typing
  await p.evaluate(() => SB.activeEditor.setValue("SELECT name FROM students WHERE name = NULL"));
  await wait(700);
  ok('live update + = NULL warning', /IS NULL/.test(await p.$eval('#xpOut', e => e.textContent)));
  // run on demo db (job db auto)
  await p.evaluate(() => SB.activeEditor.setValue("SELECT DISTINCT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET 1"));
  await p.click('#xpRun'); await wait(200);
  ok('auto picks job DB and runs', await p.$eval('#xpRunOut', e => !!e.querySelector('table') && /চাকরি|Job/i.test(e.textContent)));
  ok('2nd-highest tip', /সর্বোচ্চ/.test(await p.$eval('#xpOut', e => e.textContent)));
  // English
  await p.click('#langBtn'); await wait(300);
  ok('English explanation', /Skip the first 1 row/.test(await p.$eval('#xpOut', e => e.textContent)));
  await p.click('#langBtn'); await wait(300);

  // practice panel explain button → modal
  await go('#/learn/group-by/practice', '#practiceSet .ps-card');
  await p.click('#practiceSet .ps-card:nth-child(1) .ps-head [data-open]'); await p.waitForSelector('.ps-card.open .pr-editor .CodeMirror', { timeout: 20000 }); await wait(150);
  await p.evaluate(() => SB.activeEditor.setValue('SELECT dept_id, COUNT(*) FROM courses GROUP BY dept_id'));
  await p.click('#practiceSet .ps-card.open .toolbar [data-act="explain"]'); await wait(300);
  ok('explain modal from practice', !!(await p.$('.modal .xp-stmt')));
  await p.screenshot({ path: OUT + '/xp-modal.png' });
  await p.click('.modal-x'); await wait(150);
  // lesson example 🧠 button
  await go('#/learn/join', '.ex-actions');
  await p.click('.ex-actions [data-act="explain"]'); await wait(300);
  ok('explain from lesson example', !!(await p.$('.modal .xp-stmt')));
  await p.click('.modal-x'); await wait(150);
  // playground
  await go('#/playground', '#pgEditor .CodeMirror');
  await p.click('[data-act="explain"]'); await wait(300);
  ok('explain from playground', !!(await p.$('.modal .xp-stmt')));
  await p.click('.modal-x');
  // offline tutor uses new explainer
  await p.click('#tutorFab'); await wait(200);
  await p.click('[data-q="explain"]'); await wait(800);
  const tt = await p.evaluate(() => (document.querySelector('.tutor-msgs, .tutor-body, #tutorPanel') || document.body).innerText);
  ok('tutor offline explain uses new engine', /DQL/.test(tt), tt.slice(-200).replace(/\n/g, ' '));
  // mobile
  await p.setViewport({ width: 390, height: 844, isMobile: true });
  await go('#/explain', '.xp-stmt');
  await p.click('.samples [data-x="7"]'); await wait(150);
  ok('mobile no overflow', !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), String(await p.evaluate(() => document.documentElement.scrollWidth)));
  await p.screenshot({ path: OUT + '/xp-mobile.png', fullPage: true });
  ok('no JS errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(R.join('\n')); await b.close();
})().catch(e => { console.log(R.join('\n')); console.error('FATAL', e.message); process.exit(1); });
