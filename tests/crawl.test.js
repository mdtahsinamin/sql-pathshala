const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
// পুরো সাইট ক্রল: প্রতিটি রুটে এরর, খালি পেজ, ওভারফ্লো, ভাঙা লিংক, "undefined/NaN" ফাঁস
const puppeteer = require('./browser');
const BASE = 'http://127.0.0.1:8765/';
const issues = []; const add = (r, m) => issues.push(`${r}  →  ${m}`);
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
  const p = await b.newPage();
  const watch = (p, at) => { p.on('pageerror', e => add(at(), 'JS ERROR: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/404|favicon|Failed to load resource/.test(m.text())) add(at(), 'console: ' + m.text().slice(0, 150)); }); };
  watch(p, () => 'start');
  await p.setViewport({ width: 1366, height: 900 });
  await p.goto(BASE + '#/', { waitUntil: 'networkidle0' }); await p.waitForSelector('.hero');
  const routes = await p.evaluate(() => {
    const r = ['#/', '#/practice', '#/challenges', '#/jobprep', '#/mock', '#/review', '#/playground', '#/visualize', '#/explain', '#/database', '#/database?db=job', '#/cheatsheet', '#/profile', '#/theory', '#/debug', '#/read', '#/cases', '#/see', '#/cards', '#/path', '#/revise', '#/lecturer', '#/lecturer/asked', '#/lecturer/sim', '#/lecturer/exam', '#/lecturer/demo', '#/lecturer/formulas', '#/print/lec-formulas', '#/print/lec-demo', '#/lab', '#/print/lec', '#/print/jobprep', '#/print/theory', '#/print/challenges', '#/print/debug'];
    LESSONS.forEach(l => r.push('#/learn/' + l.id));
    CHALLENGES.forEach(c => r.push('#/challenges/' + c.id));
    JOB_QUESTIONS.forEach(q => r.push('#/jobprep/' + q.id));
    Object.keys(STORIES).forEach(id => r.push('#/see/' + id));
    LECT.forEach(s => r.push('#/lecturer/' + s.id, '#/lecturer/' + s.id + '/viva')); Object.keys(SB.lab.TOOLS).forEach(t => r.push('#/lab/' + t)); Object.keys(SB.lecturer.drill.KINDS).forEach(k => r.push('#/lecturer/drill/' + k)); SB.lecturer.demo.DEMOS.forEach(d => r.push('#/lecturer/demo/' + d.id));
    SB.theory.TOPICS.forEach(t => r.push('#/theory/' + t.id));
    SB.cases.CASES.forEach(c => r.push('#/cases/' + c.id));
    return r;
  });
  const validHash = await p.evaluate(() => {
    const ok = new Set(); LESSONS.forEach(l => { ok.add('learn/' + l.id); ok.add('learn/' + l.id + '/practice'); });
    CHALLENGES.forEach(c => ok.add('challenges/' + c.id)); JOB_QUESTIONS.forEach(q => ok.add('jobprep/' + q.id));
    SB.theory.TOPICS.forEach(t => ok.add('theory/' + t.id)); SB.cases.CASES.forEach(c => ok.add('cases/' + c.id)); SB.skills.DEBUG.forEach(d => ok.add('debug/' + d.id));
    LECT.forEach(s => { ok.add('lecturer/' + s.id); ok.add('lecturer/' + s.id + '/viva'); }); Object.keys(SB.lecturer.drill.KINDS).forEach(k => ok.add('lecturer/drill/' + k)); SB.lecturer.demo.DEMOS.forEach(d => ok.add('lecturer/demo/' + d.id));
    Object.keys(STORIES).forEach(id => { ok.add('see/' + id); ok.add('cards/' + id); });
    return [...ok];
  });
  const valid = new Set(validHash);
  const tops = new Set(['', 'practice', 'challenges', 'jobprep', 'mock', 'review', 'playground', 'visualize', 'explain', 'database', 'cheatsheet', 'profile', 'theory', 'debug', 'read', 'cases', 'see', 'cards', 'path', 'revise', 'print', 'lecturer', 'lecturer/asked', 'lecturer/sim', 'lecturer/exam', 'lecturer/drill', 'lecturer/demo', 'lecturer/formulas', 'lab', 'learn', 'mock/exam', 'mock/result', 'review/session']);
  const checkPage = async (p, route, label) => {
    const res = await p.evaluate(() => {
      const app = document.getElementById('app'); const txt = app.innerText;
      const links = [...document.querySelectorAll('#app a[href^="#/"]')].map(a => a.getAttribute('href'));
      return { len: txt.trim().length, leak: (txt.match(/\bundefined\b(?! (?:behaviour|reference))|\bNaN\b|\[object Object\]/g) || []).slice(0, 3), over: document.documentElement.scrollWidth - innerWidth, links,
        bnInEn: I18N.lang === 'en' ? (txt.replace(/বাংলায়:[^\n]*/g, '').match(/[\u0980-\u09FF]+/g) || []).length : 0 };
    });
    if (res.len < 40) add(route + label, 'page nearly empty');
    if (res.leak.length) add(route + label, 'text leak: ' + res.leak.join(','));
    if (res.over > 1) add(route + label, 'horizontal overflow ' + res.over + 'px');
    if (res.bnInEn > 25) add(route + label, `English mode has ${res.bnInEn} Bangla words`);
    res.links.forEach(h => { const path = h.slice(2).split('?')[0]; if (!path || tops.has(path) || valid.has(path) || /^(print|lab)\//.test(path) || /^review\/session/.test(path)) return; add(route + label, 'possibly broken link ' + h); });
  };
  // ভাষা × পর্দার চারটি সংমিশ্রণ একসাথে, প্রতিটি আলাদা browser context-এ
  const main = p;
  await Promise.all([['bn', 1366], ['bn', 390], ['en', 1366], ['en', 390]].map(async ([lang, w]) => {
      const p = await (await b.createBrowserContext()).newPage(); let cur = ''; watch(p, () => cur);
      await p.setViewport({ width: w, height: 900, isMobile: w < 500 });
      await p.goto(BASE + '#/', { waitUntil: 'networkidle0' }); await p.waitForSelector('.hero');
      if (lang === 'en') { await p.$eval('#langBtn', e => e.click()); if (await p.evaluate(() => I18N.lang) !== 'en') add(lang + w, 'language did not switch'); }
      for (const r of routes) {
        cur = `[${lang} ${w}] ${r}`;
        await p.evaluate(h => { location.hash = h; }, r.slice(1)); await new Promise(x => setTimeout(x, (r.includes('learn/') || r.includes('print') ? 260 : 140) * (+process.env.WAIT_SCALE || (process.env.CI ? 3 : 1))));
        await checkPage(p, r, ` [${lang} ${w}]`);
      }
  }));
  // প্রতিটি SQL প্রশ্নে "যে টেবিল লাগবে" বক্স পাওয়া যাবে কিনা
  const noNeed = await main.evaluate(() => {
    const out = []; const seedOf = SB.seedOf;
    const chk = (k, sol, check, seed) => { if (/^\s*(CREATE|DROP|ALTER)\s/i.test(sol) && !/\b(FROM|INTO|UPDATE)\b/i.test(sol)) return; if (!SB.neededTables(sol + ' ; ' + (check || ''), seedOf(seed)).length) out.push(k + ' :: ' + sol.slice(0, 70)); };
    LESSONS.forEach(l => l.exercises.forEach((e, i) => chk(`ex:${l.id}:${i}`, e.solution, e.check, 'main')));
    Object.entries(PRACTICE).forEach(([id, ps]) => ps.extra.forEach((x, i) => chk(`px:${id}:${i}`, x.solution, x.check, 'main')));
    CHALLENGES.forEach(c => chk('ch:' + c.id, c.solution, c.check, 'main'));
    JOB_QUESTIONS.filter(q => q.solution).forEach(q => chk('job:' + q.id, q.solution, q.check, 'job'));
    SB.cases.CASES.forEach(cs => cs.tasks.forEach((k, i) => chk(`cs:${cs.id}:${i}`, k.solution, k.check, cs.db)));
    SB.skills.DEBUG.forEach(d => chk('dbg:' + d.id, d.solution, d.check, d.db));
    return out;
  });
  noNeed.forEach(x => add('need-tables', 'no table detected: ' + x));
  console.log(`routes ${routes.length}, issues ${issues.length}`);
  // এগুলো ইচ্ছাকৃত: নতুন টেবিল বানানো বা রিকার্সিভ CTE — কোনো বিদ্যমান টেবিল লাগে না
  const ALLOWED = ['ex:cte:1', 'ex:create:1', 'px:cte:1', 'px:create:2', 'px:create:4', 'ch:ct-fibonacci'];
  const uniq = [...new Set(issues)].filter(x => !ALLOWED.some(a => x.includes('no table detected: ' + a + ' ')));
  uniq.slice(0, 120).forEach(x => console.log('FAIL  ' + x));
  if (!uniq.length) console.log('PASS  crawl: every page clean'); else process.exitCode = 1;
  await b.close();
})().catch(e => { console.log(issues.join('\n')); console.error('FATAL', e); process.exit(1); });
