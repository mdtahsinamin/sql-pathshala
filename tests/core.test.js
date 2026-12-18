const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
// End-to-end smoke test of SQL Pathshala in the real Chrome
const puppeteer = require('./browser');
const OUT = OUTDIR;
const BASE = 'http://127.0.0.1:8765/';
const results = [];
const ok = (name, cond, extra = '') => { results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`); };

(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--window-size=1440,1000'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource: the server responded with a status of 404/.test(m.text())) errors.push('console: ' + m.text()); });
  const go = async (hash, sel) => { await page.goto(BASE + hash, { waitUntil: 'networkidle0' }); if (sel) await page.waitForSelector(sel, { timeout: 15000 }); };
  const wait = ms => new Promise(r => setTimeout(r, ms * (+process.env.WAIT_SCALE || (process.env.CI ? 3 : 1))));

  await go('#/', '.hero');
  ok('home renders', await page.$('.hero') !== null);
  await page.screenshot({ path: OUT + '/e2e-home.png' });

  // lesson exercise: correct + wrong
  await go('#/learn/select', '.pr-editor .CodeMirror');
  await page.evaluate(() => SB.activeEditor.setValue('SELECT name FROM students'));
  await page.click('.toolbar > [data-act="run"]');
  ok('lesson exercise correct', await page.$eval('.pr-status', e => e.className.includes('ok')));
  await page.click('.task-pill[data-i="1"]');
  await page.evaluate(() => SB.activeEditor.setValue('SELECT name FROM students'));
  await page.click('.toolbar > [data-act="run"]');
  const bad = await page.$eval('.pr-status', e => [e.className, e.textContent]);
  ok('lesson exercise wrong gives feedback', bad[0].includes('bad'), bad[1].slice(0, 90));
  await page.click('[data-act="hint"]');
  ok('hint shows', await page.$eval('.pr-status', e => e.className.includes('info')));
  await page.screenshot({ path: OUT + '/e2e-lesson.png' });

  // quiz
  await go('#/learn/select', '.tab[data-tab="quiz"]');
  await page.click('.tab[data-tab="quiz"]');
  await page.click('.quiz-q[data-q="0"] .quiz-opt[data-k="1"]');
  ok('quiz answer recorded', await page.$eval('.quiz-q[data-q="0"] .quiz-explain', e => e.classList.contains('show')));

  // lesson example run + visualize from example
  await go('#/learn/group-by', '.ex-wrap');
  await page.click('.ex-wrap .ex-actions [data-act="run"]');
  ok('example runs inline', await page.$('.ex-wrap + .result .result-table') !== null);
  await page.click('.ex-wrap .ex-actions [data-act="viz"]');
  await page.waitForSelector('.modal .viz-step');
  const steps = await page.$$eval('.modal .viz-chip.on', els => els.map(e => e.textContent));
  ok('visualizer modal steps', steps.length >= 3, steps.join(' → '));
  await page.click('.modal [data-vstep="next"]'); await page.click('.modal [data-vstep="next"]');
  await page.screenshot({ path: OUT + '/e2e-viz-modal.png' });
  await page.evaluate(() => document.querySelector('.modal-x').click());

  // challenge
  await go('#/challenges/second-highest-salary', '.pr-editor .CodeMirror');
  await page.evaluate(() => SB.activeEditor.setValue('SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);'));
  await page.click('.toolbar > [data-act="run"]');
  ok('challenge solved', await page.$eval('.pr-status', e => e.className.includes('ok')));
  await page.click('.pr-status [data-act="solution"]');
  ok('challenge explanation', await page.$('.explain-box') !== null);

  // job prep: sql + mcq + viva
  await go('#/jobprep', '.jp-cats');
  ok('jobprep list', (await page.$$('.jp-item')).length > 50);
  await page.screenshot({ path: OUT + '/e2e-jobprep.png' });
  await go('#/jobprep/j-3rd-max', '.pr-editor .CodeMirror');
  await page.evaluate(() => SB.activeEditor.setValue('SELECT DISTINCT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET 2;'));
  await page.click('.toolbar > [data-act="run"]');
  ok('jobprep sql solved (job DB)', await page.$eval('.pr-status', e => e.className.includes('ok')));
  await go('#/jobprep/j-count-null', '.quiz-opt');
  await page.click('.quiz-opt[data-k="1"]');
  ok('jobprep mcq', await page.$eval('.quiz-opt[data-k="1"]', e => e.classList.contains('correct')));
  await page.click('details.tryit summary'); await wait(300);
  await page.click('#tryRun');
  ok('jobprep try-it runs', await page.$('#tryOut .result-table') !== null);
  await go('#/jobprep/l-acid', '#showAns');
  await page.click('#showAns');
  ok('viva answer reveals', await page.$eval('.explain-box', e => !e.hidden));

  // tutor offline
  await go('#/learn/where-num', '.pr-editor .CodeMirror');
  await page.evaluate(() => SB.activeEditor.setValue("SELECT * FROM students WHERE email = NULL AND COUNT(*) > 1"));
  await page.click('#tutorFab');
  await page.waitForSelector('#tutorPanel.open');
  await page.click('#tutorPanel [data-q="wrong"]'); await wait(200);
  const tmsg = await page.$$eval('#tMsgs .tmsg.bot', els => els[els.length - 1].textContent);
  ok('offline tutor finds mistakes', /IS NULL/.test(tmsg) && /HAVING/.test(tmsg), tmsg.slice(0, 120));
  await page.click('#tutorPanel [data-q="explain"]'); await wait(200);
  const tex = await page.$$eval('#tMsgs .tmsg.bot', els => els[els.length - 1].textContent);
  ok('offline tutor explains', /FROM/.test(tex) && /WHERE/.test(tex));
  await page.screenshot({ path: OUT + '/e2e-tutor.png' });
  await page.click('#tutorPanel [data-a="close"]');

  // playground + dialect + persistence
  await go('#/playground', '#pgEditor .CodeMirror');
  await page.evaluate(() => SB.activeEditor.setValue("CREATE TABLE notes (id INTEGER PRIMARY KEY, t TEXT); INSERT INTO notes (t) VALUES ('hi'); SELECT name || ' - ' || city AS label FROM students LIMIT 3 OFFSET 1;"));
  await page.click('.toolbar > [data-act="run"]');
  ok('playground runs', await page.$('#pgResult .result-table') !== null);
  await page.click('.pg-main [data-act="dialect"]');
  await page.waitForSelector('.dl-code pre');
  const my = await page.$eval('.dl-code pre', e => e.textContent);
  ok('dialect MySQL concat', /CONCAT\(name, ' - ', city\)/.test(my), my.replace(/\s+/g, ' ').slice(0, 140));
  await page.click('.dl-tabs [data-d="mssql"]');
  const ms = await page.$eval('.dl-code pre', e => e.textContent);
  ok('dialect SQL Server', /OFFSET 1 ROWS FETCH NEXT 3 ROWS ONLY/.test(ms) && /NVARCHAR|CONCAT/.test(ms), ms.replace(/\s+/g, ' ').slice(0, 160));
  await page.evaluate(() => document.querySelector('.modal-x').click());
  await go('#/playground', '#pgSchema');
  ok('playground DB persists across reload', await page.$eval('#pgSchema', e => e.textContent.includes('notes')));

  // database page
  await go('#/database', '.er-svg');
  ok('ER diagram', (await page.$$('.er-table')).length >= 9 && (await page.$$('.er-line')).length >= 5);
  await page.screenshot({ path: OUT + '/e2e-er.png', fullPage: false });
  await go('#/database?db=job', '.er-svg');
  ok('ER job DB', (await page.$$('.er-table')).length >= 9);

  // visualizer page
  await go('#/visualize', '.viz-step');
  ok('visualize page', await page.$('.viz-step .result-table') !== null);

  // profile
  await go('#/profile', '.stat-row');
  const xp = await page.$eval('.stat b', e => e.textContent);
  ok('profile XP', /\d|[০-৯]/.test(xp), xp);
  await page.screenshot({ path: OUT + '/e2e-profile.png' });

  // language switch
  await page.click('#langBtn'); await wait(300);
  const nav = await page.$eval('.topnav a[data-nav="learn"]', e => e.textContent);
  ok('language switch to English', /^\W*Lessons/.test(nav), nav);
  await go('#/learn/join', '.article h1');
  ok('English lesson content', await page.$eval('.article h1', e => e.textContent.startsWith('INNER JOIN')), await page.$eval('.article h1', e => e.textContent));
  await page.screenshot({ path: OUT + '/e2e-english.png' });
  await page.click('#langBtn'); await wait(200);

  // visualizer on every SELECT example/solution: count step failures
  const vizReport = await page.evaluate(() => {
    const sqls = [];
    const dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    LESSONS.forEach(l => { [...l.content.matchAll(/<pre class="ex">([\s\S]*?)<\/pre>/g)].forEach(m => sqls.push(dec(m[1]))); l.exercises.forEach(e => sqls.push(e.solution)); });
    CHALLENGES.forEach(c => sqls.push(c.solution));
    let total = 0, stepped = 0; const fails = [];
    sqls.forEach(s => {
      const p = SB.parseSelect(s); if (p.error) return;
      total++;
      const div = document.createElement('div'); SB.renderViz(div, s);
      if (div.querySelector('.viz-step')) stepped++; else fails.push(s.slice(0, 80) + ' :: ' + div.textContent.slice(0, 100));
    });
    return { total, stepped, fails };
  });
  ok('visualizer handles SELECTs', vizReport.fails.length === 0, `${vizReport.stepped}/${vizReport.total} stepped`);
  vizReport.fails.slice(0, 10).forEach(f => results.push('   viz-fail: ' + f));

  // mobile
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await go('#/jobprep/j-2nd-max', '.pr-editor');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok('mobile: no horizontal overflow', !overflow);
  await page.screenshot({ path: OUT + '/e2e-mobile.png' });

  ok('no JS errors', errors.length === 0, errors.slice(0, 5).join(' | '));
  console.log(results.join('\n'));
  await browser.close();
})().catch(e => { console.log(results.join('\n')); console.error('FATAL', e); process.exit(1); });
