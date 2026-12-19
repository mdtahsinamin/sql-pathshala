// CSE লেকচারার প্রস্তুতি আর অ্যালগরিদম ল্যাব: উত্তরগুলো আলাদা কোড দিয়ে মিলিয়ে দেখা, পেজ, সিমুলেটর, রিভিউ, প্রিন্ট, রঙ, মোবাইল
const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
const puppeteer = require('./browser'), contrast = require('./contrast');
const BASE = 'http://127.0.0.1:8765/';
const R = []; const ok = (n, c, x = '') => R.push(`${c ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`);
(async () => {
  const b = await puppeteer.launch({ headless: 'new' }); const errs = [];
  const open = async (vp, theme) => { const p = await (await b.createBrowserContext()).newPage(); await p.setViewport(vp); p.on('pageerror', e => errs.push(e.message + ' ' + String(e.stack).split('\n').slice(1, 3).join(' '))); if (theme) await p.evaluateOnNewDocument(t => localStorage.setItem('sqlbn-theme', t), theme);
    await p.goto(BASE, { waitUntil: 'networkidle0' }); await p.waitForSelector('.hero'); if (theme && await p.evaluate(() => document.documentElement.dataset.theme) !== theme) throw new Error('theme not applied: ' + theme);
    p.go = async (h, sel) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForSelector(sel, { timeout: 15000 }); };
    p.hit = s => p.$eval(s, e => e.click()); p.txt = s => p.$eval(s, e => e.textContent); p.fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1); return p; };
  const D = { width: 1366, height: 900 }, M = { width: 390, height: 844, isMobile: true, hasTouch: true };

  const answers = async () => {
    const p = await open(D);
    // বইয়ের উত্তর
    const A = await p.evaluate(() => Object.fromEntries(Object.keys(SB.lab.TOOLS).map(t => [t, SB.lab.run(t).answer])));
    const want = { bfs: 'A B C D E F', dfs: 'A B C D E F', kruskal: 13, prim: 13, dijkstra: 'A=0 B=3 C=2 D=8 E=10 F=13', bst: '60 30 70 20 40 80', avl: '30 20 40 10 25 50', heap: '10 5 3 4 1', minheap: '1 4 7 9 6', fcfs: 4.75, sjf: 4, srtf: 3, fifo: 15, lru: 12, opt: 9 };
    const off = Object.entries(want).filter(([k, v]) => A[k] !== v).map(([k, v]) => `${k}: ${A[k]} ≠ ${v}`);
    ok('lab gives the textbook answers', !off.length, off.join('; '));
    ok('subnet: 192.168.1.11/26', A.subnet['Network ID'] === '192.168.1.0' && A.subnet.Broadcast === '192.168.1.63' && A.subnet['Next network'] === '192.168.1.64' && A.subnet.Hosts === 62 && A.subnet['Subnet mask'] === '255.255.255.192');
    // এলোমেলো ডেটায় অন্য পদ্ধতির সাথে মেলানো
    const bad = await p.evaluate(() => {
      const out = [], rnd = k => Math.floor(Math.random() * k);
      for (let z = 0; z < 120; z++) {
        const V = 'ABCDEFG'.slice(0, 4 + rnd(4)).split(''), E = [];
        V.forEach((a, i) => V.slice(i + 1).forEach(c => { if (Math.random() < .55 && E.length < 20) E.push([a, c, 1 + rnd(12)]); })); V.slice(1).forEach((c, i) => { if (E.length < 20 && !E.some(e => e[0] === V[i] && e[1] === c)) E.push([V[i], c, 1 + rnd(12)]); });
        const txt = E.map(e => e.join(' ')).join(', '), d = {}; V.forEach(a => V.forEach(c => { d[a + c] = a === c ? 0 : 1e9; })); E.forEach(([a, c, w]) => { d[a + c] = d[c + a] = w; });
        V.forEach(k => V.forEach(i => V.forEach(j => { d[i + j] = Math.min(d[i + j], d[i + k] + d[k + j]); })));
        const dj = V.map(v => `${v}=${d['A' + v]}`).join(' '); if (SB.lab.run('dijkstra', txt).answer !== dj) out.push('dijkstra ' + txt);
        // সব spanning tree ঘেঁটে সবচেয়ে সস্তা
        let best = 1e9; const go = (i, used, par, sum) => { if (sum >= best) return; if (used === V.length - 1) { best = sum; return; } if (i === E.length) return; const f = x => { while (par[x] !== x) x = par[x]; return x; }, a = f(E[i][0]), c = f(E[i][1]); if (a !== c) go(i + 1, used + 1, { ...par, [a]: c }, sum + E[i][2]); go(i + 1, used, par, sum); };
        if (z < 40) { go(0, 0, Object.fromEntries(V.map(v => [v, v])), 0); if (SB.lab.run('kruskal', txt).answer !== best) out.push('kruskal ' + txt); }
        if (SB.lab.run('kruskal', txt).answer !== SB.lab.run('prim', txt, V[rnd(V.length)]).answer) out.push('prim ' + txt);
        const ks = [...new Set(Array.from({ length: 3 + rnd(10) }, () => rnd(99)))], s = [...ks].sort((x, y) => x - y).join(' ');
        const last = r => Object.fromEntries(r.steps[r.steps.length - 1].table.rows);
        if (last(SB.lab.run('bst', ks.join(' '))).Inorder !== s || last(SB.lab.run('avl', ks.join(' '))).Inorder !== s) out.push('inorder ' + ks);
        const del = ks[rnd(ks.length)]; if (last(SB.lab.run('bst', ks.join(' ') + ' -' + del)).Inorder !== ks.filter(x => x !== del).sort((x, y) => x - y).join(' ')) out.push('delete ' + del + ' from ' + ks);
        SB.lab.run('avl', ks.join(' ')).steps.filter(x => x.table && x.table.title.en === 'Balance factors').forEach((x, i, a) => { if (i === a.length - 1 && x.table.rows.some(r => Math.abs(+r[2]) > 1)) out.push('avl unbalanced ' + ks); });
        const h = SB.lab.run('heap', ks.join(' ')).answer.split(' ').map(Number), mh = SB.lab.run('minheap', ks.join(' ')), m = mh.answer.split(' ').map(Number), a2 = mh.after.split(' ').map(Number);
        if (h.some((v, i) => i && h[(i - 1) >> 1] < v) || m.some((v, i) => i && m[(i - 1) >> 1] > v) || a2.some((v, i) => i && a2[(i - 1) >> 1] > v) || a2.length !== ks.length - 1) out.push('heap ' + ks);
        const ip = Array.from({ length: 4 }, () => rnd(256)), pf = 8 + rnd(23), bits = ip.map(x => x.toString(2).padStart(8, '0')).join(''), dotted = s => s.match(/.{8}/g).map(x => parseInt(x, 2)).join('.'), sn = SB.lab.run('subnet', ip.join('.') + '/' + pf).answer;
        if (sn['Network ID'] !== dotted(bits.slice(0, pf).padEnd(32, '0')) || sn.Broadcast !== dotted(bits.slice(0, pf).padEnd(32, '1')) || sn.Hosts !== 2 ** (32 - pf) - 2) out.push('subnet ' + ip + '/' + pf);
        // সময় ধরে ধরে scheduling
        const J = Array.from({ length: 2 + rnd(5) }, () => [rnd(12), 1 + rnd(8)]), q = 1 + rnd(4);
        ['fcfs', 'sjf', 'srtf', 'rr'].forEach(kind => {
          const r = J.map(j => j[1]), end = [], line = []; let cur = -1, ran = 0;
          for (let t = 0; end.filter(x => x !== undefined).length < J.length; t++) {
            J.forEach((j, i) => { if (j[0] === t) line.push(i); });
            if (cur >= 0 && kind === 'rr' && ran === q) { line.push(cur); cur = -1; }
            if (cur >= 0 && kind === 'srtf') { line.push(cur); cur = -1; }
            if (cur < 0 && line.length) { const val = i => (kind === 'fcfs' ? J[i][0] : kind === 'sjf' ? J[i][1] : kind === 'srtf' ? r[i] : 0); if (kind !== 'rr') line.sort((x, y) => val(x) - val(y) || J[x][0] - J[y][0] || x - y); cur = line.shift(); ran = 0; }
            if (cur >= 0) { r[cur]--; ran++; if (!r[cur]) { end[cur] = t + 1; cur = -1; } }
          }
          const w = Math.round(J.reduce((s, j, i) => s + end[i] - j[0] - j[1], 0) / J.length * 100) / 100;
          if (SB.lab.run(kind, J.map(j => j.join(' ')).join(', ') + (kind === 'rr' ? ', q=' + q : '')).answer !== w) out.push(`${kind} ${JSON.stringify(J)} q=${q}`);
        });
      }
      return out;
    });
    ok('120 random problems agree with a second method', !bad.length, bad.slice(0, 3).join(' | '));
    // অংশ ২-এর টুলগুলো: এলোমেলো ডেটায় অন্য পদ্ধতির সাথে মেলানো
    const bad2 = await p.evaluate(() => {
      const out = [], rnd = k => Math.floor(Math.random() * k), run = SB.lab.run, tally = {}, see = k => { tally[k] = (tally[k] || 0) + 1; };
      for (let z = 0; z < 200; z++) {
        // Bellman–Ford ↔ Floyd–Warshall (একমুখী, ঋণাত্মক দামসহ)
        const V = 'ABCDEF'.slice(0, 3 + rnd(4)).split(''), E = []; V.forEach(a => V.forEach(c => { if (a !== c && Math.random() < .4 && E.length < 20) E.push([a, c, rnd(13) - 3]); }));
        if (E.length) {
          const used = [...new Set(E.flatMap(e => [e[0], e[1]]))].sort(), s = used[rnd(used.length)], d = {}; used.forEach(a => used.forEach(c => { d[a + c] = a === c ? 0 : Infinity; })); E.forEach(([a, c, w]) => { d[a + c] = w; });
          used.forEach(k => used.forEach(i => used.forEach(j => { d[i + j] = Math.min(d[i + j], d[i + k] + d[k + j]); })));
          const neg = used.some(v => d[v + v] < 0 && d[s + v] < Infinity), txt = E.map(e => e.join(' ')).join(', '), r = run('bellman', txt, s), want = neg ? 'negative cycle' : used.map(v => `${v}=${d[s + v] === Infinity ? '∞' : d[s + v]}`).join(' ');
          see(neg ? 'cycle' : 'paths'); if (r.answer !== want || (neg && !(r.sum < 0))) out.push(`bellman ${s}: ${txt}`);
          // Degree
          const U = E.filter(([a, c], i) => !E.some(([x, y], j) => j < i && x === c && y === a)), deg = {}; U.forEach(([a, c]) => [a, c].forEach(v => { deg[v] = (deg[v] || 0) + 1; }));
          const g = run('degree', U.map(e => e[0] + e[1]).join(', ')); if (g.answer !== Object.values(deg).sort((x, y) => y - x).join(' ') || g.sum !== 2 * U.length || g.odd % 2) out.push('degree ' + U);
        }
        // Havel–Hakimi ↔ Erdős–Gallai, আর আঁকা গ্রাফটা সত্যি ওই degree দেয় কিনা
        const D = Array.from({ length: 2 + rnd(7) }, () => rnd(6)), S = [...D].sort((x, y) => y - x), sum = a => a.reduce((x, y) => x + y, 0);
        const eg = sum(S) % 2 === 0 && S.every((_, i) => sum(S.slice(0, i + 1)) <= (i + 1) * i + sum(S.slice(i + 1).map(x => Math.min(x, i + 1)))), h = run('havel', D.join(' ')); see(eg ? 'graphical' : 'not');
        if ((h.answer === 'graphical') !== eg) out.push('havel ' + D); if (eg) { const c = D.map((_, i) => h.edges.filter(e => e.includes('v' + (i + 1))).length); if (c.join() !== D.join() || new Set(h.edges.map(e => [...e].sort().join())).size !== h.edges.length) out.push('havel graph ' + D); }
        // Sorting: ফল, আর bubble/insertion-এর বদল = inversion সংখ্যা
        const A = Array.from({ length: 1 + rnd(10) }, () => rnd(30)), sorted = [...A].sort((x, y) => x - y).join(' '), inv = A.reduce((t, x, i) => t + A.slice(i + 1).filter(y => y < x).length, 0), most = A.length * (A.length - 1) / 2;
        ['bubble', 'selection', 'insertion', 'merge', 'quick'].forEach(k => { const r = run(k, A.join(' ')); if (r.answer !== sorted || r.cmp > most || (/bubble|insertion/.test(k) && r.mv !== inv) || (k === 'selection' && r.cmp !== most)) out.push(k + ' ' + A); });
        // Searching
        const B = [...new Set(A)], key = rnd(30), L = run('linear', B.join(' ') + ' k=' + key), Q = run('binary', B.join(' ') + ' k=' + key); if (L.answer !== B.indexOf(key) || Q.answer !== [...B].sort((x, y) => x - y).indexOf(key) || Q.cmp > Q.worst || L.cmp > L.worst) out.push(`search ${B} k=${key}`);
        // Banker ↔ সব ক্রম চেষ্টা করে দেখা
        const K = 1 + rnd(3), P = Array.from({ length: 2 + rnd(3) }, () => { const m = Array.from({ length: K }, () => rnd(7)); return { m, a: m.map(x => rnd(x + 1)) }; }), av = Array.from({ length: K }, () => rnd(4)), can = (w, left) => !left.length || left.some(p => p.m.every((x, r) => x - p.a[r] <= w[r]) && can(w.map((x, r) => x + p.a[r]), left.filter(y => y !== p)));
        const ask = P.map(p => p.a.join(' ') + ' / ' + p.m.join(' ')).join(', ') + ', avail = ' + av.join(' '), bk = run('banker', ask).answer; see(bk === 'unsafe' ? 'unsafe' : 'safe');
        if ((bk !== 'unsafe') !== can(av, P)) out.push('banker ' + ask); if (bk !== 'unsafe') { let w = [...av]; bk.split(' ').forEach(x => { const p = P[+x[1]]; if (!p.m.every((m, r) => m - p.a[r] <= w[r])) out.push('banker order ' + ask); w = w.map((m, r) => m + p.a[r]); }); }
        const rp = rnd(P.length), rq = Array.from({ length: K }, () => rnd(3)), ra = run('banker', ask + `, req = P${rp} ${rq.join(' ')}`).answer, over = rq.some((x, r) => x > P[rp].m[r] - P[rp].a[r]), few = rq.some((x, r) => x > av[r]), P2 = P.map((p, i) => (i === rp ? { m: p.m, a: p.a.map((x, r) => x + rq[r]) } : p));
        const wantR = over ? 'error' : few ? 'wait' : can(av.map((x, r) => x - rq[r]), P2) ? 'safe' : 'unsafe'; if ((/^P\d/.test(ra) ? 'safe' : ra) !== wantR) out.push('banker request ' + ask + ' P' + rp + ' ' + rq);
      }
      return { out, tally };
    });
    ok('200 more random problems: shortest paths, degrees, sorting, searching, banker', !bad2.out.length && Object.keys(bad2.tally).length === 6, bad2.out.slice(0, 3).join(' | ') + ' ' + JSON.stringify(bad2.tally));
    const off2 = await p.evaluate(w => Object.entries(w).filter(([k, v]) => SB.lab.run(k).answer !== v).map(([k]) => k + ': ' + SB.lab.run(k).answer), { bellman: 'A=0 B=2 C=5 D=5 E=7', degree: '3 3 3 2 1', havel: 'graphical', bubble: '1 2 3 5 6 9', linear: 5, binary: 5, banker: 'P1 P3 P4 P0 P2' });
    ok('the new tools give the textbook answers', !off2.length, off2.join('; '));
    const msg = await p.evaluate(() => [['kruskal', 'A B C D'], ['bfs', ''], ['dijkstra', 'A B -3'], ['bst', 'x y'], ['subnet', '300.1.1.1/24'], ['subnet', '10.0.0.1/31'], ['sjf', '0'], ['lru', '1 2 f=9'], ['prim', 'A A 2'], ['bfs', 'A B, B A'], ['bellman', 'A B 2, A B 3'], ['havel', 'a b'], ['quick', ''], ['binary', '1 2 3'], ['banker', '1 2 / 3'], ['banker', '5 / 3, avail = 1'], ['banker', '0 / 3'], ['banker', '0 / 3, avail = 1, req = P4 1']].filter(([t, v]) => { try { SB.lab.TOOLS[t][1](v); return true; } catch (e) { return !e.lab; } }).map(x => x.join(':')));
    ok('wrong input gets a clear message', !msg.length, msg.join(' | '));
    // লেখা SQL-এর ফল
    const sql = await p.evaluate(() => SB.lecturer.ALL.filter(i => i.q.sql).filter(i => { const db = new SB.SQL.Database(); try { db.exec('PRAGMA foreign_keys = ON'); const r = db.exec(i.q.sql).pop(); return JSON.stringify([r.columns, ...r.values.map(v => v.map(x => String(typeof x === 'number' ? Math.round(x * 100) / 100 : x)))]) !== JSON.stringify(i.q.rs); } finally { db.close(); } }).map(i => i.q.q.slice(0, 40)));
    ok('every SQL answer returns the printed result', !sql.length, sql.join(' | '));
    const many = await p.evaluate(() => SB.lecturer.ALL.filter(i => i.q.qs).flatMap(i => { const db = new SB.SQL.Database(); try { db.exec(i.q.setup); return i.q.qs.filter(([, s, rs]) => { const r = db.exec(s).pop(); return JSON.stringify([r.columns, ...r.values.map(v => v.map(x => String(typeof x === 'number' ? Math.round(x * 100) / 100 : x)))]) !== JSON.stringify(rs); }).map(x => i.q.q.slice(0, 30) + x[0]); } finally { db.close(); } }));
    ok('multi-part SQL answers return the printed results', !many.length, many.join(' | '));
    const neg = await p.evaluate(() => { const db = new SB.SQL.Database(), q = SB.lecturer.ALL.find(i => /ACID properties with a bank/.test(i.q.q)).q; db.exec(q.sql); try { db.exec('UPDATE Savings_Accounts SET current_balance = current_balance - 500 WHERE account_no = 1'); return false; } catch (e) { return /CHECK/.test(e.message); } });
    ok('the CHECK constraint really stops a negative balance', neg);
    const labs = await p.evaluate(() => SB.lecturer.ALL.filter(i => i.q.lab).filter(i => { try { return !SB.lab.run(i.q.lab[0], i.q.lab[1]).steps.length; } catch (e) { return true; } }).length);
    ok('every lab link works', !labs);
  };

  const pages = async () => {
    const p = await open(D);
    await p.go('#/lecturer', '.hot');
    ok('hub: 25 subjects, 14 ranked topics', (await p.$$('.lect .ps-hub-card')).length === 25 && (await p.$$('.hot li')).length === 14);
    ok('topics sorted by how often they came', await p.evaluate(() => { const a = [...document.querySelectorAll('.hot-b i')].map(x => parseFloat(x.style.width)); return a.every((v, i) => !i || a[i - 1] >= v) && Math.abs(a[0] - 100 * Math.max(...window.LECT_HOT.map(h => h.p.length)) / window.LECT_PAPERS.length) < 1 && window.LECT_HOT.every(h => new Set(h.p).size === h.p.length && h.p.every(x => window.LECT_PAPERS.includes(x))); }));
    await p.screenshot({ path: OUTDIR + '/lect-hub.png', fullPage: true });
    const gone = await p.evaluate(() => [...document.querySelectorAll('#app a[href^="#/"]')].map(a => a.getAttribute('href').split('/')).filter(h => h[1] === 'lecturer' && h[2] && !['asked', 'sim', 'exam', 'drill', 'demo', 'formulas'].includes(h[2]) && !LECT.some(s => s.id === h[2])).length); ok('hub links are real', !gone);
    await p.go('#/lecturer/ds', '.lx'); await p.hit('.lx summary');
    ok('written answer: program, output, figure, Bangla note', await p.evaluate(() => { const d = document.querySelector('.lx'); return d.open && /struct Node/.test(d.textContent) && d.querySelector('.out pre') && d.querySelector('svg') && d.querySelector('.lx-bn'); }));
    await p.screenshot({ path: OUTDIR + '/lect-written.png', fullPage: true });
    await p.hit('.lx [data-lx="no"]'); const key = await p.$eval('.lx', e => e.dataset.k);
    ok('"study again" goes to Review', await p.evaluate(k => SB.review.keys().includes(k) && SB.review.dueKeys().includes(k), key));
    await p.hit('.lx [data-lx="ok"]'); ok('"I know it" is counted and closes the card', await p.evaluate(() => document.getElementById('lxHow').textContent.includes(SB.n(1) + '/' + SB.n(LECT.find(s => s.id === 'ds').written.length)) && !document.querySelector('.lx').open));
    await p.go('#/lecturer/ds/viva', '.lx-fu'); ok('viva tab', (await p.$$('.lx')).length === await p.evaluate(() => LECT.find(s => s.id === 'ds').viva.length));
    await p.go('#/lecturer/asked', '[data-paper]');
    const per = await p.evaluate(() => { const bad = []; [...document.querySelectorAll('[data-paper]')].map(b => b.dataset.paper).filter(Boolean).forEach(x => { [...document.querySelectorAll('[data-paper]')].find(b => b.dataset.paper === x).click(); const n = document.querySelectorAll('.lx').length; if (!n || n !== SB.lecturer.ALL.filter(i => (i.q.u || '').split(', ').includes(x)).length || document.querySelector('.chip.on').dataset.paper !== x) bad.push(x); }); document.querySelector('[data-paper=""]').click(); return bad; });
    ok('asked-before list can be narrowed to one exam', !per.length, per.join());
    await p.go('#/lecturer/asked', '.lx-u'); ok('asked-before list', (await p.$$('.lx')).length === await p.evaluate(() => SB.lecturer.ALL.filter(i => i.q.u).length) && (await p.$$('.lx')).length > 50, String((await p.$$('.lx')).length));
    await p.go('#/review', '.page'); ok('review page shows it', /Data Structure/.test(await p.txt('#app')));
    const ex = await p.evaluate(() => { const v = []; SB.extraPools.forEach(f => f(c => c === 'cselect', [], [], v)); return v.length && v.every(k => { const r = SB.extraResolvers.lec(k); return r && r.kind === 'viva' && r.explain.bn.length > 40; }); }); ok('mock test can use them', ex);
    // সব উত্তর একবার এঁকে দেখা
    const leak = []; for (const id of await p.evaluate(() => LECT.map(s => s.id))) for (const t of ['', '/viva']) { await p.evaluate(h => { location.hash = h; }, `#/lecturer/${id}${t}`); await new Promise(r => setTimeout(r, 90)); leak.push(...await p.evaluate(() => { document.querySelectorAll('.lx').forEach(d => { d.open = true; }); const x = document.getElementById('app'); x.querySelectorAll('pre').forEach(e => e.remove()); const m = x.innerText.match(/.{0,30}(undefined(?! behaviour| reference)|NaN|\[object|\*\*).{0,20}/); return m ? [location.hash + ' ' + m[0]] : []; })); }
    ok('no stray text in any answer', !leak.length, leak.slice(0, 3).join(' | '));
  };

  const simulator = async () => {
    const p = await open(D);
    await p.go('#/lecturer/sim', '.sim-s'); await p.hit('[data-sim="all"]'); ok('cannot start with no subject', await p.$eval('[data-sim="start"]', e => e.disabled));
    await p.hit('[data-sim-s="os"]'); await p.hit('[data-sim="start"]');
    ok('asks from the chosen subject, answer hidden', /Operating System/.test(await p.txt('.sim-top')) && !(await p.$('.sim-a')));
    await p.screenshot({ path: OUTDIR + '/lect-sim.png' });
    for (let i = 0; i < 10; i++) { await p.hit('[data-sim="show"]'); if (i === 0) await p.screenshot({ path: OUTDIR + '/lect-sim-a.png' }); await p.hit(`[data-sim-g="${i < 4 ? 0 : 2}"]`); }
    ok('score and weak list', /১২\/২০/.test(await p.txt('.sim-score')) && (await p.$$('.sim-w li')).length === 4);
    ok('missed ones are in Review', await p.evaluate(() => SB.review.keys().filter(k => k.startsWith('lec:os')).length === 4));
    await p.hit('[data-sim="start"]'); const t0 = await p.txt('#simT'); await p.waitForFunction(x => document.getElementById('simT').textContent !== x, {}, t0); ok('timer runs', true);
    await p.go('#/lecturer', '.hot'); await new Promise(r => setTimeout(r, 1200)); ok('timer stops on leaving', !!(await p.$('.hot')));
  };

  const lab = async () => {
    const p = await open(D);
    await p.go('#/lab', '.st-graph'); ok('lab opens with a graph', /Kruskal/.test(await p.txt('.chip.on')));
    await p.hit('[data-st-go="5"]'); ok('table and rejected edge are shown', !!(await p.$('.ge.bad')) && /✗/.test(await p.txt('.st-res')));
    await p.screenshot({ path: OUTDIR + '/lab-kruskal.png' });
    await p.$eval('#labIn', e => { e.value = 'X Y 3, Y Z 1, X Z 1'; }); await p.hit('#labForm .primary');
    ok('own graph runs and the link keeps it', await p.evaluate(() => /X%20Y/.test(location.hash) && document.querySelectorAll('.gn').length === 3));
    await p.hit('[data-lab="prim"]'); await p.waitForSelector('#labStart'); ok('same graph follows to Prim', (await p.$$('.gn')).length === 3);
    await p.$eval('#labIn', e => { e.value = 'hello'; }); await p.hit('#labForm .primary'); await p.setViewport({ width: 1300, height: 900 }); ok('error shown, not a crash', await p.evaluate(() => !document.querySelector('.lab-err').hidden && !document.querySelector('.st-graph')));
    await p.hit('#labDef'); ok('reset brings the example back', (await p.$$('.gn')).length === 6);
    for (const [t, k] of [['avl', 4], ['bst', 8], ['heap', 2], ['sjf', 3], ['lru', 12], ['subnet', 3], ['dijkstra', 3], ['bellman', 1], ['degree', 3], ['havel', 1], ['bubble', 2], ['quick', 1], ['merge', 3], ['binary', 2], ['linear', 3], ['banker', 2]]) { await p.go('#/lab/' + t, `[data-st-go="${k}"]`); await p.waitForFunction(x => document.querySelector('.chip.on').dataset.lab === x, {}, t); await p.hit(`[data-st-go="${k}"]`); await new Promise(r => setTimeout(r, 650)); await (await p.$('#labHost')).screenshot({ path: `${OUTDIR}/lab-${t}.png` }); }
    // ছবির লেখা ফ্রেমের বাইরে যায় না
    await p.go('#/lecturer/toc', '.lx'); await p.evaluate(() => document.querySelectorAll('.lx').forEach(d => { d.open = true; })); await (await p.$('.lx-list')).screenshot({ path: OUTDIR + '/lect-toc.png' });
    const out = []; for (const id of ['ds', 'graph', 'os', 'toc', 'ai', 'code', 'dld', 'arch']) { await p.go('#/lecturer/' + id, '.lx'); out.push(...await p.evaluate(id => { document.querySelectorAll('.lx').forEach(d => { d.open = true; }); return [...document.querySelectorAll('.lx-fig svg')].flatMap((s, i) => { const b = s.getBoundingClientRect(); return [...s.querySelectorAll('text, ellipse, rect, path')].some(x => { const r = x.getBoundingClientRect(); return r.left < b.left - 2 || r.right > b.right + 2 || r.top < b.top - 2 || r.bottom > b.bottom + 2; }) ? [id + i] : []; }); }, id)); if (id !== 'toc') { const f = await p.$$('.lx-fig'); for (let i = 0; i < f.length; i++) await f[i].screenshot({ path: `${OUTDIR}/fig-${id}-${i}.png` }); } }
    ok('figures stay inside their frame', !out.length, out.join());
  };

  const look = async () => {
    await Promise.all(['light', 'dark'].map(async th => {
      const p = await open(D, th), low = [];
      for (const [h, s] of [['#/lecturer', '.hot'], ['#/lecturer/ds', '.lx'], ['#/lecturer/ai', '.lx'], ['#/lecturer/db/viva', '.lx'], ['#/lecturer/gk', '.lx'], ['#/lab/sjf', '.gantt'], ['#/lab/kruskal', '.st-graph'], ['#/lab/quick', '.cells'], ['#/lab/binary', '.cells'], ['#/lab/banker', '.cells'], ['#/lecturer/algo', '.lx'], ['#/print/lec-os', '.print-doc h2']]) { await p.go(h, s); await p.evaluate(() => document.querySelectorAll('.lx').forEach(d => { d.open = true; })); if (h.includes('lab')) await p.hit('[data-st-go="2"]'); await new Promise(r => setTimeout(r, 450)); low.push(...(await p.evaluate(contrast, '#app', 4.4)).filter(x => !/\.primary|chip\.on|pr-foot/.test(x)).map(x => h + ' ' + x)); }
      ok(`readable colours (${th})`, !low.length, low.slice(0, 4).join(' | ')); if (th === 'dark') { await p.go('#/lecturer/ai', '.lx'); await p.hit('.lx summary'); await p.screenshot({ path: OUTDIR + '/lect-dark.png', fullPage: true }); }
    }));
    const m = await open(M); const wide = [];
    for (const [h, s] of [['#/lecturer', '.hot'], ['#/lecturer/ds', '.lx'], ['#/lecturer/os', '.lx'], ['#/lecturer/toc', '.lx'], ['#/lecturer/sim', '.sim-s'], ['#/lab/kruskal', '.st-graph'], ['#/lab/lru', '.st-res table'], ['#/lab/srtf', '.gantt'], ['#/lab/subnet', '.st-res table'], ['#/lecturer/algo', '.lx'], ['#/lecturer/dm', '.lx'], ['#/lab/bellman', '.st-graph'], ['#/lab/merge', '.cells'], ['#/lab/banker', '.cells']]) { await m.go(h, s); await m.evaluate(() => document.querySelectorAll('.lx').forEach(d => { d.open = true; })); if (h.includes('lab')) { const k = await m.$$('[data-st-go]'); await m.hit(`[data-st-go="${k.length - 1}"]`); await new Promise(r => setTimeout(r, 600)); await m.$eval('#labForm', e => e.scrollIntoView()); await m.screenshot({ path: `${OUTDIR}/m-${h.split('/').pop()}.png` }); } if (!(await m.fits())) wide.push(h); }
    ok('fits a phone', !wide.length, wide.join()); await m.go('#/lecturer', '.hot'); await m.screenshot({ path: OUTDIR + '/m-lect.png' });
  };

  const results = await Promise.allSettled([answers(), pages(), simulator(), lab(), look()]);
  results.filter(r => r.status === 'rejected').forEach(r => ok('no crash', false, r.reason && r.reason.stack ? r.reason.stack.split('\n').slice(0, 3).join(' ') : String(r.reason)));
  ok('no JS errors', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
})().catch(e => { console.log(R.join('\n')); console.log('FATAL', e); process.exit(1); });
