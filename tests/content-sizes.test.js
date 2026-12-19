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

  // every lesson practice set = 10
  await go('#/', '.hero');
  const sizes = await p.evaluate(() => Object.fromEntries(Object.keys(PRACTICE).map(k => [k, [...PRACTICE[k].extra, ...PRACTICE[k].related].length])));
  ok('every topic has 10 practice questions', Object.values(sizes).every(v => v === 10), `${Object.keys(sizes).length} topics`);
  ok('100 challenges loaded', (await p.evaluate(() => CHALLENGES.length)) === 100);
  // all practice items resolvable
  const unresolved = await p.evaluate(() => Object.entries(PRACTICE).flatMap(([id, ps]) => [...ps.extra.map((_, i) => `px:${id}:${i}`), ...ps.related]).filter(k => !SB.resolveItem(k)));
  ok('all practice items resolve', unresolved.length === 0, unresolved.slice(0, 5).join(','));

  // practice set on a DDL topic: solve one
  await go('#/learn/drop/practice', '#practiceSet .ps-card');
  ok('drop topic shows 10 cards', (await p.$$('#practiceSet .ps-card')).length === 10);
  await p.$eval('#practiceSet .ps-card:nth-child(1) .ps-head [data-open]', e => e.click()); await p.waitForSelector('.ps-card.open .pr-editor .CodeMirror', { timeout: 20000 }); await wait(150);
  await p.evaluate(() => SB.activeEditor.setValue('DROP TABLE newsletter;'));
  await p.$eval('#practiceSet .ps-card.open .toolbar > [data-act="run"]', e => e.click()); await wait(200);
  ok('DDL practice checked correct', await p.$eval('#practiceSet .ps-card:nth-child(1)', e => e.classList.contains('solved')));

  // challenges page: search + topic filter
  await go('#/challenges', '#chSearch');
  ok('challenge cards = 100', (await p.$$('.ch-card')).length === 100);
  await p.type('#chSearch', 'salary'); await wait(100);
  const vis = await p.$$eval('.ch-card', els => els.filter(e => !e.hidden).length);
  ok('search filters', vis > 0 && vis < 100, String(vis));
  await p.evaluate(() => { document.getElementById('chSearch').value = ''; document.getElementById('chSearch').dispatchEvent(new Event('input')); });
  await p.select('#chTopic', 'window'); await wait(100);
  const visT = await p.$$eval('.ch-card', els => els.filter(e => !e.hidden).length);
  ok('topic filter', visT >= 5 && visT < 100, String(visT));
  await p.screenshot({ path: OUT + '/v6-challenges.png' });
  await p.select('#chTopic', '');
  // solve a new challenge
  await go('#/challenges/ct-fibonacci', '.pr-editor .CodeMirror');
  await p.evaluate(() => SB.activeEditor.setValue('WITH RECURSIVE f(n, a, b) AS (SELECT 1, 0, 1 UNION ALL SELECT n + 1, b, a + b FROM f WHERE n < 10) SELECT a FROM f;'));
  await p.$eval('.toolbar > [data-act="run"]', e => e.click()); await wait(200);
  ok('new challenge solvable', await p.$eval('.pr-status', e => e.className.includes('ok')));

  // job prep English-first
  await go('#/jobprep/j-2nd-max', '.exam-q');
  const q = await p.$eval('.exam-q', e => ({ en: e.querySelector('.q-en').textContent, bn: !!e.querySelector('.q-bn') }));
  ok('job question in English (exam style)', /^Consider the table emp/.test(q.en) && /second highest salary/.test(q.en), q.en.slice(0, 70));
  ok('Bangla translation shown in Bangla mode', q.bn);
  await p.screenshot({ path: OUT + '/v6-job.png' });
  await go('#/jobprep', '.jp-item');
  const first = await p.$eval('.jp-item .jp-q', e => e.textContent);
  ok('job list in English', /^Write an SQL statement/.test(first), first.slice(0, 60));
  await p.$eval('#langBtn', e => e.click()); await wait(200);
  await go('#/jobprep/j-2nd-max', '.exam-q');
  ok('English mode hides Bangla line', !(await p.$('.exam-q .q-bn')));
  await p.$eval('#langBtn', e => e.click()); await wait(200);
  // mock uses English job wording
  await go('#/mock', '.mock-presets'); await p.$eval('[data-preset="govt"]', e => e.click()); await p.waitForSelector('#mockQ');
  ok('govt mock has 20 questions', (await p.$$('.pn')).length === 20);
  await p.goto(BASE + '#/mock', { waitUntil: 'networkidle0' });
  await p.evaluate(() => localStorage.removeItem('sqlbn-mock-active'));
  ok('no JS errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(R.join('\n')); await b.close();
})().catch(e => { console.log(R.join('\n')); console.error('FATAL', e.message); process.exit(1); });
