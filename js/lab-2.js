/* 🧪 অ্যালগরিদম ল্যাব, অংশ ২: Bellman–Ford, degree, degree sequence, sorting, searching, Banker's algorithm */
(function () {
  'use strict';
  const { esc } = SB;
  const { bad, step, tab, nums, parseGraph, draw, startOf, HELP, GROUPS } = SB.lab.kit;
  // এক সারি ঘর: [মান, রঙের class, নিচের লেখা]
  const cells = list => `<div class="cells">${list.map(([v, c, cap]) => `<span class="${c || ''}"><b>${esc(String(v))}</b><i>${esc(cap || '')}</i></span>`).join('')}</div>`;

  // ═══════════ Bellman–Ford ═══════════
  function bellman(text, s0) {
    const g = parseGraph(text, true), s = startOf(g, s0), d = {}, from = {}, rows = [], st = []; g.weighted = true;
    g.vs.forEach(v => { d[v] = Infinity; }); d[s] = 0;
    const show = v => (d[v] === Infinity ? '∞' : d[v]), two = e => g.E.some(x => x.a === e.b && x.b === e.a);
    const inCyc = (e, cyc) => cyc.includes(e.a) && cyc.includes(e.b) && from[e.b] === e;
    const pic = (hot = [], cyc = []) => draw(g, v => (cyc.includes(v) ? 'bad' : v === s ? 'cur' : d[v] < Infinity ? 'good' : ''), e => `arrow ${two(e) ? 'bend' : ''} ${cyc.length ? (inCyc(e, cyc) ? 'bad' : '') : hot.includes(e) || from[e.b] === e ? 'good' : ''}`);
    const t = () => tab('প্রতি দফার পরে দূরত্ব', 'Distances after each pass', ['pass', ...g.vs], rows.map(r => [...r]), [rows.length - 1]);
    const note = k => rows.push([k, ...g.vs.map(show)]);
    note(0);
    st.push(step(`${s} = 0, বাকি সব ∞`, `${s} = 0, all others ∞`, `প্রতি দফায় **সব দাগ** একবার করে দেখব: ওই দাগ দিয়ে গেলে কি কম পড়ে? সর্বোচ্চ V − 1 = ${g.vs.length - 1} দফা।`, `In each pass, look at **every edge** once: is it shorter to go through this edge? At most V − 1 = ${g.vs.length - 1} passes.`, { g: pic(), table: t() }));
    const pass = () => { const ch = [], hot = []; g.E.forEach(e => { if (d[e.a] + e.w < d[e.b]) { ch.push(`${e.b} = ${d[e.a]} ${e.w < 0 ? '−' : '+'} ${Math.abs(e.w)} = ${d[e.a] + e.w}`); d[e.b] = d[e.a] + e.w; from[e.b] = e; hot.push(e); } }); return { ch, hot }; };
    let calm = false;
    for (let k = 1; k < g.vs.length && !calm; k++) {
      const { ch, hot } = pass(); note(k); calm = !ch.length;
      st.push(calm ? step(`দফা ${k}: কিছু বদলায়নি`, `Pass ${k}: no change`, 'একটা দফায় কিছু না কমলে আর কখনো কমবে না। এখানেই থামা যায়।', 'If one pass changes nothing, no later pass can. We can stop here.', { g: pic(), table: t() })
        : step(`দফা ${k}`, `Pass ${k}`, `যাদের দূরত্ব কমল: **${ch.join('; ')}**।`, `Shorter now: **${ch.join('; ')}**.`, { g: pic(hot), table: t() }));
    }
    if (!calm) {
      const e = g.E.find(x => d[x.a] + x.w < d[x.b]);
      if (e) {
        from[e.b] = e; let v = e.b; for (let i = 0; i < g.vs.length; i++) v = from[v].a;
        const cyc = [v]; for (let u = from[v].a; u !== v; u = from[u].a) cyc.unshift(u);
        const sum = cyc.reduce((x, u) => x + from[u].w, 0), name = [...cyc, cyc[0]].join(' → ');
        st.push(step('ঋণাত্মক চক্র আছে', 'There is a negative cycle', `V − 1 দফার পরেও ${e.a}${e.b} দিয়ে কমানো যাচ্ছে। কারণ **${name}** ঘুরলে মোট ${sum}: যত ঘুরবে তত কমবে, তাই "সবচেয়ে ছোট পথ" বলে কিছু নেই।`, `After V − 1 passes, ${e.a}${e.b} still makes a path shorter. The cycle **${name}** has total ${sum}: every round makes it smaller, so no shortest path exists.`, { g: pic([], cyc), table: t() }));
        return { steps: st, answer: 'negative cycle', sum };
      }
      st.push(step('পরীক্ষার দফা: আর কমে না', 'Check pass: nothing gets shorter', 'V − 1 দফার পরে আরেকবার দেখলাম। কোনো দাগে কমে না, তাই ঋণাত্মক চক্র নেই।', 'One more look after V − 1 passes. No edge makes a path shorter, so there is no negative cycle.', { g: pic(), table: t() }));
    }
    const way = v => { const p = [v]; while (from[p[0]]) p.unshift(from[p[0]].a); return p.join(' → '); };
    st.push(step('সবচেয়ে ছোট পথগুলো', 'The shortest paths', 'সময় O(VE)। Dijkstra-র চেয়ে ধীর, কিন্তু **ঋণাত্মক দাগেও ঠিক** উত্তর দেয়।', 'Time O(VE). Slower than Dijkstra, but **correct with negative edges**.', { g: pic(), table: tab('উত্তর', 'Answer', ['to', 'distance', 'path'], g.vs.filter(v => v !== s).map(v => [v, show(v), d[v] === Infinity ? '–' : way(v)])) }));
    return { steps: st, answer: g.vs.map(v => `${v}=${show(v)}`).join(' ') };
  }

  // ═══════════ Degree ও handshaking lemma ═══════════
  function degree(text) {
    const g = parseGraph(text), rows = [], st = [], deg = {}, E = g.E.length;
    const t = on => tab('Degree', 'Degrees', ['vertex', 'incident edges', 'degree'], rows.map(r => [...r]), on ? [rows.length - 1] : []);
    g.vs.forEach(v => {
      const inc = g.E.filter(e => e.a === v || e.b === v), list = inc.map(e => e.a + e.b); deg[v] = inc.length; rows.push([v, list.join(' '), inc.length]);
      st.push(step(`deg(${v}) = ${inc.length}`, `deg(${v}) = ${inc.length}`, `${v}-কে ছুঁয়ে আছে ${inc.length}টা দাগ: **${list.join(', ')}**। এগুলোই ${v}-এর incident edge।`, `${inc.length} edge${inc.length > 1 ? 's touch' : ' touches'} ${v}: **${list.join(', ')}**. These are the edges incident to ${v}.`, { g: draw(g, u => (u === v ? 'cur' : deg[u] !== undefined ? 'good' : ''), e => (inc.includes(e) ? 'good' : '')), table: t(true) }));
    });
    const seq = g.vs.map(v => deg[v]).sort((x, y) => y - x), odd = g.vs.filter(v => deg[v] % 2), sum = seq.reduce((a, b) => a + b, 0);
    st.push(step(`যোগফল ${sum} = 2 × ${E}`, `The sum is ${sum} = 2 × ${E}`, '**Handshaking lemma:** degree-র যোগফল = ২ × দাগের সংখ্যা। প্রতিটি দাগের দুই মাথা, তাই সে দুবার গোনা হয়েছে।', '**Handshaking lemma:** the sum of the degrees is twice the number of edges. Every edge has two ends, so it was counted twice.', { g: draw(g, () => 'good', () => ''), table: t() }));
    const seen = new Set([g.vs[0]]), q = [g.vs[0]]; while (q.length) g.adj[q.pop()].forEach(([v]) => { if (!seen.has(v)) { seen.add(v); q.push(v); } });
    const eu = seen.size !== g.vs.length ? ['গ্রাফটা connected নয়, তাই Euler path নেই', 'The graph is not connected, so it has no Euler path'] : !odd.length ? ['সব degree জোড়, তাই **Euler circuit আছে**', 'Every degree is even, so it **has an Euler circuit**'] : odd.length === 2 ? [`ঠিক দুটো বিজোড়, তাই **Euler path আছে** (${odd.join(' থেকে ')}), circuit নেই`, `Exactly two are odd, so it **has an Euler path** (from ${odd.join(' to ')}) but no circuit`] : ['বিজোড় শীর্ষ দুটোর বেশি, তাই Euler path বা circuit নেই', 'More than two are odd, so it has neither an Euler path nor a circuit'];
    st.push(step(`বিজোড় degree-র শীর্ষ ${odd.length}টি`, `${odd.length} vertices of odd degree`, `${odd.length ? odd.join(', ') + '। ' : ''}এই সংখ্যা **সবসময় জোড়** হয়। ${eu[0]}।`, `${odd.length ? odd.join(', ') + '. ' : ''}This number is **always even**. ${eu[1]}.`, { g: draw(g, v => (odd.includes(v) ? 'cur' : 'good'), () => ''), table: t() }));
    st.push(step(`Degree sequence: ${seq.join(', ')}`, `Degree sequence: ${seq.join(', ')}`, 'Degree-গুলো বড় থেকে ছোট সাজালেই **degree sequence**।', 'Write the degrees from largest to smallest: that is the **degree sequence**.', { html: cells(seq.map(x => [x])) }));
    return { steps: st, answer: seq.join(' '), sum, odd: odd.length };
  }

  // ═══════════ Degree sequence: Havel–Hakimi ═══════════
  function havel(text) {
    const a = nums(text, 10).map(Number), N = a.length, st = [], E = [], sum = a.reduce((x, y) => x + y, 0);
    let L = a.map((d, i) => ({ d, v: 'v' + (i + 1) }));
    const sort = () => { L = L.map((x, i) => [x, i]).sort((x, y) => y[0].d - x[0].d || x[1] - y[1]).map(x => x[0]); };
    const row = (c = () => '') => cells(L.map((x, i) => [x.d, c(i), x.v])), no = (bn, en, html) => { st.push(step('গ্রাফ সম্ভব নয়', 'Not graphical', bn, en, { html })); return { steps: st, answer: 'not graphical' }; };
    sort();
    st.push(step('বড় থেকে ছোট সাজাও', 'Sort from largest to smallest', `যোগফল ${sum}। Handshaking lemma বলে এটা জোড় হতেই হবে।`, `The sum is ${sum}. By the handshaking lemma it must be even.`, { html: row() }));
    if (sum % 2) return no(`যোগফল ${sum} বিজোড়, কিন্তু সেটা ২ × দাগের সংখ্যা হওয়ার কথা।`, `The sum ${sum} is odd, but it should be twice the number of edges.`, row());
    while (L.length && L[0].d) {
      const { d, v } = L[0]; if (d > L.length - 1) return no(`${v}-এর লাগবে ${d} জন পড়শি, কিন্তু বাকি আছে মাত্র ${L.length - 1} জন।`, `${v} needs ${d} neighbours, but only ${L.length - 1} vertices are left.`, row(i => (i ? '' : 'bad')));
      const hit = L.slice(1, d + 1), who = hit.map(x => x.v).join(', ');
      st.push(step(`${d} বাদ, পরের ${d}টা থেকে ১ কমাও`, `Remove ${d} and subtract 1 from the next ${d}`, `${v}-কে পরের সবচেয়ে বড় ${d} জনের সাথে জুড়ে দিলাম: ${who}।`, `${v} is joined to the next ${d} largest: ${who}.`, { html: row(i => (!i ? 'cur' : i <= d ? 'good' : '')) }));
      L.shift(); const neg = hit.find(x => !x.d); hit.forEach(x => { x.d--; E.push([v, x.v]); });
      if (neg) return no(`${neg.v}-এর আর কোনো দাগ বাকি ছিল না, কমিয়ে −1 হয়ে গেল।`, `${neg.v} had no edges left, and it became −1.`, row(i => (L[i].d < 0 ? 'bad' : '')));
      sort(); const more = L.some(x => x.d); st.push(step('আবার সাজাও', 'Sort again', more ? 'সব শূন্য হওয়া পর্যন্ত একই কাজ।' : 'সব শূন্য হয়ে গেছে।', more ? 'Repeat until all are zero.' : 'All are zero now.', { html: row() }));
    }
    const R = N > 6 ? 125 : 100, nodes = Object.fromEntries(a.map((d, i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / N; return ['v' + (i + 1), [270 + 1.75 * R * Math.cos(t), R + 30 + R * Math.sin(t), `v${i + 1}`, 'good', 'oval']]; }));
    st.push(step('গ্রাফ সম্ভব (graphical)', 'Graphical', `সব শূন্য, তাই এমন simple graph আছে। জোড়াগুলো মনে রেখে একটা এঁকে দিলাম: ${N} শীর্ষ, ${E.length} দাগ।`, `All zeros, so such a simple graph exists. Here is one, drawn from the joins above: ${N} vertices and ${E.length} edges.`, { g: { w: 540, h: 2 * R + 60, nodes, edges: E } }));
    return { steps: st, answer: 'graphical', edges: E };
  }

  // ═══════════ Sorting ═══════════
  const CASES = {
    bubble: [['O(n)', 'already sorted, with early stop'], ['O(n²)', 'random order'], ['O(n²)', 'reverse order']],
    selection: [['O(n²)', 'always scans the rest'], ['O(n²)', 'same'], ['O(n²)', 'same']],
    insertion: [['O(n)', 'already sorted'], ['O(n²)', 'random order'], ['O(n²)', 'reverse order']],
    merge: [['O(n log n)', 'always splits in half'], ['O(n log n)', 'same'], ['O(n log n)', 'same']],
    quick: [['O(n log n)', 'pivot near the middle'], ['O(n log n)', 'random order'], ['O(n²)', 'pivot always smallest or largest']]
  };
  const RULE = {
    bubble: ['পাশাপাশি দুজনের তুলনা, উল্টো থাকলে জায়গা বদল। প্রতি দফায় সবচেয়ে বড়টা শেষে চলে যায়', 'Compare neighbours and swap them if out of order. Each pass moves the largest to the end', 'জায়গা বদল', 'swaps'],
    selection: ['বাকিদের মধ্যে সবচেয়ে ছোটটা খুঁজে সামনে বসাও', 'Find the smallest of the rest and put it in front', 'জায়গা বদল', 'swaps'],
    insertion: ['পরের সংখ্যাটা নিয়ে বাঁয়ের সাজানো অংশে ঠিক জায়গায় ঢোকাও', 'Take the next number and insert it into the sorted part on the left', 'সরানো', 'shifts'],
    merge: ['অর্ধেক করে ভাঙো, তারপর সাজানো দুই টুকরো জোড়া দাও', 'Split in half, then merge two sorted pieces', 'কপি', 'copies'],
    quick: ['শেষেরটাকে pivot ধরো। ছোটরা বাঁয়ে, বড়রা ডানে', 'Take the last element as the pivot. Smaller ones go left, larger ones right', 'জায়গা বদল', 'swaps']
  };
  const timeTable = c => tab('সময়', 'Time', ['case', 'time', 'when'], [['Best', ...c[0]], ['Average', ...c[1]], ['Worst', ...c[2]]]);
  function sorter(kind) {
    return text => {
      const a = nums(text, 10).map(Number), N = a.length, rows = [], st = [], rule = RULE[kind]; let cmp = 0, mv = 0;
      const row = c => cells(a.map((v, i) => [v, ...[].concat((c && c(i)) || '')]));
      const table = () => tab('খাতায় যেভাবে লিখবে', 'Write it like this', [kind === 'merge' ? 'merge' : kind === 'quick' ? 'partition' : 'pass', 'array'], rows.map(r => [...r]), [rows.length - 1]);
      const add = (tb, te, sb, se, c) => { rows.push([rows.length + 1, a.join(' ')]); st.push(step(tb, te, sb, se, { html: row(c), table: table() })); };
      const swap = (i, j) => { if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; mv++; } };
      st.push(step('শুরুর array', 'The array at the start', `${rule[0]}।`, `${rule[1]}.`, { html: row() }));
      if (kind === 'bubble') for (let i = 0; i < N - 1; i++) {
        const was = mv, end = N - 1 - i; for (let j = 0; j < end; j++) { cmp++; if (a[j] > a[j + 1]) swap(j, j + 1); } const sw = mv - was;
        add(`দফা ${i + 1}: ${sw} বার বদল`, `Pass ${i + 1}: ${sw} swap${sw === 1 ? '' : 's'}`, sw ? `${a[end]} নিজের জায়গায় পৌঁছে গেছে।` : 'একবারও বদলাতে হয়নি, মানে **সাজানো হয়ে গেছে**। আগেই থামো।', sw ? `${a[end]} is now in its place.` : 'No swap was needed, so the array **is sorted**. Stop early.', x => (!sw || x >= end ? 'good' : ''));
        if (!sw) break;
      }
      if (kind === 'selection') for (let i = 0; i < N - 1; i++) {
        let m = i; for (let j = i + 1; j < N; j++) { cmp++; if (a[j] < a[m]) m = j; } const out = a[i]; swap(i, m);
        add(`দফা ${i + 1}: সবচেয়ে ছোট ${a[i]}`, `Pass ${i + 1}: the smallest is ${a[i]}`, m !== i ? `${a[i]} আর ${out} জায়গা বদলাল।` : `${a[i]} আগে থেকেই ঠিক জায়গায়।`, m !== i ? `${a[i]} and ${out} change places.` : `${a[i]} is already in place.`, x => (x === i ? 'cur' : x < i ? 'good' : ''));
      }
      if (kind === 'insertion') for (let i = 1; i < N; i++) {
        const k = a[i]; let j = i - 1; while (j >= 0) { cmp++; if (a[j] <= k) break; a[j + 1] = a[j]; j--; mv++; } a[j + 1] = k; const moved = a.slice(j + 2, i + 1).join(', ');
        add(`দফা ${i}: ${k} ঢোকাও`, `Pass ${i}: insert ${k}`, moved ? `${moved} এক ঘর করে ডানে সরল।` : `${k} তার বাঁয়ের জনের চেয়ে ছোট নয়, নড়তে হলো না।`, moved ? `${moved} moved one place to the right.` : `${k} is not smaller than the one on its left, so it stays.`, x => (x === j + 1 ? 'cur' : x <= i ? 'good' : ''));
      }
      if (kind === 'merge') (function go(lo, hi) {
        if (lo >= hi) return; const mid = (lo + hi) >> 1; go(lo, mid); go(mid + 1, hi);
        const l = a.slice(lo, mid + 1), r = a.slice(mid + 1, hi + 1), name = `[${l.join(' ')}] + [${r.join(' ')}]`; let k = lo;
        while (l.length && r.length) { cmp++; a[k++] = r[0] < l[0] ? r.shift() : l.shift(); } [...l, ...r].forEach(v => { a[k++] = v; }); mv += hi - lo + 1;
        const now = a.slice(lo, hi + 1).join(' ');
        add(name, name, `দুই টুকরোর মাথা তুলনা করে ছোটটা আগে নাও: **${now}**।`, `Compare the heads of the two pieces and take the smaller first: **${now}**.`, x => (x >= lo && x <= hi ? 'good' : 'dim'));
      })(0, N - 1);
      if (kind === 'quick') {
        const fixed = new Set();
        (function go(lo, hi) {
          if (lo > hi) return; if (lo === hi) { fixed.add(lo); return; }
          const p = a[hi]; let i = lo; for (let j = lo; j < hi; j++) { cmp++; if (a[j] < p) swap(i++, j); } swap(i, hi); fixed.add(i);
          const l = a.slice(lo, i).join(' ') || '–', r = a.slice(i + 1, hi + 1).join(' ') || '–', lop = l === '–' || r === '–';
          add(`Pivot ${p}`, `Pivot ${p}`, `বাঁয়ে ছোটরা: **${l}**। ডানে বাকিরা: **${r}**। ${p} নিজের পাকা জায়গায়।${lop ? ' এক পাশ খালি: এমন বারবার হলেই O(n²)।' : ''}`, `Smaller on the left: **${l}**. The rest on the right: **${r}**. ${p} is in its final place.${lop ? ' One side is empty: if this keeps happening, the time is O(n²).' : ''}`, x => (x === i ? ['cur', 'pivot'] : fixed.has(x) ? 'good' : x < lo || x > hi ? 'dim' : ''));
          go(lo, i - 1); go(i + 1, hi);
        })(0, N - 1);
      }
      const most = N * (N - 1) / 2;
      st.push(step('সাজানো শেষ', 'Sorted', `এই অঙ্কে তুলনা **${cmp}** বার, ${rule[2]} **${mv}** বার।${kind === 'merge' ? '' : ` ${N}টা সংখ্যায় সবচেয়ে খারাপ হলে তুলনা n(n − 1)/2 = ${most}।`}`, `This input took **${cmp}** comparisons and **${mv}** ${rule[3]}.${kind === 'merge' ? '' : ` The worst case for ${N} numbers is n(n − 1)/2 = ${most} comparisons.`}`, { html: row(() => 'good'), table: timeTable(CASES[kind]) }));
      return { steps: st, answer: a.join(' '), cmp, mv };
    };
  }

  // ═══════════ Searching ═══════════
  function search(kind) {
    return text => {
      let key = null; const body = text.replace(/[,;\s]*k\s*=\s*(\d{1,4})\s*$/i, (_, x) => { key = +x; return ''; }); if (key === null) bad('শেষে কাকে খুঁজবে লেখো, যেমন k=23।', 'Add the number to find at the end, e.g. k=23.');
      let a = nums(body, 16).map(Number); const N = a.length, st = [], rows = []; let cmp = 0, at = -1;
      const row = c => cells(a.map((v, i) => [v, ...[].concat(c(i) || '')]));
      if (kind === 'linear') {
        st.push(step(`${key} খুঁজি`, `Look for ${key}`, 'বাঁ থেকে একটা একটা করে দেখব। Array সাজানো না হলেও চলে।', 'Check the elements one by one from the left. The array need not be sorted.', { html: row(() => '') }));
        for (let i = 0; i < N && at < 0; i++) { cmp++; if (a[i] === key) at = i; const hit = at === i; st.push(step(hit ? `পাওয়া গেছে: index ${i}` : `${a[i]} নয়`, hit ? `Found at index ${i}` : `${a[i]} is not it`, `${cmp} নম্বর তুলনা।`, `Comparison number ${cmp}.`, { html: row(x => (x === i ? [hit ? 'good' : 'cur', 'i'] : x < i ? 'dim' : '')) })); }
      } else {
        const ok = a.every((v, i) => !i || a[i - 1] <= v); if (!ok) a = [...a].sort((x, y) => x - y);
        st.push(step(ok ? `${key} খুঁজি` : 'আগে সাজাতে হলো', ok ? `Look for ${key}` : 'It had to be sorted first', `${ok ? '' : 'তোমার array সাজানো ছিল না। '}Binary search শুধু **সাজানো** array-তে চলে।`, `${ok ? '' : 'Your array was not sorted. '}Binary search works only on a **sorted** array.`, { html: row(() => '') }));
        let lo = 0, hi = N - 1; const t = () => tab('খাতার টেবিল', 'Write it like this', ['low', 'high', 'mid', 'a[mid]', ''], rows.map(r => [...r]), [rows.length - 1]);
        while (lo <= hi && at < 0) {
          const m = (lo + hi) >> 1, v = a[m], l = lo, h = hi; cmp++;
          const c = i => [i === m ? (v === key ? 'good' : 'cur') : i < l || i > h ? 'dim' : '', [i === l && 'low', i === m && 'mid', i === h && 'high'].filter(Boolean).join(' ')];
          rows.push([lo, hi, m, v, v === key ? 'found' : v < key ? 'go right' : 'go left']); const eq = `mid = ⌊(${l} + ${h}) / 2⌋ = ${m}`;
          if (v === key) { at = m; st.push(step(`পাওয়া গেছে: index ${m}`, `Found at index ${m}`, `${eq}, আর a[${m}] = ${key}।`, `${eq}, and a[${m}] = ${key}.`, { html: row(c), table: t() })); }
          else if (v < key) { lo = m + 1; st.push(step(`${v} < ${key}: ডানে যাও`, `${v} < ${key}: go right`, `${eq}। ${v} ও তার বাঁয়ের সবাই বাদ: low = ${lo}।`, `${eq}. Drop ${v} and everything to its left: low = ${lo}.`, { html: row(c), table: t() })); }
          else { hi = m - 1; st.push(step(`${v} > ${key}: বাঁয়ে যাও`, `${v} > ${key}: go left`, `${eq}। ${v} ও তার ডানের সবাই বাদ: high = ${hi}।`, `${eq}. Drop ${v} and everything to its right: high = ${hi}.`, { html: row(c), table: t() })); }
        }
      }
      const lin = kind === 'linear', worst = lin ? N : Math.floor(Math.log2(N)) + 1, big = lin ? 1000 : 10;
      st.push(step(at < 0 ? `${key} নেই: −1` : `${cmp} তুলনায় শেষ`, at < 0 ? `${key} is not there: −1` : `Done in ${cmp} comparison${cmp > 1 ? 's' : ''}`, `${N}টার মধ্যে খুঁজতে সবচেয়ে খারাপ হলে ${worst} বার তুলনা লাগে। 1000টার মধ্যে হলে ${big} বার।`, `With ${N} elements, the worst case is ${worst} comparison${worst > 1 ? 's' : ''}. With 1000 elements it would be ${big}.`, { html: row(i => (i === at ? 'good' : 'dim')), table: timeTable(lin ? [['O(1)', 'first element'], ['O(n)', 'about n/2 comparisons'], ['O(n)', 'last element or missing']] : [['O(1)', 'middle element'], ['O(log n)', 'most elements'], ['O(log n)', 'found last, or missing']]) }));
      return { steps: st, answer: at, cmp, worst };
    };
  }

  // ═══════════ Banker's algorithm ═══════════
  function banker(text) {
    const P = []; let av = null, req = null;
    const vec = s => s.trim().split(/\s+/).map(x => { if (!/^\d{1,3}$/.test(x)) bad(`"${s.trim()}" বোঝা গেল না। সংখ্যাগুলো ফাঁকা দিয়ে লেখো।`, `Could not read "${s.trim()}". Write numbers separated by spaces.`); return +x; });
    text.split(/[,;\n]+/).map(x => x.trim()).filter(Boolean).forEach(x => {
      let m; if ((m = x.match(/^avail(?:able)?\s*=\s*(.+)$/i))) av = vec(m[1]);
      else if ((m = x.match(/^req(?:uest)?\s*=\s*P(\d)\s+(.+)$/i))) req = { p: +m[1], r: vec(m[2]) };
      else if ((m = x.match(/^([^/]+)\/([^/]+)$/))) P.push({ a: vec(m[1]), m: vec(m[2]) });
      else bad(`"${x}" বোঝা গেল না। প্রতি process এভাবে লেখো: 0 1 0 / 7 5 3`, `Could not read "${x}". Write each process like this: 0 1 0 / 7 5 3`);
    });
    if (!P.length || P.length > 8) bad('১ থেকে ৮টা process দাও।', 'Enter 1 to 8 processes.'); if (!av) bad('শেষে available লেখো, যেমন avail = 3 3 2।', 'Add the available resources, e.g. avail = 3 3 2.');
    const K = av.length; if (K > 5 || P.some(p => p.a.length !== K || p.m.length !== K) || (req && req.r.length !== K)) bad('সবখানে একই সংখ্যক resource দাও (সর্বোচ্চ ৫)।', 'Use the same number of resources everywhere (at most 5).');
    P.forEach((p, i) => { if (p.a.some((x, r) => x > p.m[r])) bad(`P${i}-এর allocation তার max-এর চেয়ে বেশি।`, `The allocation of P${i} is larger than its maximum.`); }); if (req && !P[req.p]) bad(`P${req.p} নামে কেউ নেই।`, `There is no P${req.p}.`);
    const need = p => p.m.map((x, r) => x - p.a[r]), le = (x, y) => x.every((v, r) => v <= y[r]), J = v => v.join(' '), V = v => `(${v.join(', ')})`, st = [], RN = 'ABCDE'.slice(0, K).split(''), names = RN.join(' '), seq = [], after = {};
    const table = on => tab('অবস্থা', 'The state', ['', `Allocation ${names}`, `Need ${names}`, 'Work after'], P.map((p, i) => ['P' + i, J(p.a), J(need(p)), after[i] ? J(after[i]) : '']), on === undefined ? [] : [on]);
    const line = (w, l = 'Work') => `${cells(w.map((x, r) => [x, '', `${l} ${RN[r]}`]))}${seq.length ? cells(seq.map((i, k) => ['P' + i, 'good', String(k + 1)])) : ''}`;
    st.push(step('Need = Max − Allocation', 'Need = Max − Allocation', `কার আর সর্বোচ্চ কত লাগতে পারে সেটা বের করো। হাতে আছে Available = **${V(av)}**।`, `Find how much more each process may ask for. Available = **${V(av)}**.`, { html: line(av, 'Avail'), table: tab('শুরুর অবস্থা', 'The state at the start', ['', `Allocation ${names}`, `Max ${names}`, `Need ${names}`], P.map((p, i) => ['P' + i, J(p.a), J(p.m), J(need(p))])) }));
    if (req) {
      const p = P[req.p], who = 'P' + req.p, r = V(req.r);
      if (!le(req.r, need(p))) { st.push(step('অনুরোধ ভুল', 'The request is an error', `${who} চাইছে ${r}, কিন্তু তার Need মাত্র ${V(need(p))}। আগে বলা সর্বোচ্চের বেশি চাওয়া যায় না।`, `${who} asks for ${r}, but its Need is only ${V(need(p))}. A process may not exceed the maximum it declared.`, { html: line(av, 'Avail'), table: table(req.p) })); return { steps: st, answer: 'error' }; }
      if (!le(req.r, av)) { st.push(step(`${who} অপেক্ষা করবে`, `${who} must wait`, `${who} চাইছে ${r}, কিন্তু হাতে আছে ${V(av)}। এখন দেওয়ার মতো নেই।`, `${who} asks for ${r}, but only ${V(av)} is available.`, { html: line(av, 'Avail'), table: table(req.p) })); return { steps: st, answer: 'wait' }; }
      p.a = p.a.map((x, i) => x + req.r[i]); av = av.map((x, i) => x - req.r[i]);
      st.push(step(`${who} চাইল ${r}`, `${who} asks for ${r}`, `Request ≤ Need আর Request ≤ Available, দুটোই ঠিক। **দিয়েছি ধরে নিয়ে** নতুন অবস্থা লেখো: Available = ${V(av)}। এবার দেখো এটা safe কিনা।`, `Request ≤ Need and Request ≤ Available both hold. **Pretend to grant it** and write the new state: Available = ${V(av)}. Now check whether it is safe.`, { html: line(av, 'Avail'), table: table(req.p) }));
    }
    let w = [...av], i = 0, miss = 0, wait = [];
    while (seq.length < P.length && miss < P.length) {
      const p = P[i], nd = need(p);
      if (!seq.includes(i) && le(nd, w)) {
        const was = w; w = w.map((x, r) => x + p.a[r]); seq.push(i); after[i] = w; miss = 0;
        st.push(step(`P${i} শেষ করতে পারে`, `P${i} can finish`, `${wait.length ? `${wait.join(', ')}-এর Need এখন Work দিয়ে মেটে না, অপেক্ষা করুক। ` : ''}P${i}-এর Need ${V(nd)} ≤ ${V(was)}। কাজ শেষে সে ${V(p.a)} ফেরত দেবে: Work = **${V(w)}**।`, `${wait.length ? `${wait.join(', ')} must wait: Work does not cover the Need. ` : ''}The Need of P${i}, ${V(nd)}, is ≤ ${V(was)}. When it ends it returns ${V(p.a)}: Work = **${V(w)}**.`, { html: line(w), table: table(i) })); wait = [];
      } else { miss++; if (!seq.includes(i)) wait.push('P' + i); }
      i = (i + 1) % P.length;
    }
    const safe = seq.length === P.length, S = seq.map(x => 'P' + x).join(', '), left = P.map((_, x) => x).filter(x => !seq.includes(x)).map(x => 'P' + x).join(', ');
    st.push(safe ? step('Safe', 'Safe', `Safe sequence: **<${S}>**।${req ? ` তাই P${req.p}-এর অনুরোধ **মঞ্জুর**।` : ' অন্য ক্রমও থাকতে পারে; একটা দেখালেই যথেষ্ট।'}`, `Safe sequence: **<${S}>**.${req ? ` So the request of P${req.p} is **granted**.` : ' Other orders may exist; one is enough.'}`, { html: line(w), table: table() })
      : step('Unsafe', 'Unsafe', `Work = ${V(w)} দিয়ে ${left}-এর Need মেটে না। ${req ? `তাই P${req.p}-কে এখন দেওয়া যাবে না, সে অপেক্ষা করবে।` : 'Unsafe মানে deadlock হয়ে গেছে তা নয়, **হতে পারে**।'}`, `Work = ${V(w)} cannot satisfy the Need of ${left}. ${req ? `So P${req.p} is refused for now and waits.` : 'Unsafe does not mean that a deadlock has happened; it means that one **may** happen.'}`, { html: line(w), table: table() }));
    return { steps: st, answer: safe ? seq.map(x => 'P' + x).join(' ') : 'unsafe' };
  }

  // ═══════════ ল্যাবে যোগ ═══════════
  const S0 = '5 2 9 1 6 3', F0 = '2 5 8 12 16 23 38 k=23';
  Object.assign(HELP, {
    digraph: ['একমুখী দাগগুলো লেখো: কোথা থেকে, কোথায়, দাম। ঋণাত্মক দামও চলে, যেমন C B -3।', 'Enter the directed edges: from, to, weight. Negative weights are allowed, e.g. C B -3.'],
    seq: ['Degree-গুলো লেখো, ফাঁকা দিয়ে।', 'Enter the degrees, separated by spaces.'], sort: ['যে সংখ্যাগুলো সাজাবে সেগুলো লেখো (সর্বোচ্চ ১০টা)।', 'Enter the numbers to sort (at most 10).'],
    find: ['সংখ্যাগুলো লেখো, শেষে কাকে খুঁজবে, যেমন k=23।', 'Enter the numbers, then the one to find, e.g. k=23.'],
    bank: ['প্রতি process-এর Allocation / Max, কমা দিয়ে আলাদা; শেষে avail। অনুরোধ যাচাই করতে চাইলে যোগ করো: req = P1 1 0 2', 'Enter Allocation / Max for each process, separated by commas, then avail. To test a request, add: req = P1 1 0 2']
  });
  Object.assign(SB.lab.TOOLS, {
    bellman: ['Bellman–Ford', bellman, 'A B 4, A C 5, B D 3, C B -3, D E 2, C E 6', 'digraph', 1],
    degree: ['Degree', degree, 'A B, A C, B C, B D, C D, D E', 'graph'], havel: ['Degree sequence', havel, '4 3 3 2 2 2', 'seq'],
    bubble: ['Bubble', sorter('bubble'), S0, 'sort'], selection: ['Selection', sorter('selection'), S0, 'sort'], insertion: ['Insertion', sorter('insertion'), S0, 'sort'], merge: ['Merge', sorter('merge'), S0, 'sort'], quick: ['Quick', sorter('quick'), S0, 'sort'],
    linear: ['Linear', search('linear'), F0, 'find'], binary: ['Binary', search('binary'), F0, 'find'],
    banker: ["Banker's", banker, '0 1 0 / 7 5 3, 2 0 0 / 3 2 2, 3 0 2 / 9 0 2, 2 1 1 / 2 2 2, 0 0 2 / 4 3 3, avail = 3 3 2', 'bank']
  });
  GROUPS[0][2] += ' bellman degree havel';
  GROUPS.splice(2, 0, ['Sorting', 'Sorting', 'bubble selection insertion merge quick'], ['Searching', 'Searching', 'linear binary']);
  GROUPS.push(['Deadlock', 'Deadlock', 'banker']);
})();
