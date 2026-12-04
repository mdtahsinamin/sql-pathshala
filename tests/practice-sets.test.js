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

  await go('#/learn/group-by', '#practiceSet .ps-card');
  const cards = await p.$$eval('#practiceSet .ps-card', els => els.map(e => e.dataset.k));
  ok('practice set below lesson', cards.length === 10, cards.join(' '));
  // open first and solve
  await p.click('#practiceSet .ps-card:nth-child(1) .ps-head [data-open]'); await p.waitForSelector('.ps-card.open .pr-editor .CodeMirror', { timeout: 20000 }); await wait(150);
  await p.evaluate(() => SB.activeEditor.setValue('SELECT dept_id, COUNT(*) FROM courses GROUP BY dept_id'));
  await p.click('#practiceSet .ps-card.open .toolbar > [data-act="run"]'); await wait(200);
  ok('practice question solved', await p.$eval('#practiceSet .ps-card:nth-child(1)', e => e.classList.contains('solved')));
  { const pt = await p.$eval('.ps-progress', e => e.textContent); ok('progress updates', /1\/10|১\/১০/.test(pt), pt.slice(0, 40)); }
  // wrong answer on second
  await p.click('#practiceSet .pr-status [data-open]'); await p.waitForSelector('.ps-card.open .pr-editor .CodeMirror', { timeout: 20000 }); await wait(150);   // "next question" button
  const openKey = await p.$eval('#practiceSet .ps-card.open', e => e.dataset.k);
  ok('next question opens', openKey === 'px:group-by:1', openKey);
  await p.evaluate(() => SB.activeEditor.setValue('SELECT course_id, AVG(marks) FROM enrollments GROUP BY course_id'));
  await p.click('#practiceSet .ps-card.open .toolbar > [data-act="run"]'); await wait(200);
  ok('wrong answer feedback', await p.$eval('#practiceSet .ps-card.open .pr-status', e => e.className.includes('bad')), await p.$eval('#practiceSet .ps-card.open .pr-status', e => e.textContent.slice(0, 80)));
  await p.click('#practiceSet .ps-card.open .toolbar [data-act="solution"]'); await wait(100);
  ok('peeking adds to review', await p.evaluate(() => !!SB.review.data['px:group-by:1']));
  // related job-prep question in the set uses the job DB
  await p.click('#practiceSet .ps-card:nth-child(4) .ps-head [data-open]'); await p.waitForSelector('.ps-card.open .pr-editor .CodeMirror', { timeout: 20000 }); await wait(150);
  await p.evaluate(() => SB.activeEditor.setValue('SELECT dept_id, COUNT(*) AS total FROM emp WHERE salary > 40000 GROUP BY dept_id;'));
  await p.click('#practiceSet .ps-card.open .toolbar > [data-act="run"]'); await wait(200);
  ok('related job question solvable in set', await p.$eval('#practiceSet .ps-card:nth-child(4)', e => e.classList.contains('solved')));
  ok('…and counts in job prep', await p.evaluate(() => !!SB.state.jobprep['j-count-25k'].solved));
  await p.screenshot({ path: OUT + '/ps-lesson.png' });

  // hub
  await go('#/practice', '.ps-hub-card');
  const hub = await p.$$('.ps-hub-card');
  ok('practice hub lists topics', hub.length >= 30, String(hub.length));
  await p.screenshot({ path: OUT + '/ps-hub.png' });
  await p.click('.ps-hub-card[href="#/learn/join/practice"]'); await wait(700);
  const y = await p.evaluate(() => document.getElementById('practiceSet').getBoundingClientRect().top);
  ok('hub link scrolls to practice set', y < 300, String(Math.round(y)));

  // review/mock integration
  await go('#/review/session?key=' + encodeURIComponent('px:group-by:1'), '.pr-editor .CodeMirror');
  ok('practice item works in review', true);
  // English
  await p.click('#langBtn'); await wait(200);
  await go('#/learn/join', '#practiceSet h2');
  ok('English practice set', /Practice set/.test(await p.$eval('#practiceSet h2', e => e.textContent)));
  await p.click('#langBtn');
  ok('XP counts practice', await p.evaluate(() => SB.stats().px === 1));
  await p.setViewport({ width: 390, height: 844, isMobile: true });
  await go('#/learn/where-num/practice', '#practiceSet .ps-card');
  ok('mobile no overflow', !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));
  ok('no JS errors', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(R.join('\n')); await b.close();
})().catch(e => { console.log(R.join('\n')); console.error('FATAL', e.message); process.exit(1); });
