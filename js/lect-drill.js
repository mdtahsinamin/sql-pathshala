/* 🔢 অঙ্ক অনুশীলন: #/lecturer/drill/<ধরন> — প্রতিবার নতুন সংখ্যা, নিজে উত্তর লেখো, সাথে সাথে যাচাই।
   সঠিক উত্তর আসে ল্যাবের অ্যালগরিদম থেকে (SB.lab.run), তাই ধাপে ধাপে সমাধানও দেখানো যায়। */
(function () {
  'use strict';
  const { $, $$, esc, store } = SB, { T, N } = SB.lecturer.kit, lab = SB.lab, { parseGraph, draw } = lab.kit;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), one = a => a[rnd(0, a.length - 1)];
  const distinct = (k, a, b) => { const s = new Set(); while (s.size < k) s.add(rnd(a, b)); return [...s]; };
  const last = r => Object.fromEntries(r.steps[r.steps.length - 1].table.rows);
  const tbl = rows => `<div class="lx-tb"><table><thead><tr>${rows[0].map(c => `<th>${esc(String(c))}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => `<td>${esc(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const big = s => `<p class="dr-big">${esc(s)}</p>`;
  const bits = (x, k) => x.toString(2).padStart(k, '0');

  // ═══════════ CRC আর Hamming ═══════════
  function crcWork(data, gen) {
    const a = (data + '0'.repeat(gen.length - 1)).split(''), lines = [a.join('')];
    for (let i = 0; i + gen.length <= a.length; i++) if (a[i] === '1') { lines.push(' '.repeat(i) + gen); for (let j = 0; j < gen.length; j++) a[i + j] = a[i + j] === gen[j] ? '0' : '1'; lines.push(a.join('')); }
    return { rem: a.slice(-(gen.length - 1)).join(''), lines };
  }
  function hamming(d) { const c = [0, 0, 0, +d[0], 0, +d[1], +d[2], +d[3]]; [1, 2, 4].forEach(p => { for (let i = 1; i < 8; i++) if (i !== p && i & p) c[p] ^= c[i]; }); return c.slice(1).join(''); }

  const EDGES = ['AB', 'AC', 'BC', 'BD', 'CD', 'CE', 'DE', 'DF', 'EF'];
  const graph = () => { const skip = new Set(Math.random() < .6 ? [one(['BC', 'CD', 'DE', 'BD'])] : []); return EDGES.filter(e => !skip.has(e)).map(e => `${e[0]} ${e[1]} ${rnd(1, 12)}`).join(', '); };
  const pic = (txt, dir) => { const g = parseGraph(txt, dir); g.weighted = true; return `<div class="dr-fig">${SB.graphHTML(draw(g, () => '', () => (dir ? 'arrow' : '')))}</div>`; };
  const distField = g => [{ l: ['A থেকে B C D E F-এর দূরত্ব', 'Distances from A to B C D E F'], a: g.split(' ').slice(1).map(x => x.split('=')[1]).join(' '), hint: '3 2 8 10 13' }];

  const decide = rej => ({ l: ['সিদ্ধান্ত: reject / do not reject', 'Decision: reject / do not reject'], a: rej ? 'reject' : 'do not reject', ok: s => (rej ? /^REJECT( H0)?$/ : /^(DO NOT|DON'T|FAIL TO|NOT) REJECT( H0)?$/).test(s) });

  // প্রতিটি ধরন: নাম, কী করতে হবে, gen() → { q, show, f: ঘর, lab | how }
  const KINDS = {
    subnet: { t: 'Subnetting', gen() {
      const p = rnd(17, 30), ip = [one([10, 172, 192, 203]), rnd(0, 254), rnd(0, 254), rnd(1, 254)].join('.'), r = lab.run('subnet', `${ip}/${p}`).answer;
      return { q: ['ঠিকানাটা থেকে বের করো', 'For this address, find'], show: big(`${ip}/${p}`), lab: ['subnet', `${ip}/${p}`], f: [['Subnet mask', 'Subnet mask'], ['Network ID', 'Network ID'], ['First host', 'First valid host'], ['Last host', 'Last valid host'], ['Broadcast', 'Broadcast address'], ['Hosts', 'Number of hosts']].map(([k, l]) => ({ l: [l, l], a: r[k] })) };
    } },
    cpu: { t: 'CPU scheduling', gen() {
      const kind = one(['fcfs', 'sjf', 'srtf', 'rr']), q = rnd(2, 3), at = [0, ...distinct(3, 1, 7).sort((a, b) => a - b)], bt = distinct(4, 1, 9), inp = at.map((a, i) => `${a} ${bt[i]}`).join(', ') + (kind === 'rr' ? `, q=${q}` : ''), w = lab.run(kind, inp).answer, name = { fcfs: 'FCFS', sjf: 'SJF (non-preemptive)', srtf: 'SRTF (preemptive SJF)', rr: `Round Robin, q = ${q}` }[kind];
      return { q: [`**${name}** দিয়ে Gantt chart আঁকো, তারপর গড় সময় বের করো।${kind === 'rr' ? ' একই মুহূর্তে নতুন process এলে সে আগে লাইনে দাঁড়ায়।' : ''}`, `Draw the Gantt chart for **${name}** and find the average times.${kind === 'rr' ? ' A process arriving at the moment a slice ends joins the queue first.' : ''}`], show: tbl([['Process', 'Arrival', 'Burst'], ...at.map((a, i) => ['P' + (i + 1), a, bt[i]])]), lab: [kind, inp], f: [{ l: ['গড় waiting time', 'Average waiting time'], a: w }, { l: ['গড় turnaround time', 'Average turnaround time'], a: w + bt.reduce((x, y) => x + y, 0) / 4 }] };
    } },
    page: { t: 'Page replacement', gen() {
      const kind = one(['fifo', 'lru', 'opt']), R = []; while (R.length < 12) { const x = rnd(0, 5); if (x !== R[R.length - 1]) R.push(x); } const inp = R.join(' ') + ' f=3';
      return { q: [`৩টি frame আর **${{ fifo: 'FIFO', lru: 'LRU', opt: 'Optimal' }[kind]}** নিয়মে page fault কয়টা?`, `With 3 frames and **${{ fifo: 'FIFO', lru: 'LRU', opt: 'Optimal' }[kind]}** replacement, how many page faults occur?`], show: big(R.join('  ')), lab: [kind, inp], f: [{ l: ['Page fault', 'Page faults'], a: lab.run(kind, inp).answer }] };
    } },
    banker: { t: "Banker's", gen() {
      let P, av, r, inp; const want = Math.random() < .75;
      do { P = Array.from({ length: 4 }, () => { const m = [rnd(1, 7), rnd(0, 5), rnd(1, 5)]; return { m, a: m.map(x => rnd(0, Math.min(x, 3))) }; }); av = [rnd(1, 3), rnd(0, 3), rnd(0, 3)]; inp = P.map(p => `${p.a.join(' ')} / ${p.m.join(' ')}`).join(', ') + `, avail = ${av.join(' ')}`; r = lab.run('banker', inp).answer; } while ((r !== 'unsafe') !== want);
      const valid = s => { const o = s.match(/P?\d/g) || []; if (r === 'unsafe') return /^UNSAFE( STATE)?$/.test(s); if (o.length !== 4 || new Set(o.map(x => x.slice(-1))).size !== 4) return false; let w = [...av]; return o.every(x => { const p = P[+x.slice(-1)]; if (!p || !p.m.every((m, i) => m - p.a[i] <= w[i])) return false; w = w.map((v, i) => v + p.a[i]); return true; }); };
      return { q: [`Available = **(${av.join(', ')})**। একটা safe sequence লেখো। না থাকলে unsafe লেখো।`, `Available = **(${av.join(', ')})**. Write a safe sequence, or write unsafe if there is none.`], show: tbl([['Process', 'Allocation A B C', 'Max A B C'], ...P.map((p, i) => ['P' + i, p.a.join(' '), p.m.join(' ')])]), lab: ['banker', inp], f: [{ l: ['Safe sequence', 'Safe sequence'], a: r, ok: valid, hint: 'P1 P3 P0 P2' }] };
    } },
    dijkstra: { t: 'Dijkstra', gen() { const g = graph(); return { q: ['A থেকে বাকি সবার সবচেয়ে কম দূরত্ব লেখো, ক্রমে ফাঁকা দিয়ে।', 'Write the shortest distances from A, in order, separated by spaces.'], show: pic(g), lab: ['dijkstra', g], f: distField(lab.run('dijkstra', g, 'A').answer) }; } },
    bellman: { t: 'Bellman–Ford', gen() {
      const neg = new Set([one(['CB', 'BD']), one(['DE', 'EF'])]), g = ['AB', 'AC', 'CB', 'BD', 'CE', 'DE', 'DF', 'EF'].map(e => `${e[0]} ${e[1]} ${neg.has(e) ? -rnd(1, 4) : rnd(2, 9)}`).join(', ');
      return { q: ['তিরগুলো একমুখী, দুটোর দাম ঋণাত্মক। A থেকে বাকি সবার দূরত্ব লেখো।', 'The edges are directed and two weights are negative. Write the distances from A.'], show: pic(g, true), lab: ['bellman', g], f: distField(lab.run('bellman', g, 'A').answer) };
    } },
    mst: { t: 'MST', gen() { const g = graph(); return { q: ['Minimum spanning tree-র মোট দাম কত? Kruskal বা Prim, যেটা খুশি।', 'What is the total weight of the minimum spanning tree? Use Kruskal or Prim.'], show: pic(g), lab: ['kruskal', g], f: [{ l: ['মোট দাম', 'Total weight'], a: lab.run('kruskal', g).answer }, { l: ['দাগের সংখ্যা', 'Number of edges'], a: 5 }] }; } },
    bst: { t: 'BST', gen() { const k = distinct(8, 10, 99).join(' '), t = last(lab.run('bst', k)); return { q: ['খালি BST-তে এই ক্রমে ঢোকাও, তারপর traversal লেখো।', 'Insert these into an empty BST in this order, then write the traversals.'], show: big(k), lab: ['bst', k], f: [{ l: ['Preorder', 'Preorder'], a: t.Preorder }, { l: ['Postorder', 'Postorder'], a: t.Postorder }] }; } },
    avl: { t: 'AVL', gen() { let k, r; do { k = distinct(6, 10, 99).join(' '); r = lab.run('avl', k); } while (r.answer === lab.run('bst', k).answer); const t = last(r); return { q: ['খালি AVL tree-তে এই ক্রমে ঢোকাও। অন্তত একবার ঘোরাতে হবে।', 'Insert these into an empty AVL tree in this order. At least one rotation is needed.'], show: big(k), lab: ['avl', k], f: [{ l: ['শেষে root', 'Root at the end'], a: +r.answer.split(' ')[0] }, { l: ['Preorder', 'Preorder'], a: t.Preorder }] }; } },
    heap: { t: 'Heap', gen() { let k, r; do { k = distinct(7, 1, 60).join(' '); r = lab.run('heap', k).answer; } while (r === k); return { q: ['এই array থেকে max-heap বানাও (শেষ অভিভাবক থেকে নিচে নামিয়ে)। শেষে array কেমন?', 'Build a max-heap from this array, sifting down from the last parent. What is the final array?'], show: big(k), lab: ['heap', k], f: [{ l: ['Max-heap array', 'Max-heap array'], a: r }] }; } },
    crc: { t: 'CRC', gen() { const gen = one(['1011', '1101', '10011', '11001']), data = '1' + bits(rnd(0, 127), 7), w = crcWork(data, gen); return { q: [`Generator **${gen}**। ডেটার সাথে কোন CRC যাবে?`, `The generator is **${gen}**. Which CRC is sent with the data?`], show: big(data), how: `${w.lines.join('\n')}\n\nCRC = ${w.rem}`, f: [{ l: ['CRC (ভাগশেষ)', 'CRC (remainder)'], a: w.rem, raw: true }, { l: ['পুরো frame', 'Whole frame'], a: data + w.rem, raw: true }] }; } },
    hamming: { t: 'Hamming', gen() {
      const d = bits(rnd(1, 15), 4), c = hamming(d), e = rnd(1, 7), bad = c.split('').map((b, i) => (i === e - 1 ? 1 - b : b)).join(''), d2 = c.split('');
      return { q: ['Even parity, (7, 4) code, parity বিট ১, ২, ৪ নম্বরে।', 'Even parity, (7, 4) code, parity bits at positions 1, 2 and 4.'], show: tbl([['', ''], [T('এই ডেটা encode করো', 'Encode this data'), d], [T('গ্রাহক এটা পেল, একটা বিট ভুল', 'The receiver got this, with one wrong bit'), bad]]),
        how: `p1 = d3 ⊕ d5 ⊕ d7 = ${d2[2]} ⊕ ${d2[4]} ⊕ ${d2[6]} = ${d2[0]}\np2 = d3 ⊕ d6 ⊕ d7 = ${d2[2]} ⊕ ${d2[5]} ⊕ ${d2[6]} = ${d2[1]}\np4 = d5 ⊕ d6 ⊕ d7 = ${d2[4]} ⊕ ${d2[5]} ⊕ ${d2[6]} = ${d2[3]}\ncodeword = ${c}\n\n${[1, 2, 4].map(p => `check ${p}: ${e & p ? 'fails' : 'passes'}`).join(', ')}\nwrong bit = ${[1, 2, 4].filter(p => e & p).join(' + ')}${[1, 2, 4].includes(e) ? '' : ' = ' + e}`, f: [{ l: ['Codeword', 'Codeword'], a: c, raw: true }, { l: ['কত নম্বর বিট ভুল?', 'Which bit is wrong?'], a: e }] };
    } },
    anova: { t: 'One-way ANOVA', gen() {
      let m, d, G, ssb, ssw, F;
      do { m = [rnd(12, 40), rnd(12, 40), rnd(12, 40)]; d = [rnd(1, 4), rnd(1, 4), rnd(1, 4)]; G = (m[0] + m[1] + m[2]) / 3; ssb = 3 * m.reduce((s, x) => s + (x - G) ** 2, 0); ssw = 2 * d.reduce((s, x) => s + x * x, 0); F = ssb / 2 / (ssw / 6); } while (!Number.isInteger(G) || F > 60 || F < .2 || Math.abs(F - 5.14) < .4);
      const g = m.map((x, i) => { const v = [x - d[i], x, x + d[i]]; return [v[rnd(0, 2)]].concat(v).filter((y, j, a) => a.indexOf(y) === j); }), rej = F > 5.14; F = +F.toFixed(2);
      return { q: ['তিন দলের গড় কি আলাদা? α = 0.05, **F(0.05; 2, 6) = 5.14**।', 'Do the three group means differ? α = 0.05, **F(0.05; 2, 6) = 5.14**.'], show: tbl([['Group', '1', '2', '3'], ...g.map((r, i) => ['ABC'[i], ...r])]),
        how: `means = ${m.join(', ')}; grand mean = ${G}\nSS(between) = 3 x [${m.map(x => `(${x} - ${G})^2`).join(' + ')}] = ${ssb}\nSS(within)  = ${d.map(x => 2 * x * x).join(' + ')} = ${ssw}\nMS(between) = ${ssb} / 2 = ${ssb / 2}\nMS(within)  = ${ssw} / 6 = ${+(ssw / 6).toFixed(3)}\nF = ${F} ${rej ? '>' : '<'} 5.14, so ${rej ? 'reject H0' : 'do not reject H0'}`,
        f: [{ l: ['SS (between)', 'SS (between)'], a: ssb }, { l: ['SS (within)', 'SS (within)'], a: ssw }, { l: ['F (২ দশমিক)', 'F (2 decimals)'], a: F }, decide(rej)] };
    } },
    ttest: { t: 't-test', gen() {
      const [k, c] = one([[3, 2.306], [4, 2.131], [5, 2.064]]), nn = k * k, se = one([.5, 1, 1.5, 2, 3]), mu = rnd(30, 90); let t; do { t = rnd(-16, 16) / 4; } while (Math.abs(Math.abs(t) - c) < .15 || !t);
      const x = +(mu + t * se).toFixed(3), sd = k * se, rej = Math.abs(t) > c;
      return { q: [`H₀: μ = **${mu}**, দুই দিকের পরীক্ষা, α = 0.05, critical t = **${c}**।`, `H₀: μ = **${mu}**, two-sided test, α = 0.05, critical t = **${c}**.`], show: tbl([['n', 'x̄', 's'], [nn, x, sd]]),
        how: `SE = s / sqrt(n) = ${sd} / ${k} = ${se}\nt = (${x} - ${mu}) / ${se} = ${t}\ndf = ${nn} - 1 = ${nn - 1}\n|t| = ${Math.abs(t)} ${rej ? '>' : '<'} ${c}, so ${rej ? 'reject H0' : 'do not reject H0'}`,
        f: [{ l: ['Standard error', 'Standard error'], a: se }, { l: ['t', 't'], a: t }, { l: ['Degrees of freedom', 'Degrees of freedom'], a: nn - 1 }, decide(rej)] };
    } },
    base: { t: 'Number system', gen() {
      const x = rnd(40, 255), k = rnd(5, 100), b = bits(k, 8), inv = b.replace(/./g, c => (c === '0' ? '1' : '0')), tc = bits(256 - k, 8);
      return { q: [`দশমিক **${x}**-কে রূপান্তর করো, আর −${k}-কে ৮ বিটের two's complement-এ লেখো।`, `Convert decimal **${x}**, and write −${k} in 8-bit two's complement.`], show: '', how: `${x} = ${bits(x, 1)} (binary) = ${x.toString(8)} (octal) = ${x.toString(16).toUpperCase()} (hex)\n\n+${k} = ${b}\ninvert = ${inv}\nadd 1  = ${tc}`, f: [{ l: ['Binary', 'Binary'], a: bits(x, 1), bin: true }, { l: ['Octal', 'Octal'], a: x.toString(8), raw: true }, { l: ['Hexadecimal', 'Hexadecimal'], a: x.toString(16).toUpperCase(), raw: true }, { l: [`−${k}, two's complement`, `−${k}, two's complement`], a: tc, raw: true }] };
    } }
  };
  const GROUPS = [['নেটওয়ার্ক', 'Networking', 'subnet crc hamming'], ['Operating System', 'Operating systems', 'cpu page banker'], ['গ্রাফ', 'Graphs', 'mst dijkstra bellman'], ['গাছ', 'Trees', 'bst avl heap'], ['সংখ্যা', 'Numbers', 'base'], ['পরিসংখ্যান', 'Statistics', 'ttest anova']];

  // ═══════════ উত্তর মেলানো ═══════════
  const latin = s => s.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[−–]/g, '-');
  const tidy = s => latin(String(s)).toUpperCase().replace(/->|→|>|<|,/g, ' ').replace(/\s+/g, ' ').trim();
  function right(f, v) {
    const s = tidy(v); if (!s) return false;
    if (f.ok) return f.ok(s);
    if (f.raw) return s.replace(/ /g, '') === f.a;
    if (f.bin) return /^[01 ]+$/.test(s) && s.replace(/ /g, '').replace(/^0+/, '') === f.a;
    if (typeof f.a === 'number') return /^-?\d*\.?\d+$/.test(s) && Math.abs(+s - f.a) < .011;
    return s === tidy(f.a);
  }

  const st = store.get('sqlbn-drill', {});
  const rich = s => SB.cards.rich(s);
  SB.lecturer.sub.drill = id => {
    if (!KINDS[id]) id = 'subnet'; const K = KINDS[id]; SB.context = { where: 'problem drill', title: K.t }; let p, shown, counted;
    $('#app').innerHTML = `<div class="page lect lab-page drill"><p class="muted small"><a href="#/lecturer">🎓 ${T('CSE লেকচারার প্রস্তুতি', 'CSE Lecturer Preparation')}</a></p><h1>🔢 ${T('অঙ্ক অনুশীলন', 'Problem Drill')}</h1>
      <p class="lead">${T('প্রতিবার নতুন সংখ্যা। খাতায় করো, উত্তর লেখো, সাথে সাথে মিলিয়ে নাও।', 'New numbers every time. Work on paper, enter your answer and check it at once.')}</p>
      <div class="lab-tools">${GROUPS.map(([bn, en, ids]) => `<div><span>${T(bn, en)}</span>${ids.split(' ').map(k => `<a class="chip ${k === id ? 'on' : ''}" ${k === id ? 'aria-current="page"' : ''} href="#/lecturer/drill/${k}">${KINDS[k].t}</a>`).join('')}</div>`).join('')}</div>
      <section class="dr-card" id="drCard"></section></div>`;
    const score = () => { const s = st[id] || { ok: 0, all: 0, run: 0 }; return s.all ? `${N(s.ok)}/${N(s.all)} ${T('ঠিক', 'right')}${s.run > 1 ? ` · ${T(`টানা ${N(s.run)}টা`, `${s.run} in a row`)}` : ''}` : ''; };
    const count = ok => { if (counted) return; counted = true; const s = st[id] = st[id] || { ok: 0, all: 0, run: 0 }; s.all++; if (ok) { s.ok++; s.run++; } else s.run = 0; store.set('sqlbn-drill', st); SB.recordActivity(); $('.dr-score').textContent = score(); };
    const fresh = () => {
      p = K.gen(); shown = counted = false;
      $('#drCard').innerHTML = `<div class="dr-head"><h2>${K.t}</h2><span class="dr-score muted">${score()}</span></div><p class="dr-q">${rich(T(...p.q))}</p>${p.show}
        <form id="drForm" autocomplete="off">${p.f.map((f, i) => `<label><span>${esc(T(...f.l))}</span><input data-f="${i}" spellcheck="false" autocapitalize="off" ${f.hint ? `placeholder="${T('যেমন', 'e.g.')} ${f.hint}"` : ''}><em aria-live="polite"></em></label>`).join('')}
        <div class="toolbar"><button class="btn primary">${T('মিলিয়ে দেখো', 'Check')}</button><button class="btn" type="button" id="drShow">${T('সমাধান দেখো', 'Show the solution')}</button><button class="btn" type="button" id="drNew">${T('নতুন অঙ্ক', 'New problem')}</button></div></form><p class="dr-msg" role="status"></p><div id="drSol"></div>`;
      $('#drForm').onsubmit = e => {
        e.preventDefault(); const v = $$('#drForm [data-f]'); if (v.every(x => !x.value.trim())) return v[0].focus();
        const r = p.f.map((f, i) => right(f, v[i].value)); v.forEach((x, i) => { x.classList.toggle('ok', r[i]); x.classList.toggle('no', !r[i]); x.nextElementSibling.textContent = r[i] ? '✓' : '✗'; x.setAttribute('aria-invalid', !r[i]); });
        const all = r.every(Boolean); if (!shown) count(all); $('.dr-msg').textContent = all ? T('সব ঠিক!', 'All correct!') : T(`${N(r.filter(Boolean).length)}/${N(r.length)} ঠিক। ✗ ঘরটা আবার ভাবো, বা সমাধান দেখো।`, `${r.filter(Boolean).length}/${r.length} correct. Think again about the ✗ box, or show the solution.`);
      };
      $('#drShow').onclick = () => {
        count(false); shown = true; const h = $('#drSol');
        h.innerHTML = `<div class="dr-ans">${p.f.map(f => `<div><span>${esc(T(...f.l))}</span><b>${esc(String(f.a))}</b></div>`).join('')}</div>${p.how ? `<pre class="dr-how">${esc(p.how)}</pre>` : '<div id="drLab"></div>'}`;
        if (p.lab) SB.renderStory($('#drLab'), { steps: lab.run(p.lab[0], p.lab[1]).steps, db: null }, { title: K.t, link: false });
      };
      $('#drNew').onclick = () => { fresh(); $('#drForm input').focus({ preventScroll: true }); };
    };
    fresh();
  };
  SB.lecturer.drill = { KINDS, right, state: st };
})();
