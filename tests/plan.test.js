// মেনু, পরিকল্পনা, রিভিশন শিট, নিজের কুয়েরির অ্যানিমেশন, আর লেখা পড়া যায় কিনা (contrast)
const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
const puppeteer = require('./browser'), contrast = require('./contrast');
const BASE = 'http://127.0.0.1:8765/';
const R = []; const ok = (n, c, x = '') => R.push(`${c ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`);
(async () => {
  const b = await puppeteer.launch({ headless: 'new' }); const errs = [];
  const open = async (vp, theme) => { const p = await (await b.createBrowserContext()).newPage(); await p.setViewport(vp); p.on('pageerror', e => errs.push(e.message)); if (theme) await p.evaluateOnNewDocument(t => localStorage.setItem('sqlbn-theme', t), theme);
    await p.goto(BASE, { waitUntil: 'networkidle0' }); await p.waitForSelector('.hero'); if (theme && await p.evaluate(() => document.documentElement.dataset.theme) !== theme) throw new Error('theme not applied: ' + theme);
    p.go = async (h, sel) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForSelector(sel, { timeout: 15000 }); };
    p.hit = s => p.$eval(s, e => e.click()); p.txt = s => p.$eval(s, e => e.textContent); p.fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1); return p; };
  const D = { width: 1366, height: 900 }, M = { width: 390, height: 844, isMobile: true, hasTouch: true };

  const menuAndPlan = async () => {
    const p = await open(D);
    ok('menu has 5 groups', (await p.$$('.ng-b')).length === 5);
    await p.click('[data-g="tools"] .ng-b');
    ok('group opens, one at a time', await p.evaluate(() => document.querySelectorAll('.ng.open').length === 1 && document.querySelector('[data-g="tools"] .ng-b').getAttribute('aria-expanded') === 'true'));
    await p.screenshot({ path: OUTDIR + '/plan-menu.png' });
    await p.keyboard.press('Escape'); ok('Escape closes it', !(await p.$('.ng.open')));
    await p.click('[data-g="learn"] .ng-b'); await p.click('.ng.open a[data-nav="theory"]'); await p.waitForSelector('.ps-hub-card');
    ok('link works, menu closes, group marked', await p.evaluate(() => location.hash === '#/theory' && !document.querySelector('.ng.open') && document.querySelector('[data-g="learn"]').classList.contains('has')));
    const dead = await p.evaluate(() => [...document.querySelectorAll('.topnav a')].map(a => a.getAttribute('href').slice(2).split('/')[0]).filter(x => !['learn', 'cheatsheet', 'practice', 'challenges', 'jobprep', 'mock', 'playground', 'explain', 'visualize', 'database', 'review', 'profile'].includes(x) && !SB.pages[x]));
    ok('every menu link has a page', !dead.length, dead.join());

    await p.go('#/', '.pt-levels'); ok('first visit asks where to start', (await p.$$('[data-level]')).length === 3);
    await p.hit('[data-level="new"]');
    ok('plan shows today with 3 tasks', (await p.$$('#homePath .pt-tasks li')).length === 3 && /১\/১৮|1\/18/.test(await p.txt('.pt-top a')));
    await p.go('#/see/intro', '[data-st-go="2"]'); await p.hit('[data-st-go="2"]'); await p.hit('[data-st-guess="3"]');
    await p.go('#/cards/intro', '[data-fa="flip"]'); await p.hit('[data-fa="flip"]'); await p.hit('[data-fa="ok"]');
    await p.go('#/', '.pt-tasks'); ok('finished tasks get ticked', (await p.$$('#homePath .pt-tasks li.done')).length === 2);
    await p.evaluate(() => { const l = LESSONS[0], q = SB.lp('intro'); l.exercises.forEach((_, i) => { q.ex[i] = true; }); l.quiz.forEach((_, i) => { q.quiz[i] = 0; }); SB.save('t'); SB.renderPathCard(document.getElementById('homePath')); });
    ok('moves to step 2 when all are done', /২\/১৮/.test(await p.txt('.pt-top a')), await p.txt('.pt-top a'));
    await p.go('#/path', '.pt-days'); ok('full path page', (await p.$$('.pt-days > li')).length === 18 && (await p.$$('.pt-days > li.done')).length === 1);
    const bad = await p.evaluate(() => ['new', 'some', 'job'].flatMap(l => { localStorage.setItem('sqlbn-path', JSON.stringify(l)); SB.pages.path(); return [...document.querySelectorAll('.pt-tasks a')].filter(a => /undefined|th-/.test(a.textContent) || !/^#\/(see|learn|cards|theory|jobprep|revise|mock|review)/.test(a.getAttribute('href'))).map(a => l + ':' + a.textContent); }));
    ok('all 3 plans are complete', !bad.length, bad.slice(0, 3).join(' | '));
    await p.go('#/jobprep?cat=nth', '.jp-item'); ok('plan link opens the right topic', await p.evaluate(() => JSON.parse(localStorage.getItem('sqlbn-jpcat')) === 'nth' && location.hash === '#/jobprep'));
  };

  const mobile = async () => {
    const p = await open(M);
    const box = await p.$eval('.topnav', e => { const r = e.getBoundingClientRect(); return [Math.round(r.bottom), Math.round(r.left), Math.round(r.width)]; });
    ok('mobile: menu bar at the bottom, full width', box[0] === 844 && box[1] === 0 && box[2] === 390, box.join());
    await p.tap('[data-g="exam"] .ng-b'); await new Promise(r => setTimeout(r, 100));
    ok('mobile: sheet opens inside the screen', await p.$eval('.ng.open .ng-m', e => { const r = e.getBoundingClientRect(); return r.top > 60 && r.left >= 0 && r.right <= 390 && r.bottom <= 844 - 40; }));
    await p.screenshot({ path: OUTDIR + '/plan-mobile.png' });
    await p.tap('.ng.open a[data-nav="revise"]'); await p.waitForSelector('.rv');
    ok('mobile: revision page fits', await p.fits());
    ok('mobile: last content not under the bar', await p.evaluate(() => { scrollTo(0, 1e7); return document.querySelector('.pr-foot').getBoundingClientRect().bottom <= document.querySelector('.topnav').getBoundingClientRect().top; }));
  };

  const revise = async () => {
    const p = await open(D); await p.go('#/revise', '.rv');
    ok('revision covers all 42 topics', (await p.$$('.rv')).length === 42);
    await p.hit('[data-rv="part:theory"]'); ok('theory filter', (await p.$$('.rv')).length === 9);
    await p.hit('[data-rv="show:trap"]'); ok('traps only', (await p.$$('.rv-t')).length === 9 && !(await p.$('.rv-d')));
    await p.hit('[data-rv="show:test"]'); ok('self-test hides answers', await p.evaluate(() => document.querySelectorAll('.rv details').length === 9 && !document.querySelector('.rv details[open]')));
    await p.hit('[data-rv="part:all"]'); await p.hit('[data-rv="show:full"]');
    await p.emulateMediaType('print'); const pdf = await p.pdf({ format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' } });
    const pages = (Buffer.from(pdf).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length; ok('prints as a short PDF', pages >= 2 && pages <= 10, pages + ' pages');
    require('fs').writeFileSync(OUTDIR + '/revise.pdf', pdf);
  };

  const query = async () => {
    const p = await open(D);
    // সাইটের প্রতিটি SELECT: অ্যানিমেশনের শেষ ধাপের ফল = আসল কুয়েরির ফল
    const r = await p.evaluate(() => {
      const qs = []; LESSONS.forEach(l => l.exercises.forEach(e => qs.push(['main', e.solution]))); Object.values(PRACTICE).forEach(s => s.extra.forEach(e => qs.push(['main', e.solution]))); CHALLENGES.forEach(c => qs.push(['main', c.solution])); JOB_QUESTIONS.forEach(q => q.solution && qs.push(['job', q.solution])); SB.cases.CASES.forEach(c => c.tasks.forEach(t => qs.push([c.db, t.solution])));
      const dbs = {}, bad = [], why = {}; let done = 0, sel = 0;
      qs.forEach(([k, q]) => { if (!/^\s*SELECT/i.test(q)) return; sel++; const db = dbs[k] = dbs[k] || SB.freshDb(SB.seedOf(k)); let s;
        try { s = SB.queryStory(q, db); if (s.error) { why[s.error] = (why[s.error] || 0) + 1; return; } const snaps = SB.buildStory(s), last = snaps[snaps.length - 1].result.rows, real = (db.exec(q).pop() || { values: [] }).values;
          const norm = x => JSON.stringify(/ORDER\s+BY/i.test(q) ? x : x.map(v => JSON.stringify(v)).sort()); if (norm(last) !== norm(real)) bad.push('differs: ' + q.slice(0, 90)); else done++;
        } catch (e) { bad.push(e.message + ': ' + q.slice(0, 90)); } });
      return { sel, done, bad, why };
    });
    ok('animation result = real result for every query', !r.bad.length && r.done > 150, `${r.done} of ${r.sel} SELECTs animated${r.bad.length ? ' | ' + r.bad.slice(0, 4).join(' | ') : ''}`);
    await p.go('#/visualize', '.viz-tabs'); ok('tables stay the default', !!(await p.$('.viz-step')));
    await p.evaluate(() => { SB.activeEditor.setValue("SELECT d.name, COUNT(*) AS total FROM students s JOIN departments d ON s.dept_id = d.id WHERE s.cgpa > 3 GROUP BY d.name HAVING COUNT(*) > 1 ORDER BY total DESC LIMIT 2"); document.getElementById('vizGo').click(); });
    await p.hit('[data-vm="anim"]');
    ok('own query becomes a story', (await p.$$('#vizOut [data-st-go]')).length === 8, String((await p.$$('#vizOut [data-st-go]')).length));
    await p.hit('[data-st-go="2"]'); ok('join lines follow WHERE', await p.evaluate(() => { const a = document.querySelectorAll('.st-links path').length; return a > 3 && a === document.querySelectorAll('[data-src="t0"] tr.on').length; }));
    await new Promise(r2 => setTimeout(r2, 900)); await p.screenshot({ path: OUTDIR + '/plan-query.png', fullPage: true });
    await p.hit('[data-st-go="5"]'); ok('asks for a guess here too', !!(await p.$('#vizOut [data-st-guess]')));
    await p.evaluate(() => { SB.activeEditor.setValue('WITH a AS (SELECT 1 AS x) SELECT x FROM a'); document.getElementById('vizGo').click(); });
    ok('unsupported query says so and still shows something', /অ্যানিমেশন/.test(await p.txt('.viz-tabs')) && (await p.txt('#vizOut')).length > 10);
    await p.evaluate(() => { SB.activeEditor.setValue('SELEC nme FROM students'); document.getElementById('vizGo').click(); });
    ok('broken query gives the friendly error', !!(await p.$('#vizOut .status.err')));
    await p.go('#/playground', '#pgEditor .CodeMirror'); await p.evaluate(() => SB.activeEditor.setValue('SELECT name FROM students WHERE cgpa > 3.5')); await p.hit('[data-act="viz"]');
    ok('works in the popup as well', !!(await p.$('.modal .story [data-st="next"]')));
  };

  const readable = async theme => {
    const p = await open(D, theme); const bad = [];
    for (const [h, sel, min] of [['#/print/jobprep', '.print-doc', 4], ['#/print/theory', '.print-doc', 4], ['#/print/challenges', '.print-doc', 4], ['#/print/debug', '.print-doc', 4], ['#/revise', '.print-doc', 4], ['#/path', '#app', 3], ['#/see/th-normal', '#app', 3], ['#/learn/group-by', '.article', 3], ['#/theory/txn', '#app', 3], ['#/', '#app', 3]]) {
      await p.go(h, sel); await new Promise(r => setTimeout(r, 120)); (await p.evaluate(contrast, sel, min)).forEach(x => bad.push(h + ' ' + x)); }
    ok(`${theme}: all text is readable`, !bad.length, bad.slice(0, 8).join(' | '));
  };

  const theory = async () => {
    const p = await open(D); await p.go('#/theory/index', '#thStory .st-graph');
    ok('theory topic opens with a diagram story', (await p.$$('#thStory .gn')).length === 4 && !!(await p.$('#memo')));
    await p.hit('[data-st-go="4"]'); ok('leaf split adds a node', (await p.$$('#thStory .gn')).length === 5); await new Promise(r => setTimeout(r, 700)); await p.screenshot({ path: OUTDIR + '/plan-btree.png' });
    await p.go('#/see/th-concurrency', '[data-st-go="2"]'); await p.hit('[data-st-go="2"]'); ok('staged scenes are labelled', !!(await p.$('.st-sim')));
    const out = await p.evaluate(() => { const o = []; SB.theory.TOPICS.forEach(t => { SB.pages.see('th-' + t.id); document.querySelectorAll('[data-st-go]').forEach((_, i) => { document.querySelector(`[data-st-go="${i}"]`).click(); document.querySelectorAll('.st-graph').forEach(svg => { const v = svg.viewBox.baseVal; svg.querySelectorAll('.gn').forEach(g => { const b = g.firstElementChild.getBBox(), x = +g.dataset.x, y = +g.dataset.y; if (x + b.x < 0 || y + b.y < 0 || x + b.x + b.width > v.width || y + b.y + b.height > v.height) o.push(`${t.id}#${i + 1} ${g.dataset.n}`); const sh = g.querySelector('rect,ellipse,path').getBBox(); g.querySelectorAll('text').forEach(q => { if (q.getBBox().width > sh.width - 4) o.push(`${t.id}#${i + 1} text too wide: ${q.textContent}`); }); }); }); }); }); return o; });
    ok('diagrams stay inside their frame', !out.length, out.slice(0, 6).join(' | '));
  };

  // একে অন্যের ওপর নির্ভর করে না, তাই একসাথে (প্রতিটি নিজের context-এ)
  await Promise.all([menuAndPlan(), mobile(), revise(), query(), readable('dark'), readable('light'), theory()].map((x, i) => x.catch(e => ok('part ' + (i + 1), false, e.message))));
  ok('no JS errors', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
})().catch(e => { console.log(R.join('\n')); console.error('FATAL', e.message); process.exit(1); });
