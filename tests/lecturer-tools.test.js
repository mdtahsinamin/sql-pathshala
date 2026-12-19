// লেকচারার অংশের টুল: লিখিত মক পরীক্ষা, অঙ্ক অনুশীলন, ক্লাস ডেমো, সূত্র-শিট
const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
const puppeteer = require('./browser'), contrast = require('./contrast');
const BASE = 'http://127.0.0.1:8765/';
const R = []; const ok = (n, c, x = '') => R.push(`${c ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`);
(async () => {
  const b = await puppeteer.launch({ headless: 'new' }); const errs = [];
  const open = async (vp, theme) => {
    const p = await (await b.createBrowserContext()).newPage(); await p.setViewport(vp); p.on('pageerror', e => errs.push(e.message)); if (theme) await p.evaluateOnNewDocument(t => localStorage.setItem('sqlbn-theme', t), theme);
    await p.goto(BASE, { waitUntil: 'networkidle0' }); await p.waitForSelector('.hero'); if (theme && await p.evaluate(() => document.documentElement.dataset.theme) !== theme) throw new Error('theme not applied: ' + theme);
    p.go = async (h, sel) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForSelector(sel, { timeout: 15000 }); };
    p.hit = s => p.$eval(s, e => e.click()); p.txt = s => p.$eval(s, e => e.textContent); return p;
  };
  const D = { width: 1366, height: 900 }, M = { width: 390, height: 844, isMobile: true, hasTouch: true };

  const drill = async () => {
    const p = await open(D);
    const bad = await p.evaluate(() => {
      const { KINDS, right } = SB.lecturer.drill, out = [];
      const num = s => parseInt(s, 2), mod = (bits, g) => { let x = num(bits); const G = num(g), L = g.length; for (let k = bits.length; k >= L; k--) if (x & (1 << (k - 1))) x ^= G << (k - L); return x; };
      Object.entries(KINDS).forEach(([id, K]) => { for (let z = 0; z < 25; z++) {
        const p = K.gen();
        p.f.forEach((f, i) => {
          if (f.a === undefined || f.a === '' || Number.isNaN(f.a)) out.push(`${id} field ${i} has no answer`);
          if (!right(f, String(f.a))) out.push(`${id}: right answer refused ${f.a}`);
          if (!right(f, ' ' + String(f.a).replace(/ /g, ', ') + ' ')) out.push(`${id}: commas refused`);
          if (right(f, '') || right(f, 'hello') || right(f, typeof f.a === 'number' ? String(f.a + 1) : String(f.a) + ' 1')) out.push(`${id}: wrong answer accepted for ${f.a}`);
        });
        if (p.lab && !SB.lab.run(p.lab[0], p.lab[1]).steps.length) out.push(id + ' no steps');
        if (!p.lab && !p.how) out.push(id + ' no solution');
        // ল্যাবের বাইরের তিনটা আলাদা পদ্ধতিতে
        if (id === 'crc') { const g = p.q[1].match(/\*\*(\d+)/)[1]; if (mod(p.f[1].a, g) !== 0 || p.f[0].a.length !== g.length - 1) out.push('crc ' + p.f[1].a); }
        if (id === 'hamming') { const syn = s => [...s].reduce((x, b, i) => (b === '1' ? x ^ (i + 1) : x), 0), got = p.show.match(/\d{7}/)[0], d = p.show.match(/<td>(\d{4})</)[1], c = p.f[0].a; if (syn(c) !== 0 || syn(got) !== p.f[1].a || c[2] + c[4] + c[5] + c[6] !== d) out.push('hamming ' + c); }
        if (id === 'anova') { const g = [...p.show.matchAll(/<tr><td>[ABC]<\/td>(.*?)<\/tr>/g)].map(x => [...x[1].matchAll(/>(\d+)</g)].map(y => +y[1])), all = g.flat(), G = all.reduce((a, b) => a + b) / 9, tot = all.reduce((a, b) => a + (b - G) ** 2, 0); if (all.length !== 9 || Math.abs(tot - p.f[0].a - p.f[1].a) > 1e-6 || Math.abs((tot - p.f[1].a) / 2 / (p.f[1].a / 6) - p.f[2].a) > .006 || (p.f[2].a > 5.14) !== (p.f[3].a === 'reject')) out.push('anova ' + all); }
        if (id === 'ttest') { const [nn, x, sd] = [...p.show.matchAll(/<td>([\d.]+)</g)].map(y => +y[1]), mu = +p.q[1].match(/\*\*(\d+)/)[1], c = +p.q[1].match(/t = \*\*([\d.]+)/)[1], t = (x - mu) / (sd / Math.sqrt(nn)); if (Math.abs(t - p.f[1].a) > .01 || p.f[2].a !== nn - 1 || (Math.abs(t) > c) !== (p.f[3].a === 'reject')) out.push('ttest ' + t); }
        if (id === 'base') { const x = +p.q[1].match(/\*\*(\d+)/)[1], k = +p.q[1].match(/−(\d+)/)[1]; if (parseInt(p.f[0].a, 2) !== x || parseInt(p.f[1].a, 8) !== x || parseInt(p.f[2].a, 16) !== x || parseInt(p.f[3].a, 2) - 256 !== -k) out.push('base ' + x); }
      } });
      if (!right({ a: 3.25 }, '৩.২৫') || !right({ a: -2 }, '−2')) out.push('Bangla digits or the minus sign refused');
      return out;
    });
    ok('15 kinds × 25 random problems: right answers accepted, wrong ones refused', !bad.length, bad.slice(0, 4).join(' | '));
    await p.go('#/lecturer/drill', '#drForm'); ok('opens with subnetting', /Subnetting/.test(await p.txt('.chip.on')));
    const solve = wrong => p.evaluate(w => { const addr = document.querySelector('.dr-big').textContent, a = SB.lab.run('subnet', addr).answer, v = [a['Subnet mask'], a['Network ID'], a['First host'], a['Last host'], a.Broadcast, a.Hosts]; [...document.querySelectorAll('#drForm [data-f]')].forEach((x, i) => { x.value = w && i === 4 ? '1.1.1.1' : v[i]; }); document.querySelector('#drForm .primary').click(); }, wrong);
    await solve(false); ok('all right: message and score', /সব ঠিক/.test(await p.txt('.dr-msg')) && /১\/১/.test(await p.txt('.dr-score')) && (await p.$$('#drForm input.ok')).length === 6);
    await p.screenshot({ path: OUTDIR + '/drill-subnet.png' });
    await p.hit('#drNew'); await solve(true); ok('one wrong box is marked', (await p.$$('#drForm input.no')).length === 1 && /১\/২/.test(await p.txt('.dr-score')));
    await p.hit('#drShow'); await p.waitForSelector('#drLab .st-res table'); ok('solution: answers and steps', (await p.$$('.dr-ans div')).length === 6);
    await p.hit('#drNew'); await p.hit('#drShow'); await solve(false); ok('looking first does not count as right', /১\/৩/.test(await p.txt('.dr-score')));
    for (const k of ['dijkstra', 'bellman', 'cpu', 'banker', 'crc', 'hamming', 'base', 'avl', 'anova', 'ttest']) { await p.go('#/lecturer/drill/' + k, '#drForm'); await p.waitForFunction(x => document.querySelector('.chip.on').getAttribute('href').endsWith(x), {}, k); await p.hit('#drShow'); await new Promise(r => setTimeout(r, 300)); await (await p.$('#drCard')).screenshot({ path: `${OUTDIR}/drill-${k}.png` }); }
  };

  const exam = async () => {
    const p = await open(D);
    const bad = await p.evaluate(() => {
      const { build, PAPERS } = SB.lecturer.exam, BY = SB.lecturer.BY, out = [];
      Object.entries(PAPERS).forEach(([id, P]) => { for (let z = 0; z < 60; z++) {
        const it = build(id, null), want = P.plan.reduce((s, [k, m]) => s + k * m, 0), sum = it.reduce((s, i) => s + i.m, 0), big = it.filter(i => i.m > 1);
        if (sum !== want) out.push(`${id}: ${sum} marks`); if (new Set(it.map(i => i.key)).size !== it.length) out.push(id + ': repeated'); if (big.some(i => BY[i.key].q.m !== i.m)) out.push(id + ': wrong marks');
        if (new Set(big.map(i => BY[i.key].s.id)).size !== big.length) out.push(id + ': subject repeated'); if (it.some(i => BY[i.key].s.advice)) out.push(id + ': advice question');
        if (id === 'line' && !it.some(i => BY[i.key].s.id === 'gk')) out.push('line: no general knowledge');
      } const o = build(id, ['os', 'net']); if (!o.length || o.some(i => !['os', 'net'].includes(BY[i.key].s.id))) out.push(id + ': subject choice ignored'); });
      return out;
    });
    ok('180 random papers: full marks, no repeats, different subjects', !bad.length, [...new Set(bad)].slice(0, 4).join(' | '));
    await p.go('#/lecturer/exam', '.ex-papers'); await p.screenshot({ path: OUTDIR + '/exam-setup.png' }); await p.hit('[data-ex="mix"]'); await p.waitForSelector('.ex-sheet');
    ok('paper: 16 questions, no answers', (await p.$$('.ex-sheet li')).length === 16 && !(await p.$('.ex-sheet .lx-bn')) && /৭[৪৫]:/.test(await p.txt('#exT')));
    await p.type('.ex-sheet input:not([type])', 'a queue'); await p.hit('.ex-sheet input[type=checkbox]'); await p.screenshot({ path: OUTDIR + '/exam-paper.png', fullPage: true });
    await p.reload({ waitUntil: 'networkidle0' }); await p.waitForSelector('.ex-sheet');
    ok('a reload keeps the paper and the answers', await p.$eval('.ex-sheet input:not([type])', e => e.value) === 'a queue' && /২\/১৬/.test(await p.txt('#exN')));
    await p.hit('#exEnd'); ok('asks before handing in unfinished work', !!(await p.$('.ex-sheet')) && /১৪/.test(await p.txt('#exEnd'))); await p.hit('#exEnd'); await p.waitForSelector('.ex-m');
    ok('marking: own answer beside the model answer', /a queue/.test(await p.txt('.ex-you')) && (await p.$$('.ex-m .lx-en')).length === 16 && await p.$eval('#exFin', e => e.disabled));
    await p.evaluate(() => document.querySelectorAll('.ex-m').forEach((a, i) => { const g = a.querySelectorAll('[data-g]'); g[i < 8 ? g.length - 1 : 0].click(); }));
    await p.screenshot({ path: OUTDIR + '/exam-mark.png' }); ok('score so far', /৮\/৫০/.test(await p.txt('#exS'))); await p.hit('#exFin'); await p.waitForSelector('.sim-score');
    ok('result, and missed ones go to Review', /৮\/৫০/.test(await p.txt('.sim-score')) && await p.evaluate(() => SB.review.keys().filter(k => k.startsWith('lec:')).length === 8)); await p.screenshot({ path: OUTDIR + '/exam-result.png' });
    await p.hit('#exNew'); await p.waitForSelector('.ex-papers'); ok('history is kept', /৮\/৫০/.test(await p.txt('.exam table')));
    // সময় শেষ হলে নিজে থেকেই জমা
    await p.hit('[data-ex="big"]'); await p.waitForSelector('.ex-sheet'); await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('sqlbn-lect-exam')); r.t0 = Date.now() - r.mins * 60000 + 1500; localStorage.setItem('sqlbn-lect-exam', JSON.stringify(r)); });
    await p.reload({ waitUntil: 'networkidle0' }); await p.waitForSelector('.ex-m', { timeout: 15000 }); ok('time up: goes to marking by itself', (await p.$$('.ex-m')).length === 6);
    await p.go('#/lecturer/ds', '.lx'); ok('leaving the exam is clean', !(await p.$('.ex-m')));
  };

  const rest = async () => {
    const p = await open(D);
    const d = await p.evaluate(() => SB.lecturer.demo.DEMOS.filter(x => x.plan.reduce((s, r) => s + r[0], 0) !== 10 || x.plan.some(r => r.length !== 5 || r.slice(1).some(t => !t)) || /[ঀ-৿]/.test(JSON.stringify([x.out, x.ask, x.may, x.plan.map(r => [r[1], r[2], r[4]])]))).map(x => x.id));
    ok('five lessons of exactly 10 minutes, scripts in English', !d.length, d.join());
    await p.go('#/lecturer/demo', '.ps-hub-card'); ok('demo hub', (await p.$$('.ps-hub-card')).length === 5);
    await p.go('#/lecturer/demo/recursion', '.dm-plan'); await p.hit('#dmGo'); await p.waitForFunction(() => document.querySelector('#dmT').textContent !== '০:০০'); ok('rehearsal clock marks the current part', (await p.$$('.dm-plan li.now')).length === 1); await p.screenshot({ path: OUTDIR + '/demo.png', fullPage: true });
    await p.hit('#dmReset'); ok('clock resets', await p.txt('#dmT') === '০:০০' && !(await p.$('li.now')));
    await p.go('#/lecturer/formulas', '.fs'); ok('formula sheet', (await p.$$('.fs section')).length === 9 && (await p.$$('.fs tr')).length > 60); await p.screenshot({ path: OUTDIR + '/formulas.png', fullPage: true });
    const sheet = async () => { await p.evaluate(() => document.fonts.ready); const d = await p.pdf({ path: OUTDIR + '/formulas.pdf', format: 'A4', printBackground: true, margin: { top: '13mm', bottom: '13mm', left: '13mm', right: '13mm' } }); return (Buffer.from(d).toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length; };
    await p.go('#/print/lec-formulas', '.print-doc .fs'); const pages = await sheet(); ok('formula sheet prints on one A4 page', pages === 1, pages + ' pages');
    await p.go('#/print/lec-demo', '.print-doc .dm-plan'); ok('lesson plans print', (await p.$$('.print-doc .dm-plan')).length === 5);
    await p.go('#/lecturer', '.lect-go'); ok('hub links to the six tools', (await p.$$('.lect-go a')).length === 6); await p.screenshot({ path: OUTDIR + '/lect-hub2.png' });
  };

  const PAGES = [['#/lecturer', '.lect-go'], ['#/lecturer/exam', '.ex-papers'], ['#/lecturer/drill/banker', '#drForm'], ['#/lecturer/drill/crc', '#drForm'], ['#/lecturer/demo/subnetting', '.dm-plan'], ['#/lecturer/formulas', '.fs'], ['#/lecturer/comp', '.lx'], ['#/lecturer/num', '.lx'], ['#/lecturer/new', '.lx'], ['#/lecturer/sec', '.lx'], ['#/lecturer/rs', '.lx'], ['#/lecturer/db', '.lx'], ['#/lecturer/net', '.lx'], ['#/lecturer/asked', '[data-paper]']];
  const look = async () => {
    await Promise.all(['light', 'dark'].map(async th => {
      const p = await open(D, th), low = [];
      for (const [h, s] of PAGES) { await p.go(h, s); await p.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); const x = document.querySelector('#drShow'); if (x) x.click(); }); await new Promise(r => setTimeout(r, 400)); low.push(...(await p.evaluate(contrast, '#app', 4.4)).filter(x => !/\.primary|chip\.on/.test(x)).map(x => h + ' ' + x)); }
      ok(`readable colours (${th})`, !low.length, low.slice(0, 4).join(' | '));
    }));
    const m = await open(M), wide = [];
    for (const [h, s] of PAGES) { await m.go(h, s); await m.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); const x = document.querySelector('#drShow'); if (x) x.click(); }); await new Promise(r => setTimeout(r, 300)); if (!(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))) wide.push(h); if (/lecturer$|banker|subnetting|formulas/.test(h)) await m.screenshot({ path: `${OUTDIR}/mt-${h.split('/').pop()}.png` }); }
    await m.go('#/lecturer/exam', '.ex-papers'); await m.hit('[data-ex="line"]'); await m.waitForSelector('.ex-sheet'); await m.screenshot({ path: OUTDIR + '/mt-exam.png' }); if (!(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))) wide.push('exam paper');
    ok('fits a phone', !wide.length, wide.join());
  };

  const results = await Promise.allSettled([drill(), exam(), rest(), look()]);
  results.filter(r => r.status === 'rejected').forEach(r => ok('no crash', false, r.reason && r.reason.stack ? r.reason.stack.split('\n').slice(0, 3).join(' ') : String(r.reason)));
  ok('no page errors', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
})().catch(e => { console.log('FATAL', e.message); process.exit(1); });
