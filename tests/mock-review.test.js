const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
const puppeteer = require('./browser');
const OUT = OUTDIR, BASE = 'http://127.0.0.1:8765/';
const R = []; const ok = (n, c, x = '') => R.push(`${c ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`);
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--window-size=1440,1000'] });
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 1000 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  p.on('dialog', d => d.accept());
  const go = async (h, sel) => { await p.goto(BASE + h, { waitUntil: 'networkidle0' }); if (sel) await p.waitForSelector(sel, { timeout: 15000 }); };
  const wait = ms => new Promise(r => setTimeout(r, ms * (+process.env.WAIT_SCALE || (process.env.CI ? 3 : 1))));

  // 1) Wrong answers elsewhere feed the review list
  await go('#/learn/select', '.tab[data-tab="quiz"]');
  await p.click('.tab[data-tab="quiz"]');
  await p.click('.quiz-q[data-q="0"] .quiz-opt[data-k="0"]');          // wrong (answer 1)
  await go('#/jobprep/j-count-null', '.quiz-opt'); await p.click('.quiz-opt[data-k="0"]'); // wrong
  await go('#/jobprep/j-2nd-max', '.pr-editor .CodeMirror'); await p.click('.toolbar [data-act="solution"]'); // peeked
  const rvKeys = await p.evaluate(() => Object.keys(SB.review.data));
  ok('wrong answers recorded for review', rvKeys.length === 3, rvKeys.join(', '));
  const navCount = await p.$eval('.topnav a[data-nav="review"]', e => e.textContent);
  ok('nav shows due count', /3|৩/.test(navCount), navCount);

  // 2) Review session: answer the MCQ correctly → moves to box 2
  await go('#/review', '.leitner');
  await p.screenshot({ path: OUT + '/m-review.png' });
  await go('#/review/session?key=' + encodeURIComponent('job:j-count-null'), '.quiz-opt');
  await p.click('.quiz-opt[data-k="1"]');
  const box = await p.evaluate(() => SB.review.data['job:j-count-null']);
  ok('review correct → box up & due later', box.box === 1 && box.due > new Date().toISOString().slice(0, 10), JSON.stringify(box));
  await go('#/review/session?key=' + encodeURIComponent('job:j-2nd-max'), '.pr-editor .CodeMirror');
  await p.evaluate(() => SB.activeEditor.setValue('SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp);'));
  await p.click('.toolbar > [data-act="run"]'); await wait(200);
  const box2 = await p.evaluate(() => SB.review.data['job:j-2nd-max']);
  ok('review SQL correct → box up', box2.box === 1, JSON.stringify(box2));

  // 3) Mock test: quick preset
  await go('#/mock', '.mock-presets');
  await p.screenshot({ path: OUT + '/m-setup.png' });
  await p.click('[data-preset="quick"]');
  await p.waitForSelector('#mockQ .task-box');
  const meta = await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('sqlbn-mock-active')); return { n: e.keys.length, kinds: e.keys.map(k => k.split(':')[0]) }; });
  ok('quick mock built (10 questions)', meta.n === 10, meta.kinds.join(','));
  // answer: first MCQ correctly via known answer, the SQL ones correctly using solutions, rest skip
  const plan = await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('sqlbn-mock-active')); return e.keys.map(k => k); });
  await p.screenshot({ path: OUT + '/m-exam.png' });
  for (let i = 0; i < plan.length; i++) {
    await p.click(`.pn[data-go="${i}"]`); await wait(60);
    const info = await p.evaluate(k => { const [t, a, b] = k.split(':');
      if (t === 'job') { const q = JOB_QUESTIONS.find(x => x.id === a); return { kind: q.type, answer: q.answer, sol: q.solution }; }
      if (t === 'quiz') { const l = LESSONS.find(x => x.id === a); return { kind: 'mcq', answer: l.quiz[+b].answer }; }
      if (t === 'ch') { const c = CHALLENGES.find(x => x.id === a); return { kind: 'sql', sol: c.solution }; }
      if (t === 'px') return { kind: 'sql', sol: PRACTICE[a].extra[+b].solution };
      const it = SB.resolveItem(k); return it ? { kind: it.kind, answer: it.answer, sol: it.ex && it.ex.solution } : {}; }, plan[i]);
    if (i === 1) continue;                                                     // skip one
    if (info.kind === 'mcq') await p.click(`.quiz-opt[data-opt="${i === 2 ? (info.answer + 1) % 4 : info.answer}"]`); // #3 wrong
    if (info.kind === 'sql') { await p.evaluate(s => SB.activeEditor.setValue(s), info.sol); await p.click('[data-x="run"]'); }
  }
  ok('timer running', /\d|[০-৯]/.test(await p.$eval('#mockTimer', e => e.textContent)));
  await p.click('[data-x="flag"]');
  ok('flag works', await p.$eval(`.pn.cur`, e => e.classList.contains('flag')));
  // reload mid-exam keeps state
  await go('#/mock/exam', '#mockQ');
  ok('exam survives reload', (await p.$$('.pn.ans')).length >= 8);
  await p.click('.mock-bar [data-x="submit"]');
  await p.waitForSelector('.mock-review-list', { timeout: 20000 });
  const res = await p.evaluate(() => JSON.parse(localStorage.getItem('sqlbn-mock-last')));
  const right = res.items.filter(x => x.correct).length;
  ok('grading: 8 right, 1 wrong, 1 skipped', right === 8 && res.items.filter(x => !x.answered).length === 1, `score ${res.score}/${res.total} (${res.pct}%)`);
  ok('topic analysis shown', (await p.$$('.tp-row')).length >= 1);
  await p.screenshot({ path: OUT + '/m-result.png', fullPage: false });
  const rvAfter = await p.evaluate(() => Object.keys(SB.review.data).length);
  const missing = await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('sqlbn-mock-last')); return r.items.filter(x => x.kind !== 'viva' && x.correct !== true).map(x => x.key).filter(k => !SB.review.data[k] || SB.review.data[k].mastered); });
  ok('mock wrong+skipped added to review', missing.length === 0, `total ${rvAfter}, missing ${missing.join(',')}`);
  ok('history saved', (await p.evaluate(() => JSON.parse(localStorage.getItem('sqlbn-mock-history')).length)) === 1);

  // 4) Lecturer preset with viva self-grading
  await go('#/mock', '.mock-presets'); await p.click('[data-preset="lecturer"]'); await p.waitForSelector('#mockQ');
  const lk = await p.evaluate(() => JSON.parse(localStorage.getItem('sqlbn-mock-active')).keys);
  const vi = await p.evaluate(ks => ks.findIndex(k => { const q = JOB_QUESTIONS.find(x => 'job:' + x.id === k); return k.startsWith('lec:') || (q && q.type === 'viva'); }), lk);
  await p.click(`.pn[data-go="${vi}"]`); await p.type('#mockTxt', 'ACID means atomicity consistency isolation durability');
  await p.click('.mock-bar [data-x="submit"]'); await p.waitForSelector('.self-grade button');
  const before = await p.evaluate(() => JSON.parse(localStorage.getItem('sqlbn-mock-last')).score);
  await p.click(`.self-grade button[data-self="${vi}"][data-v="2"]`); await wait(200);
  const after = await p.evaluate(() => JSON.parse(localStorage.getItem('sqlbn-mock-last')).score);
  ok('viva self-grade updates score', after === before + 2, `${before} → ${after}`);

  // 5) mock from wrong answers + retest
  await go('#/mock', '.mock-presets');
  ok('"from my wrong answers" enabled', !(await p.$eval('[data-preset="wrong"]', e => e.disabled)));
  await p.click('[data-preset="wrong"]'); await p.waitForSelector('#mockQ');
  ok('wrong-answer mock built', (await p.$$('.pn')).length >= 5);
  await p.click('.mock-bar [data-x="submit"]'); await p.waitForSelector('.mock-review-list');
  ok('history trend has 3 entries', (await p.evaluate(() => JSON.parse(localStorage.getItem('sqlbn-mock-history')).length)) === 3);
  await go('#/mock', '.trend'); ok('trend chart', true);

  // 6) English + mobile
  await p.click('#langBtn'); await wait(200);
  await go('#/review', '.leitner'); ok('review page in English', /Wrong-answer review/.test(await p.$eval('h1', e => e.textContent)));
  await p.click('#langBtn');
  await p.setViewport({ width: 390, height: 844, isMobile: true });
  await go('#/mock', '.mock-presets'); await p.click('[data-preset="quick"]'); await p.waitForSelector('#mockQ');
  ok('mobile exam no overflow', !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));
  await p.screenshot({ path: OUT + '/m-mobile.png' });
  ok('no JS errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(R.join('\n')); await b.close();
})().catch(e => { console.log(R.join('\n')); console.error('FATAL', e.message); process.exit(1); });
