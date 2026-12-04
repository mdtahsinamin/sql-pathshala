const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
const puppeteer = require('./browser');
(async () => { const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' }); const p = await b.newPage();
 await p.goto('http://127.0.0.1:8765/#/', { waitUntil: 'networkidle0' }); await p.waitForSelector('.hero');
 const r = await p.evaluate(() => {
  const bad = [], cnt = { sql: 0, mcq: 0, ex: 0 };
  const sq = (k, ex, seed) => { cnt.sql++; try { const v = SB.checkExercise(ex, ex.solution, SB.seedOf(seed)); if (v.error || !v.verdict || !v.verdict.ok) bad.push(k + ' SELF-CHECK FAIL ' + (v.error || (v.verdict && v.verdict.msg) || '').replace(/<[^>]+>/g, '').slice(0, 90)); else { const res = ex.check ? v.cmp : v.run.last; if (!res || !res.values.length) bad.push(k + ' empty result'); } } catch (e) { bad.push(k + ' THROW ' + e.message); } };
  const mc = (k, q) => { cnt.mcq++; const o = q.options || []; if (!(q.answer >= 0 && q.answer < o.length)) bad.push(k + ' bad MCQ answer index'); if (new Set(o.map(x => JSON.stringify(x))).size !== o.length) bad.push(k + ' duplicate options'); };
  LESSONS.forEach(l => { l.exercises.forEach((e, i) => sq(`ex:${l.id}:${i}`, e, 'main')); l.quiz.forEach((q, i) => mc(`quiz:${l.id}:${i}`, q));
    const en = window.LESSONS_EN && LESSONS_EN[l.id]; if (en && en.quiz && en.quiz.length !== l.quiz.length && !l.en) bad.push(l.id + ' EN quiz count mismatch'); if (en && en.ex && en.ex.length !== l.exercises.length && !l.en) bad.push(l.id + ' EN exercise count mismatch');
    (l.content.match(/<pre class="ex">[\s\S]*?<\/pre>/g) || []).forEach((pre, i) => { const d = document.createElement('div'); d.innerHTML = pre; const sql = d.textContent.trim(); cnt.ex++; try { const db = SB.freshDb(); db.exec(sql); db.close(); } catch (e) { if (!/ভুল|error|ERROR|wrong/i.test(l.content.slice(Math.max(0, l.content.indexOf(pre) - 300), l.content.indexOf(pre)))) bad.push(`example ${l.id}#${i} errors: ${e.message.slice(0, 60)} :: ${sql.slice(0, 50)}`); } }); });
  Object.entries(PRACTICE).forEach(([id, ps]) => ps.extra.forEach((x, i) => sq(`px:${id}:${i}`, x, 'main')));
  CHALLENGES.forEach(c => sq('ch:' + c.id, c, 'main'));
  JOB_QUESTIONS.forEach(q => { if (q.type === 'sql') sq('job:' + q.id, q, 'job'); if (q.type === 'mcq') mc('job:' + q.id, q); });
  SB.cases.CASES.forEach(cs => cs.tasks.forEach((k, i) => sq(`cs:${cs.id}:${i}`, k, cs.db)));
  SB.skills.DEBUG.forEach(d => sq('dbg:' + d.id, d, d.db));
  SB.theory.TOPICS.forEach(t => t.quiz.forEach((q, i) => mc(`th:${t.id}:${i}`, { options: q.options.map(o => o.bn), answer: q.answer })));
  SB.skills.READ.forEach(x => { const it = SB.skills.readItem(x); mc('rd:' + x.id, it); });
  return { bad, cnt };
 });
 console.log(JSON.stringify(r.cnt)); r.bad.forEach(x => console.log(x)); const ALLOWED = [/^example transactions#2 /, /^example create#2 /, /^example triggers#1 /]; // ইচ্ছাকৃত এরর দেখানোর উদাহরণ
 const real = r.bad.filter(x => !ALLOWED.some(re => re.test(x)));
 real.forEach(x => console.log('FAIL  ' + x)); if (!real.length) console.log('PASS  content: every solution passes its own checker'); else process.exitCode = 1;
 await b.close(); })().catch(e => { console.error('FATAL', e); process.exit(1); });
