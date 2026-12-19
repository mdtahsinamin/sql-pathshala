/* 🧪 অ্যালগরিদম ল্যাব: নিজের গ্রাফ, সংখ্যা, IP বা process দিলে ধাপে ধাপে চলে।
   প্রতিটি টুল steps বানায়, আর story.js সেটা অ্যানিমেশন করে দেখায়। ঠিকানা: #/lab/<tool>/<input> */
(function () {
  'use strict';
  const { $, $$, esc, n } = SB;
  const EN = () => I18N.lang === 'en';
  const T = (bn, en) => (EN() ? en : bn);
  const bad = (bn, en) => { throw Object.assign(new Error(en), { lab: { bn, en } }); };
  const step = (tbn, ten, sbn, sen, o) => ({ t: { bn: tbn, en: ten }, s: { bn: sbn, en: sen }, ...o });
  const tab = (bn, en, cols, rows, on) => ({ title: { bn, en }, cols, rows, on });
  const order = (a, b) => a.localeCompare(b, 'en', { numeric: true });

  // ═══════════ গ্রাফ ═══════════
  const G0 = 'A B 4, A C 2, B C 1, B D 5, C D 8, C E 10, D E 2, D F 6, E F 3';
  const SPOT = { A: [50, 115], B: [185, 40], C: [185, 190], D: [350, 40], E: [350, 190], F: [485, 115] };
  function parseGraph(text, dir) { // dir: দাগগুলো একমুখী তির
    const E = [], V = new Set(); let weighted = false;
    text.split(/[,;\n]+/).map(x => x.trim()).filter(Boolean).forEach(x => {
      const m = x.match(/^([A-Za-z0-9]{1,3})\s*[\s\-–]\s*([A-Za-z0-9]{1,3})(?:[\s:=]+(-?\d+(?:\.\d+)?))?$/) || x.match(/^([A-Za-z])([A-Za-z])(?:\s*[:=]?\s*(-?\d+(?:\.\d+)?))?$/);
      if (!m) bad(`"${x}" বোঝা গেল না। এভাবে লেখো: A B 4`, `Could not read "${x}". Write it like this: A B 4`);
      const a = m[1].toUpperCase(), b = m[2].toUpperCase(), w = m[3] === undefined ? 1 : +m[3];
      if (a === b) bad(`${a} থেকে ${a}: নিজের সাথে নিজের দাগ চলবে না।`, `${a} to ${a}: an edge needs two different vertices.`);
      if (E.some(e => (e.a === a && e.b === b) || (!dir && e.a === b && e.b === a))) bad(`${a}–${b} দুবার লেখা হয়েছে।`, `${a}–${b} is written twice.`);
      if (m[3] !== undefined) weighted = true;
      V.add(a); V.add(b); E.push({ a, b, w });
    });
    if (!E.length) bad('অন্তত একটা দাগ দাও, যেমন A B 4।', 'Enter at least one edge, e.g. A B 4.');
    if (V.size > 10 || E.length > 20) bad('সর্বোচ্চ ১০টা শীর্ষ আর ২০টা দাগ, নইলে ছবি পড়া যায় না।', 'At most 10 vertices and 20 edges, so that the drawing stays readable.');
    const vs = [...V].sort(order), known = vs.every(v => SPOT[v]), R = vs.length > 6 ? 125 : 100;
    const pos = known ? SPOT : Object.fromEntries(vs.map((v, i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / vs.length; return [v, [270 + 1.75 * R * Math.cos(t), R + 30 + R * Math.sin(t)]]; }));
    const adj = {}; vs.forEach(v => { adj[v] = []; }); E.forEach(e => { adj[e.a].push([e.b, e]); if (!dir) adj[e.b].push([e.a, e]); });
    vs.forEach(v => adj[v].sort((x, y) => order(x[0], y[0])));
    return { vs, E, adj, weighted, pos, h: known ? 230 : 2 * R + 60 };
  }
  const draw = (g, node, edge) => ({ w: 540, h: g.h, nodes: Object.fromEntries(g.vs.map(v => [v, [...g.pos[v], v, node(v) || '', 'oval']])), edges: g.E.map(e => [e.a, e.b, g.weighted ? String(e.w) : '', edge(e) || '']) });
  const startOf = (g, s) => (g.vs.includes(s) ? s : g.vs[0]);
  const path = a => a.join(' → ');

  function bfs(text, s0) {
    const g = parseGraph(text), s = startOf(g, s0), seen = new Set([s]), q = [s], out = [], tree = new Set(), level = { [s]: 0 };
    const pic = cur => draw(g, v => (v === cur ? 'cur' : out.includes(v) ? 'good' : seen.has(v) ? 'key' : ''), e => (tree.has(e) ? 'good' : ''));
    const t = () => tab('Queue', 'Queue', ['queue', 'visited'], [[q.join(' ') || '–', out.join(' ') || '–']]);
    const st = [step(`${s} থেকে শুরু`, `Start at ${s}`, `${s}-কে চিহ্ন দিয়ে **queue**-তে রাখো। Queue মানে লাইন: যে আগে আসে সে আগে বের হয়।`, `Mark ${s} and put it in the **queue**. A queue is a line: first in, first out.`, { g: pic(), table: t() })];
    while (q.length) {
      const u = q.shift(), add = []; out.push(u);
      g.adj[u].forEach(([v, e]) => { if (!seen.has(v)) { seen.add(v); q.push(v); add.push(v); tree.add(e); level[v] = level[u] + 1; } });
      st.push(step(`${u} বের হলো`, `Take out ${u}`, add.length ? `${u}-এর নতুন পড়শি **${add.join(', ')}** লাইনের পেছনে দাঁড়াল।` : `${u}-এর সব পড়শিকে আগেই চিহ্ন দেওয়া আছে, নতুন কেউ নেই।`, add.length ? `New neighbours **${add.join(', ')}** join the back of the queue.` : `All the neighbours of ${u} are already marked.`, { g: pic(u), table: t() }));
    }
    const miss = g.vs.filter(v => !seen.has(v)), L = []; out.forEach(v => { (L[level[v]] = L[level[v]] || []).push(v); });
    st.push(step(`ক্রম: ${out.join(' ')}`, `Order: ${out.join(' ')}`, `সবুজ দাগগুলো **BFS tree**। ${s} থেকে যত ধাপ দূরে, তত নম্বর level।${miss.length ? ` ${miss.join(', ')}-তে যাওয়ার পথ নেই, গ্রাফটা connected নয়।` : ''}`, `The green edges form the **BFS tree**. The level is the number of edges from ${s}.${miss.length ? ` ${miss.join(', ')} cannot be reached: the graph is not connected.` : ''}`, { g: pic(), table: tab('Level', 'Levels', ['level', 'vertices'], L.map((x, i) => [i, x.join(' ')])) }));
    return { steps: st, answer: out.join(' ') };
  }
  function dfs(text, s0) {
    const g = parseGraph(text), s = startOf(g, s0), out = [], stack = [], tree = new Set(), st = [], seen = new Set(); let prev = null;
    const pic = cur => draw(g, v => (v === cur ? 'cur' : stack.includes(v) ? 'good' : seen.has(v) ? 'good' : ''), e => (tree.has(e) ? 'good' : ''));
    const go = (u, from, e) => {
      seen.add(u); out.push(u); stack.push(u); if (e) tree.add(e);
      const back = from && prev !== from;
      st.push(step(from ? `${from} থেকে ${u}` : `${u} থেকে শুরু`, from ? `${from} to ${u}` : `Start at ${u}`, `${back ? `আগের পথ শেষ, তাই **${from}**-এ ফিরে আসা (backtrack)। ` : ''}${from ? `${from}-এর প্রথম না-দেখা পড়শি ${u}। আরও গভীরে যাও।` : 'এক পথ ধরে যতদূর যাওয়া যায় যাবে, আটকালে ফিরবে।'}`, `${back ? `That path is finished, so go **back to ${from}**. ` : ''}${from ? `${u} is the first unvisited neighbour of ${from}. Go deeper.` : 'Follow one path as far as it goes, and come back when stuck.'}`, { g: pic(u), table: tab('Stack', 'Stack', ['stack', 'visited'], [[stack.join(' '), out.join(' ')]]) }));
      prev = u;
      g.adj[u].forEach(([v, x]) => { if (!seen.has(v)) go(v, u, x); });
      stack.pop(); prev = stack[stack.length - 1];
    };
    go(s);
    const miss = g.vs.filter(v => !seen.has(v));
    st.push(step(`ক্রম: ${out.join(' ')}`, `Order: ${out.join(' ')}`, `সবুজ দাগগুলো **DFS tree**।${miss.length ? ` ${miss.join(', ')}-তে যাওয়া যায়নি, গ্রাফটা connected নয়।` : ' প্রতিটি শীর্ষে একবার, প্রতিটি দাগ দুবার দেখা: O(V + E)।'}`, `The green edges form the **DFS tree**.${miss.length ? ` ${miss.join(', ')} cannot be reached: the graph is not connected.` : ' Each vertex is visited once and each edge is examined twice: O(V + E).'}`, { g: pic() }));
    return { steps: st, answer: out.join(' ') };
  }
  function kruskal(text) {
    const g = parseGraph(text), E = [...g.E].sort((x, y) => x.w - y.w), par = {}; g.vs.forEach(v => { par[v] = v; });
    const find = x => (par[x] === x ? x : find(par[x])), yes = new Set(), no = new Set(); let total = 0;
    const pic = cur => draw(g, v => (cur && (v === cur.a || v === cur.b) ? 'cur' : [...yes].some(e => e.a === v || e.b === v) ? 'good' : ''), e => (yes.has(e) ? 'good' : no.has(e) ? 'bad' : ''));
    const t = on => tab('দাগ, সস্তা থেকে দামি', 'Edges, cheapest first', ['edge', 'weight', ''], E.map(e => [e.a + e.b, e.w, yes.has(e) ? '✓' : no.has(e) ? '✗' : '']), on === undefined ? [] : [on]);
    const st = [step('দাগগুলো সাজাও', 'Sort the edges', 'সব দাগ দাম অনুযায়ী **ছোট থেকে বড়** সাজাও। এবার ওপর থেকে একটা একটা করে দেখব।', 'Sort all the edges **from cheapest to dearest**. Then take them one by one.', { g: pic(), table: t() })];
    for (let i = 0; i < E.length && yes.size < g.vs.length - 1; i++) {
      const e = E[i], ok = find(e.a) !== find(e.b);
      if (ok) { par[find(e.a)] = find(e.b); yes.add(e); total += e.w; } else no.add(e);
      st.push(ok ? step(`${e.a}${e.b} (${e.w}) নাও`, `Take ${e.a}${e.b} (${e.w})`, `${e.a} আর ${e.b} আলাদা দলে ছিল, তাই চক্র হবে না। দুই দল এক হলো। মোট ${total}।`, `${e.a} and ${e.b} were in different groups, so there is no cycle. The groups merge. Total ${total}.`, { g: pic(e), table: t(i) })
        : step(`${e.a}${e.b} (${e.w}) বাদ`, `Reject ${e.a}${e.b} (${e.w})`, `${e.a} আর ${e.b} আগে থেকেই **একই দলে**। এটা নিলে চক্র হয়ে যাবে।`, `${e.a} and ${e.b} are already in the **same group**. This edge would make a cycle.`, { g: pic(e), table: t(i) }));
    }
    const full = yes.size === g.vs.length - 1;
    st.push(step(full ? `MST-র মোট দাম ${total}` : `গ্রাফটা connected নয়`, full ? `The MST costs ${total}` : 'The graph is not connected', full ? `${g.vs.length}টি শীর্ষ, তাই ঠিক ${yes.size}টি দাগ: **${[...yes].map(e => e.a + e.b).join(', ')}**।` : `সব শীর্ষ জোড়া যায়নি। যা পাওয়া গেল তা **minimum spanning forest**, মোট ${total}।`, full ? `${g.vs.length} vertices need exactly ${yes.size} edges: **${[...yes].map(e => e.a + e.b).join(', ')}**.` : `Some vertices cannot be joined. The result is a **minimum spanning forest** with total ${total}.`, { g: pic(), table: t() }));
    return { steps: st, answer: total };
  }
  function prim(text, s0) {
    const g = parseGraph(text), s = startOf(g, s0), inT = new Set([s]), yes = [], st = []; let total = 0;
    const cand = () => g.E.filter(e => inT.has(e.a) !== inT.has(e.b)).sort((x, y) => x.w - y.w);
    const pic = cur => draw(g, v => (v === cur ? 'cur' : inT.has(v) ? 'good' : ''), e => (yes.includes(e) ? 'good' : ''));
    const t = () => { const c = cand(); return c.length ? tab('গাছ থেকে বাইরে যাওয়া দাগ', 'Edges leaving the tree', ['edge', 'weight'], c.map(e => [e.a + e.b, e.w]), [0]) : undefined; };
    st.push(step(`${s} থেকে শুরু`, `Start at ${s}`, `গাছে এখন শুধু ${s}। গাছ থেকে বাইরে যাওয়া দাগগুলোর মধ্যে **সবচেয়ে সস্তাটা** বারবার নেব।`, `The tree has only ${s}. Again and again, take the **cheapest edge leaving the tree**.`, { g: pic(s), table: t() }));
    for (let c; (c = cand()).length;) {
      const e = c[0], v = inT.has(e.a) ? e.b : e.a; inT.add(v); yes.push(e); total += e.w;
      st.push(step(`${e.a}${e.b} (${e.w}) দিয়ে ${v} এলো`, `${v} joins by ${e.a}${e.b} (${e.w})`, `বাইরে যাওয়া দাগের মধ্যে ${e.a}${e.b} ছিল সবচেয়ে সস্তা। মোট ${total}।`, `${e.a}${e.b} was the cheapest edge leaving the tree. Total ${total}.`, { g: pic(v), table: t() }));
    }
    const full = inT.size === g.vs.length;
    st.push(step(full ? `MST-র মোট দাম ${total}` : 'গ্রাফটা connected নয়', full ? `The MST costs ${total}` : 'The graph is not connected', full ? `ক্রম: **${yes.map(e => e.a + e.b).join(', ')}**। Kruskal চালালেও একই মোট আসবে।` : `${s} থেকে যাদের কাছে যাওয়া যায় শুধু তাদেরই গাছ হলো।`, full ? `Order: **${yes.map(e => e.a + e.b).join(', ')}**. Kruskal gives the same total.` : `The tree covers only the vertices that can be reached from ${s}.`, { g: pic() }));
    return { steps: st, answer: total };
  }
  function dijkstra(text, s0) {
    const g = parseGraph(text), s = startOf(g, s0); if (g.E.some(e => e.w < 0)) bad('Dijkstra ঋণাত্মক দামে কাজ করে না। Bellman–Ford লাগবে।', 'Dijkstra does not work with negative weights. Bellman–Ford is needed.');
    const d = {}, from = {}, fix = [], st = []; g.vs.forEach(v => { d[v] = Infinity; }); d[s] = 0;
    const show = v => (d[v] === Infinity ? '∞' : d[v]);
    const pic = cur => draw(g, v => (v === cur ? 'cur' : fix.includes(v) ? 'good' : ''), e => (fix.some(v => from[v] === e) ? 'good' : ''));
    const other = (e, v) => (e.a === v ? e.b : e.a);
    const t = on => tab('এখন পর্যন্ত দূরত্ব', 'Distances so far', ['vertex', 'distance', 'from', 'fixed'], g.vs.map(v => [v, show(v), from[v] ? other(from[v], v) : '–', fix.includes(v) ? '✓' : '']), on ? on.map(v => g.vs.indexOf(v)) : []);
    st.push(step(`${s} = 0, বাকি সব ∞`, `${s} = 0, all others ∞`, `${s} থেকে নিজের দূরত্ব শূন্য। বাকিদের পথ এখনো জানা নেই, তাই ∞।`, `The distance from ${s} to itself is zero. No other path is known yet, so the rest are ∞.`, { g: pic(), table: t([s]) }));
    for (;;) {
      const u = g.vs.filter(v => !fix.includes(v) && d[v] < Infinity).sort((a, b) => d[a] - d[b])[0]; if (!u) break;
      fix.push(u); const up = [];
      g.adj[u].forEach(([v, e]) => { if (!fix.includes(v) && d[u] + e.w < d[v]) { up.push(`${v}: ${d[u]} + ${e.w} = ${d[u] + e.w}`); d[v] = d[u] + e.w; from[v] = e; } });
      st.push(step(`${u} পাকা হলো (${d[u]})`, `Fix ${u} (${d[u]})`, `বাকিদের মধ্যে ${u} সবচেয়ে কাছে। ${up.length ? `${u} হয়ে গেলে আরও কম: **${up.join('; ')}**।` : 'এখান থেকে কারো দূরত্ব কমল না।'}`, `${u} is the nearest of those left. ${up.length ? `Going through ${u} is shorter: **${up.join('; ')}**.` : 'No distance gets shorter from here.'}`, { g: pic(u), table: t(up.map(x => x.split(':')[0])) }));
    }
    const way = v => { const p = [v]; while (from[p[0]]) p.unshift(other(from[p[0]], p[0])); return path(p); };
    st.push(step('সবচেয়ে ছোট পথগুলো', 'The shortest paths', 'সবুজ দাগগুলো **shortest-path tree**। এটা আর MST সবসময় এক নয়।', 'The green edges form the **shortest-path tree**. It is not always the same as the MST.', { g: pic(), table: tab('উত্তর', 'Answer', ['to', 'distance', 'path'], g.vs.filter(v => v !== s).map(v => [v, show(v), d[v] === Infinity ? '–' : way(v)])) }));
    return { steps: st, answer: g.vs.map(v => `${v}=${show(v)}`).join(' ') };
  }

  // ═══════════ গাছ ═══════════
  const nums = (text, max, del) => {
    const a = text.trim().split(/[\s,;]+/).filter(Boolean);
    a.forEach(x => { if (!(del ? /^-?\d{1,4}$/ : /^\d{1,4}$/).test(x)) bad(`"${x}" চলবে না। ০ থেকে ৯৯৯৯-এর সংখ্যা ফাঁকা দিয়ে লেখো।`, `"${x}" is not allowed. Enter numbers from 0 to 9999 separated by spaces.`); });
    if (!a.length) bad('কয়েকটা সংখ্যা লেখো।', 'Enter some numbers.');
    if (a.length > max) bad(`সর্বোচ্চ ${n(max)}টা সংখ্যা।`, `At most ${max} numbers.`);
    return a;
  };
  function treePic(root, cls = {}) {
    const nodes = {}, edges = []; let i = 0, deep = 0;
    const size = t => (t ? 1 + size(t.l) + size(t.r) : 0), gap = Math.min(64, Math.max(46, 520 / Math.max(1, size(root))));
    const walk = (t, d) => { if (!t) return; walk(t.l, d + 1); nodes['k' + t.k] = [36 + gap * i++, 30 + d * 62, String(t.k), cls[t.k] || '', 'oval']; deep = Math.max(deep, d); walk(t.r, d + 1); [t.l, t.r].forEach(c => { if (c) edges.push(['k' + t.k, 'k' + c.k]); }); };
    walk(root, 0);
    return { w: Math.max(260, 72 + gap * Math.max(0, i - 1)), h: 60 + deep * 62, nodes, edges };
  }
  const trav = { pre: t => (t ? [t.k, ...trav.pre(t.l), ...trav.pre(t.r)] : []), ino: t => (t ? [...trav.ino(t.l), t.k, ...trav.ino(t.r)] : []), post: t => (t ? [...trav.post(t.l), ...trav.post(t.r), t.k] : []),
    level: t => { const o = [], q = t ? [t] : []; while (q.length) { const x = q.shift(); o.push(x.k); if (x.l) q.push(x.l); if (x.r) q.push(x.r); } return o; } };
  const travStep = root => step('চার রকম traversal', 'The four traversals', '**Inorder সবসময় সাজানো**। না হলে বুঝবে গাছে ভুল আছে, খাতায় যাচাই করার সহজ উপায়।', '**Inorder is always sorted**. If it is not, there is a mistake in the tree: an easy check in the exam.', { g: treePic(root), table: tab('Traversal', 'Traversals', ['order', 'keys'], [['Preorder', trav.pre(root).join(' ')], ['Inorder', trav.ino(root).join(' ')], ['Postorder', trav.post(root).join(' ')], ['Level order', trav.level(root).join(' ')]]) });
  function bst(text) {
    const st = []; let root = null;
    nums(text, 15, true).forEach(x => {
      const k = Math.abs(+x), way = [], turn = []; let p = null, t = root;
      while (t && t.k !== k) { way.push(t.k); turn.push(`${k} ${k < t.k ? '<' : '>'} ${t.k}`); p = t; t = k < t.k ? t.l : t.r; }
      const seen = Object.fromEntries(way.map(v => [v, 'good']));
      if (x[0] !== '-') {
        if (t) { st.push(step(`${k} আগেই আছে`, `${k} is already there`, 'একই key দুবার রাখা হয় না।', 'Equal keys are not stored twice.', { g: treePic(root, { [k]: 'cur' }) })); return; }
        const nw = { k, l: null, r: null }; if (!p) root = nw; else if (k < p.k) p.l = nw; else p.r = nw;
        st.push(step(`${k} ঢোকাও`, `Insert ${k}`, p ? `${turn.join(', ')}। তাই ${p.k}-এর ${k < p.k ? 'বাঁয়ে' : 'ডানে'} বসল।` : 'প্রথমজনই মূল (root)।', p ? `${turn.join(', ')}. So it goes to the ${k < p.k ? 'left' : 'right'} of ${p.k}.` : 'The first key becomes the root.', { g: treePic(root, { ...seen, [k]: 'cur' }) }));
        return;
      }
      if (!t) { st.push(step(`${k} নেই`, `${k} is not there`, 'যা নেই তা মোছা যায় না।', 'A key that is not in the tree cannot be deleted.', { g: treePic(root || { k }) })); return; }
      const put = (par, old, nw) => { if (!par) root = nw; else if (par.l === old) par.l = nw; else par.r = nw; };
      if (t.l && t.r) {
        let sp = t, sc = t.r; while (sc.l) { sp = sc; sc = sc.l; }
        st.push(step(`${k} মোছো: দুই সন্তান`, `Delete ${k}: two children`, `ডান ডালের সবচেয়ে ছোটজন **${sc.k}**, সে-ই inorder successor। সে ${k}-এর জায়গা নেবে।`, `The smallest key in the right subtree is **${sc.k}**, the inorder successor. It takes the place of ${k}.`, { g: treePic(root, { [k]: 'bad', [sc.k]: 'cur' }) }));
        put(sp, sc, sc.r); t.k = sc.k;
        st.push(step(`${sc.k} বসল`, `${sc.k} moves up`, 'বাঁয়ের সবাই এখনো ছোট, ডানের সবাই এখনো বড়। নিয়ম ভাঙেনি।', 'Everything on the left is still smaller and everything on the right still larger.', { g: treePic(root, { [t.k]: 'cur' }) }));
      } else {
        const c = t.l || t.r;
        st.push(step(`${k} মোছো: ${c ? 'এক সন্তান' : 'পাতা'}`, `Delete ${k}: ${c ? 'one child' : 'a leaf'}`, c ? `তার একমাত্র সন্তান ${c.k}-কে ওপরে তুলে দাও।` : 'সন্তান নেই, সোজা ফেলে দাও।', c ? `Link its only child, ${c.k}, to the parent.` : 'It has no child, so just remove it.', { g: treePic(root, { [k]: 'bad' }) }));
        put(p, t, c);
        if (root) st.push(step('মোছা শেষ', 'Deleted', 'গাছটা এখন এমন।', 'This is the tree now.', { g: treePic(root, c ? { [c.k]: 'cur' } : {}) }));
      }
    });
    if (root) st.push(travStep(root));
    return { steps: st, answer: root ? trav.level(root).join(' ') : '' };
  }
  function avl(text) {
    const st = []; let root = null;
    const H = t => (t ? 1 + Math.max(H(t.l), H(t.r)) : 0), bf = t => H(t.l) - H(t.r);
    const table = () => { const rows = []; (function w(t) { if (t) { w(t.l); rows.push([t.k, H(t) - 1, bf(t) > 0 ? '+' + bf(t) : bf(t)]); w(t.r); } })(root); return tab('Balance factor', 'Balance factors', ['node', 'height', 'L − R'], rows, rows.map((r, i) => (Math.abs(+r[2]) > 1 ? i : -1)).filter(i => i >= 0)); };
    const right = y => { const x = y.l; y.l = x.r; x.r = y; return x; }, left = x => { const y = x.r; x.r = y.l; y.l = x; return y; };
    nums(text, 15).forEach(s => {
      const k = +s, way = []; let t = root; while (t && t.k !== k) { way.push(t); t = k < t.k ? t.l : t.r; }
      if (t) { st.push(step(`${k} আগেই আছে`, `${k} is already there`, 'একই key দুবার রাখা হয় না।', 'Equal keys are not stored twice.', { g: treePic(root, { [k]: 'cur' }) })); return; }
      const nw = { k, l: null, r: null }, p = way[way.length - 1]; if (!p) root = nw; else if (k < p.k) p.l = nw; else p.r = nw;
      const z = [...way].reverse().find(v => Math.abs(bf(v)) > 1);
      st.push(step(`${k} ঢোকাও`, `Insert ${k}`, z ? `${z.k}-এ ফারাক ${bf(z)} হয়ে গেছে। −১ থেকে +১-এর বাইরে, তাই ঘোরাতে হবে।` : 'সব নোডের ফারাক −১ থেকে +১-এর মধ্যে। ঘোরানো লাগবে না।', z ? `The balance factor of ${z.k} is now ${bf(z)}, outside −1 to +1. A rotation is needed.` : 'Every balance factor is between −1 and +1. No rotation is needed.', { g: treePic(root, { [k]: 'cur', ...(z ? { [z.k]: 'bad' } : {}) }), table: table() }));
      if (!z) return;
      const zp = way[way.indexOf(z) - 1], set = v => { if (!zp) root = v; else if (zp.l === z) zp.l = v; else zp.r = v; };
      const L = k < z.k, c = L ? z.l : z.r, inner = L ? k > c.k : k < c.k, name = (L ? 'L' : 'R') + (k < c.k ? 'L' : 'R');
      if (inner) {
        if (L) z.l = left(c); else z.r = right(c);
        st.push(step(`${name}: আগে ${c.k}-এ ${L ? 'বাঁ' : 'ডান'} ঘোরা`, `${name}: first rotate ${L ? 'left' : 'right'} at ${c.k}`, 'নতুন key ভেতরের দিকে গেছে, তাই **দুই ঘোরা**। প্রথমটা সেটাকে সোজা লাইনে আনে।', 'The new key went to the inner side, so **two rotations** are needed. The first one straightens the line.', { g: treePic(root, { [z.k]: 'bad', [(L ? z.l : z.r).k]: 'cur' }), table: table() }));
      }
      const top = L ? right(z) : left(z); set(top);
      st.push(step(`${name}: ${z.k}-এ ${L ? 'ডান' : 'বাঁ'} ঘোরা`, `${name}: rotate ${L ? 'right' : 'left'} at ${z.k}`, `**${top.k}** ওপরে উঠল, ${z.k} তার ${L ? 'ডান' : 'বাঁ'} সন্তান হলো। আবার সমান।`, `**${top.k}** moves up and ${z.k} becomes its ${L ? 'right' : 'left'} child. The tree is balanced again.`, { g: treePic(root, { [top.k]: 'cur', [z.k]: 'good' }), table: table() }));
    });
    st.push(travStep(root));
    return { steps: st, answer: trav.level(root).join(' ') };
  }
  // heap-এর প্রতিটি সংখ্যার নিজের id আছে, তাই জায়গা বদলটা চোখে দেখা যায়
  function heapPic(h, cls = {}) {
    const D = Math.floor(Math.log2(Math.max(1, h.length))), W = Math.max(280, 2 ** D * 62), nodes = {}, edges = [];
    h.forEach((e, i) => { const d = Math.floor(Math.log2(i + 1)), at = i + 1 - 2 ** d; nodes[e.id] = [W * (at + .5) / 2 ** d, 30 + d * 62, String(e.v), cls[e.id] || '', 'oval']; if (i) edges.push([h[(i - 1) >> 1].id, e.id]); });
    return { w: W, h: 60 + D * 62, nodes, edges };
  }
  const arr = h => tab('Array', 'Array', h.map((_, i) => String(i)), [h.map(e => e.v)]);
  const items = (text, max) => nums(text, max).map((v, i) => ({ id: 'h' + i, v: +v }));
  function heap(text) {
    const h = items(text, 12), st = [], swap = (i, j) => { [h[i], h[j]] = [h[j], h[i]]; };
    st.push(step('Array থেকে গাছ', 'The array as a tree', 'i নম্বর ঘরের সন্তান 2i+1 আর 2i+2। এখনো max-heap নয়।', 'The children of index i are 2i+1 and 2i+2. This is not a max-heap yet.', { g: heapPic(h), table: arr(h) }));
    for (let s = (h.length >> 1) - 1; s >= 0; s--) {
      let i = s, moved = false; const id = h[s].id, v = h[s].v;
      for (;;) {
        let b = i; [2 * i + 1, 2 * i + 2].forEach(c => { if (c < h.length && h[c].v > h[b].v) b = c; });
        if (b === i) break;
        const up = h[b].v; swap(i, b); moved = true;
        st.push(step(`${v} আর ${up} জায়গা বদলাল`, `Swap ${v} and ${up}`, `${up} বড়, তাই ওপরে। ${v} নিচে নামল।`, `${up} is larger, so it moves up and ${v} moves down.`, { g: heapPic(h, { [id]: 'cur', [h[i].id]: 'good' }), table: arr(h) })); i = b;
      }
      if (!moved) st.push(step(`${v} ঠিক জায়গায়`, `${v} is in place`, 'সে তার সন্তানদের চেয়ে ছোট নয়।', 'It is not smaller than its children.', { g: heapPic(h, { [id]: 'cur' }), table: arr(h) }));
    }
    st.push(step(`Max-heap: ${h.map(e => e.v).join(' ')}`, `Max-heap: ${h.map(e => e.v).join(' ')}`, `সবচেয়ে বড় **${h[0].v}** মাথায়। শেষ অভিভাবক থেকে মূল পর্যন্ত এভাবে বানালে মোট O(n)।`, `The largest, **${h[0].v}**, is at the root. Building from the last parent up to the root takes O(n) in total.`, { g: heapPic(h), table: arr(h) }));
    return { steps: st, answer: h.map(e => e.v).join(' ') };
  }
  function minheap(text) {
    const all = items(text, 12), h = [], st = [], swap = (i, j) => { [h[i], h[j]] = [h[j], h[i]]; };
    all.forEach(e => {
      h.push(e); let i = h.length - 1; const ups = [];
      while (i && h[i].v < h[(i - 1) >> 1].v) { ups.push(h[(i - 1) >> 1].v); swap(i, (i - 1) >> 1); i = (i - 1) >> 1; }
      st.push(step(`${e.v} ঢোকাও`, `Insert ${e.v}`, ups.length ? `শেষে বসল, তারপর ${ups.join(', ')}-এর চেয়ে ছোট বলে ওপরে উঠল।` : h.length === 1 ? 'একাই মূল।' : 'শেষে বসল। অভিভাবকের চেয়ে ছোট নয়, তাই সেখানেই থাকল।', ups.length ? `It is placed at the end, then moves up past ${ups.join(', ')} because it is smaller.` : h.length === 1 ? 'It is the root.' : 'It is placed at the end and stays there, because it is not smaller than its parent.', { g: heapPic(h, { [e.id]: 'cur' }), table: arr(h) }));
    });
    const built = h.map(e => e.v).join(' ');
    if (h.length > 1) {
      const top = h[0]; h[0] = h.pop(); const id = h[0].id, v = h[0].v, downs = []; let i = 0;
      for (;;) { let b = i; [2 * i + 1, 2 * i + 2].forEach(c => { if (c < h.length && h[c].v < h[b].v) b = c; }); if (b === i) break; downs.push(h[b].v); swap(i, b); i = b; }
      st.push(step(`সবচেয়ে ছোট ${top.v} বের করো`, `Remove the minimum, ${top.v}`, `শেষের ${v}-কে মূলে বসাও, তারপর ছোট সন্তানের সাথে বদলাতে বদলাতে নামাও${downs.length ? ` (${downs.join(', ')})` : ''}।`, `Move the last key, ${v}, to the root, then push it down, swapping with the smaller child${downs.length ? ` (${downs.join(', ')})` : ''}.`, { g: heapPic(h, { [id]: 'cur' }), table: arr(h) }));
    }
    return { steps: st, answer: built, after: h.map(e => e.v).join(' ') };
  }

  // ═══════════ Subnet ═══════════
  const dot = x => [24, 16, 8, 0].map(s => (x >>> s) & 255).join('.');
  const bin = x => [24, 16, 8, 0].map(s => ((x >>> s) & 255).toString(2).padStart(8, '0')).join('.');
  function subnet(text) {
    const m = text.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*\/\s*(\d{1,2})$/);
    if (!m || m.slice(1, 5).some(v => +v > 255)) bad('এভাবে লেখো: 192.168.1.11/26 (প্রতি ঘর ০–২৫৫)', 'Write it like this: 192.168.1.11/26 (each part 0–255)');
    const p = +m[5]; if (p < 8 || p > 30) bad('/8 থেকে /30-এর মধ্যে দাও। /31 আর /32-এ সাধারণ host থাকে না।', 'Use a prefix from /8 to /30. /31 and /32 have no ordinary hosts.');
    const ip = ((+m[1] << 24) | (+m[2] << 16) | (+m[3] << 8) | +m[4]) >>> 0, hb = 32 - p, size = 2 ** hb, mask = (0xffffffff << hb) >>> 0, net = (ip & mask) >>> 0, bc = net + size - 1;
    const oct = Math.ceil(p / 8) - 1, inOct = p % 8 ? 2 ** (8 - p % 8) : 1, mv = (mask >>> (24 - 8 * oct)) & 255, iv = (ip >>> (24 - 8 * oct)) & 255, start = iv - iv % inOct, ord = ['প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ'][oct], ordE = ['first', 'second', 'third', 'fourth'][oct];
    const starts = []; for (let i = 0; i < 256 && starts.length < 256; i += inOct) starts.push(i); const at = starts.indexOf(start), part = starts.length > 8 ? starts.slice(Math.max(0, at - 2), at + 4) : starts;
    const last = [['Subnet mask', dot(mask)], ['Total addresses', size], ['Network ID', dot(net)], ['First host', dot(net + 1)], ['Last host', dot(bc - 1)], ['Broadcast', dot(bc)], ['Next network', bc + 1 > 0xffffffff ? '–' : dot(bc + 1)], ['Hosts', size - 2], ['IP range', `${dot(net)} – ${dot(bc)}`]];
    return { answer: Object.fromEntries(last), steps: [
      step(`/${p} মানে কী`, `What /${p} means`, `প্রথম ${p} বিট network, বাকি 32 − ${p} = **${hb} বিট host**। তাই মোট ঠিকানা 2^${hb} = **${size}**।`, `The first ${p} bits are the network; the other 32 − ${p} = **${hb} bits are the host**. So there are 2^${hb} = **${size}** addresses.`, { table: tab('বিটে দেখো', 'In bits', ['', 'binary', 'decimal'], [['IP', bin(ip), dot(ip)], ['Mask', bin(mask), dot(mask)]]) }),
      step(`Block size ${inOct}`, `Block size ${inOct}`, `খেলাটা ${ord} ঘরে, যেখানে mask ${mv}। Block size = 256 − ${mv} = **${256 - mv}**। ${256 - mv}-এর নামতা লেখো।`, `The interesting part is the ${ordE} octet, where the mask is ${mv}. Block size = 256 − ${mv} = **${256 - mv}**. Write out its multiples.`, { table: tab(`${ord} ঘরের ভাগগুলো`, `Blocks in the ${ordE} octet`, ['from', 'to'], part.map(v => [v, v + inOct - 1]), [part.indexOf(start)]) }),
      step(`${iv} কোন ভাগে পড়ে?`, `Which block holds ${iv}?`, `${iv} আছে **${start} থেকে ${start + inOct - 1}**-এর ভেতরে। ভাগের শুরু network, শেষ broadcast। বিটে করলে: IP AND mask।`, `${iv} lies in **${start} to ${start + inOct - 1}**. The block starts with the network address and ends with the broadcast. In bits this is IP AND mask.`, { table: tab('IP AND mask', 'IP AND mask', ['', 'binary', 'decimal'], [['IP', bin(ip), dot(ip)], ['Mask', bin(mask), dot(mask)], ['Network', bin(net), dot(net)]], [2]) }),
      step('সব উত্তর', 'All the answers', 'প্রথম host = network + 1, শেষ host = broadcast − 1, host সংখ্যা = মোট − 2।', 'First host = network + 1, last host = broadcast − 1, number of hosts = total − 2.', { table: tab('উত্তর', 'Answer', ['item', 'value'], last) })
    ] };
  }

  // ═══════════ CPU scheduling ═══════════
  function sched(kind) {
    return text => {
      let q = 2; const body = text.replace(/[,;\s]*q\s*=\s*(\d+)\s*$/i, (_, x) => { q = +x; return ''; });
      const P = body.split(/[,;\n]+/).map(x => x.trim()).filter(Boolean).map((x, i) => { const m = x.match(/^(\d{1,3})\s+(\d{1,3})$/); if (!m || !+m[2]) bad(`"${x}" বোঝা গেল না। এভাবে লেখো: arrival burst, যেমন 0 7`, `Could not read "${x}". Write arrival and burst, e.g. 0 7`); return { name: 'P' + (i + 1), a: +m[1], b: +m[2], left: +m[2], i }; });
      if (!P.length || P.length > 8) bad('১ থেকে ৮টা process দাও।', 'Enter 1 to 8 processes.'); if (q < 1) bad('q কমপক্ষে ১।', 'q must be at least 1.');
      if (P.reduce((s, p) => s + p.b, 0) > 80) bad('মোট burst ৮০-র মধ্যে রাখো।', 'Keep the total burst within 80.');
      const bars = [], st = []; let t = 0; const queue = []; const came = new Set();
      const add = (p, from, to) => { const l = bars[bars.length - 1]; if (l && l.p === p && l.to === from && kind !== 'rr') l.to = to; else bars.push({ p, from, to }); };
      const enter = () => P.filter(p => p.a <= t && !came.has(p)).sort((x, y) => x.a - y.a || x.i - y.i).forEach(p => { came.add(p); queue.push(p); });
      for (let guard = 0; P.some(p => p.left) && guard < 500; guard++) {
        if (kind === 'rr') {
          enter(); if (!queue.length) { const nx = Math.min(...P.filter(p => p.left).map(p => p.a)); add(null, t, nx); t = nx; continue; }
          const p = queue.shift(), run = Math.min(q, p.left); add(p, t, t + run); t += run; p.left -= run; enter(); if (p.left) queue.push(p); else p.end = t; continue;
        }
        const ready = P.filter(p => p.left && p.a <= t);
        if (!ready.length) { const nx = Math.min(...P.filter(p => p.left).map(p => p.a)); add(null, t, nx); t = nx; continue; }
        ready.sort((x, y) => (kind === 'fcfs' ? x.a - y.a : kind === 'sjf' ? x.b - y.b : x.left - y.left) || x.a - y.a || x.i - y.i);
        const p = ready[0], run = kind === 'srtf' ? 1 : p.left; add(p, t, t + run); t += run; p.left -= run; if (!p.left) p.end = t;
      }
      const gantt = k => `<div class="gantt" role="img" aria-label="Gantt chart">${bars.slice(0, k).map(b => `<div class="${b.p ? 'g' + b.p.i % 8 : 'idle'}" style="flex:${b.to - b.from} 0 auto"><b>${b.p ? b.p.name : '–'}</b><i>${b.from}</i><u>${b.to}</u></div>`).join('')}${k < bars.length ? `<div class="rest" style="flex:${t - (k ? bars[k - 1].to : 0)} 0 auto"><b></b></div>` : ''}</div>`;
      const inp = tab('Process', 'Processes', ['process', 'arrival', 'burst'], P.map(p => [p.name, p.a, p.b]));
      const rule = { fcfs: ['যে আগে আসে সে আগে পায়', 'First come, first served'], sjf: ['অপেক্ষায় থাকাদের মধ্যে যার কাজ সবচেয়ে ছোট, সে আগে। শুরু করলে শেষ করেই ছাড়ে', 'Of those waiting, the shortest job goes first and runs to the end'], srtf: ['প্রতি মুহূর্তে যার বাকি কাজ সবচেয়ে কম, CPU তার। মাঝপথেও কেড়ে নেওয়া যায়', 'At every moment the CPU goes to the job with the least time left; it can be taken away'], rr: [`সবাই পালা করে সর্বোচ্চ ${q} একক পায়, তারপর লাইনের শেষে। ঠিক একই সময়ে নতুন কেউ এলে সে আগে দাঁড়ায়`, `Everyone gets at most ${q} units in turn, then goes to the back. A process arriving at that same moment joins first`] }[kind];
      st.push(step('কে কখন আসে', 'Who arrives when', `নিয়ম: ${rule[0]}।`, `The rule: ${rule[1]}.`, { html: gantt(0), table: inp }));
      bars.forEach((b, k) => {
        const wait = P.filter(p => p !== b.p && p.a <= b.from && p.end > b.from).map(p => p.name);
        st.push(b.p ? step(`${b.from}–${b.to}: ${b.p.name}`, `${b.from}–${b.to}: ${b.p.name}`, `সময় ${b.from}-এ ${wait.length ? `অপেক্ষায় আরও ছিল ${wait.join(', ')}।` : 'আর কেউ অপেক্ষায় ছিল না।'}${b.p.end === b.to ? ` ${b.p.name}-এর কাজ শেষ।` : ''}`, `At time ${b.from}, ${wait.length ? `${wait.join(', ')} ${wait.length > 1 ? 'were' : 'was'} also waiting.` : 'nobody else was waiting.'}${b.p.end === b.to ? ` ${b.p.name} is finished.` : ''}`, { html: gantt(k + 1), table: { ...inp, on: [b.p.i] } })
          : step(`${b.from}–${b.to}: CPU খালি`, `${b.from}–${b.to}: CPU idle`, 'কেউ এখনো আসেনি।', 'No process has arrived yet.', { html: gantt(k + 1), table: inp }));
      });
      const r2 = x => Math.round(x * 100) / 100, avg = f => r2(P.reduce((s, p) => s + f(p), 0) / P.length), ta = p => p.end - p.a, wt = p => ta(p) - p.b;
      st.push(step(`গড় waiting ${avg(wt)}`, `Average waiting ${avg(wt)}`, `Turnaround = শেষ − আসা। Waiting = turnaround − burst। গড় turnaround **${avg(ta)}**, গড় waiting **${avg(wt)}**।`, `Turnaround = completion − arrival. Waiting = turnaround − burst. Average turnaround **${avg(ta)}**, average waiting **${avg(wt)}**.`, { html: gantt(bars.length), table: tab('উত্তর', 'Answer', ['process', 'completion', 'turnaround', 'waiting'], P.map(p => [p.name, p.end, ta(p), wt(p)])) }));
      return { steps: st, answer: avg(wt), bars: bars.map(b => `${b.p ? b.p.name : '-'}:${b.from}-${b.to}`).join(' ') };
    };
  }

  // ═══════════ Page replacement ═══════════
  function pages(kind) {
    return text => {
      let f = 3; const body = text.replace(/[,;\s]*f\s*=\s*(\d+)\s*$/i, (_, x) => { f = +x; return ''; });
      const R = nums(body, 24).map(Number); if (f < 1 || f > 6) bad('frame ১ থেকে ৬-এর মধ্যে দাও।', 'Use 1 to 6 frames.');
      const fr = Array(f).fill(null), load = Array(f).fill(-1), use = Array(f).fill(-1), hist = [], st = []; let miss = 0;
      const table = () => { const rows = Array.from({ length: f }, (_, i) => ['F' + (i + 1), ...hist.map(h => (h.fr[i] === null ? '' : h.fr[i]))]); rows.push(['', ...hist.map(h => (h.miss ? '✗' : '✓'))]); return tab('Frame (✗ = fault)', 'Frames (✗ = fault)', ['', ...hist.map(h => String(h.r))], rows); };
      R.forEach((r, t) => {
        const at = fr.indexOf(r); let bn, en;
        if (at >= 0) { use[at] = t; bn = 'আগে থেকেই memory-তে আছে, কিছু করতে হলো না।'; en = 'It is already in memory; nothing to do.'; }
        else {
          miss++; let i = fr.indexOf(null);
          if (i >= 0) { bn = 'খালি frame ছিল, সেখানে বসল।'; en = 'A free frame was available.'; }
          else {
            const next = v => { const k = R.indexOf(v, t + 1); return k < 0 ? Infinity : k; };
            i = 0; for (let j = 1; j < f; j++) if (kind === 'fifo' ? load[j] < load[i] : kind === 'lru' ? use[j] < use[i] : next(fr[j]) > next(fr[i])) i = j;
            [bn, en] = { fifo: [`${fr[i]} সবচেয়ে আগে এসেছিল, তাই সে গেল।`, `${fr[i]} was loaded first, so it leaves.`], lru: [`${fr[i]} সবচেয়ে বেশিক্ষণ ধরে ব্যবহার হয়নি, তাই সে গেল।`, `${fr[i]} has not been used for the longest time, so it leaves.`], opt: [`${fr[i]} ${next(fr[i]) === Infinity ? 'আর কখনো লাগবে না' : 'সবচেয়ে দেরিতে আবার লাগবে'}, তাই সে গেল।`, `${fr[i]} ${next(fr[i]) === Infinity ? 'is never needed again' : 'is needed again furthest in the future'}, so it leaves.`] }[kind];
          }
          fr[i] = r; load[i] = t; use[i] = t;
        }
        hist.push({ r, fr: [...fr], miss: at < 0 });
        st.push(step(`${r}: ${at < 0 ? 'fault' : 'hit'}`, `${r}: ${at < 0 ? 'fault' : 'hit'}`, bn, en, { table: table() }));
      });
      st.push(step(`মোট page fault ${miss}`, `${miss} page faults in total`, `${R.length} বারের মধ্যে ${miss} বার fault, মানে ${Math.round(miss * 100 / R.length)}%। একই তালিকা অন্য নিয়মে চালিয়ে তুলনা করো।`, `${miss} of ${R.length} references were faults: ${Math.round(miss * 100 / R.length)}%. Run the same string with another rule and compare.`, { table: table() }));
      return { steps: st, answer: miss };
    };
  }

  // ═══════════ পেজ ═══════════
  const J0 = '0 7, 2 4, 4 1, 5 4', R0 = '7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1 f=3';
  const HELP = { graph: ['দাগগুলো লেখো: দুই শীর্ষ আর দাম, কমা দিয়ে আলাদা।', 'Enter the edges: two vertices and a weight, separated by commas.'], keys: ['সংখ্যাগুলো যে ক্রমে ঢোকাবে সেই ক্রমে লেখো।', 'Enter the numbers in the order in which they are inserted.'], bst: ['সংখ্যাগুলো ক্রমে লেখো। মুছতে চাইলে আগে − দাও, যেমন -50।', 'Enter the numbers in order. Put a minus sign before a key to delete it, e.g. -50.'], net: ['IP আর prefix লেখো।', 'Enter an IP address with its prefix.'], jobs: ['প্রতি process-এর arrival আর burst, কমা দিয়ে আলাদা।', 'Enter the arrival and burst of each process, separated by commas.'], rr: ['arrival আর burst, শেষে time quantum, যেমন q=2।', 'Enter arrival and burst pairs, then the time quantum, e.g. q=2.'], refs: ['Page নম্বরগুলো লেখো, শেষে frame সংখ্যা, যেমন f=3।', 'Enter the page numbers, then the number of frames, e.g. f=3.'] };
  const TOOLS = {
    bfs: ['BFS', bfs, G0, 'graph', 1], dfs: ['DFS', dfs, G0, 'graph', 1], kruskal: ['Kruskal', kruskal, G0, 'graph'], prim: ['Prim', prim, G0, 'graph', 1], dijkstra: ['Dijkstra', dijkstra, G0, 'graph', 1],
    bst: ['BST', bst, '50 30 70 20 40 60 80 -50', 'bst'], avl: ['AVL', avl, '10 20 30 40 50 25', 'keys'], heap: ['Max-heap', heap, '4 10 3 5 1', 'keys'], minheap: ['Min-heap', minheap, '9 4 7 1 6', 'keys'],
    subnet: ['Subnetting', subnet, '192.168.1.11/26', 'net'],
    fcfs: ['FCFS', sched('fcfs'), J0, 'jobs'], sjf: ['SJF', sched('sjf'), J0, 'jobs'], srtf: ['SRTF', sched('srtf'), J0, 'jobs'], rr: ['Round Robin', sched('rr'), J0 + ', q=2', 'rr'],
    fifo: ['FIFO', pages('fifo'), R0, 'refs'], lru: ['LRU', pages('lru'), R0, 'refs'], opt: ['Optimal', pages('opt'), R0, 'refs']
  };
  const GROUPS = [['গ্রাফ', 'Graphs', 'bfs dfs kruskal prim dijkstra'], ['গাছ ও heap', 'Trees and heaps', 'bst avl heap minheap'], ['নেটওয়ার্ক', 'Networking', 'subnet'], ['CPU scheduling', 'CPU scheduling', 'fcfs sjf srtf rr'], ['Page replacement', 'Page replacement', 'fifo lru opt']];
  SB.lab = { run: (tool, input, start) => TOOLS[tool][1](input || TOOLS[tool][2], start), TOOLS, kit: { bad, step, tab, nums, parseGraph, draw, startOf, HELP, GROUPS } }; // kit: lab-2.js-এর জন্য
  SB.pages = SB.pages || {};
  SB.pages.lab = (tool, raw) => {
    if (!TOOLS[tool]) tool = 'kruskal';
    const [name, , def, help, hasStart] = TOOLS[tool]; let text = def;
    if (raw) { try { text = decodeURIComponent(raw); } catch (e) { /* ভাঙা লিংক: উদাহরণটাই থাক */ } }
    SB.context = { where: 'algorithm lab', title: name };
    // একই ধরনের টুলে গেলে নিজের দেওয়া ডেটা সাথে যায়
    const link = id => { const same = TOOLS[id][3] === help && $('#labIn'); return `#/lab/${id}` + (same && $('#labIn').value.trim() !== def ? '/' + encodeURIComponent($('#labIn').value.trim()) : ''); };
    $('#app').innerHTML = `<div class="page lab-page"><h1>🧪 ${T('অ্যালগরিদম ল্যাব', 'Algorithm Lab')}</h1>
      <p class="lead">${T('নিজের অঙ্কটা বসাও, ধাপে ধাপে সমাধান দেখো। খাতায় করার পর মিলিয়ে নেওয়ার জন্য দারুণ।', 'Enter your own problem and watch it solved step by step. Good for checking your work after doing it on paper.')}</p>
      <div class="lab-tools">${GROUPS.map(([bn, en, ids]) => `<div><span>${T(bn, en)}</span>${ids.split(' ').map(id => `<a class="chip ${id === tool ? 'on' : ''}" ${id === tool ? 'aria-current="page"' : ''} data-lab="${id}" href="#/lab/${id}">${TOOLS[id][0]}</a>`).join('')}</div>`).join('')}</div>
      <form id="labForm"><label for="labIn">${T(...HELP[help])}</label><textarea id="labIn" rows="${{ graph: 2, digraph: 2, refs: 2, bank: 3 }[help] || 1}" spellcheck="false" autocapitalize="off">${esc(text)}</textarea>
        <div class="toolbar">${hasStart ? `<label>${T('শুরু', 'Start')} <select id="labStart"></select></label>` : ''}<button class="btn primary">${T('চালাও', 'Run')}</button><button class="btn" type="button" id="labDef">${T('উদাহরণে ফেরো', 'Reset to the example')}</button></div></form>
      <p class="lab-err" role="alert" hidden></p><div id="labHost"></div></div>`;
    const err = $('.lab-err'), sel = $('#labStart');
    const run = () => {
      const v = $('#labIn').value; err.hidden = true;
      try {
        if (sel) { const g = parseGraph(v, help === 'digraph'), was = sel.value; sel.innerHTML = g.vs.map(x => `<option ${x === was ? 'selected' : ''}>${esc(x)}</option>`).join(''); }
        const r = SB.lab.run(tool, v, sel && sel.value);
        SB.renderStory($('#labHost'), { steps: r.steps, db: null }, { title: name, link: false });
        history.replaceState(null, '', v.trim() === def ? `#/lab/${tool}` : `#/lab/${tool}/${encodeURIComponent(v.trim())}`);
      } catch (e) { if (!e.lab) throw e; $('#labHost').innerHTML = ''; $('#labHost').className = ''; err.textContent = T(e.lab.bn, e.lab.en); err.hidden = false; }
    };
    $('#labForm').onsubmit = e => { e.preventDefault(); run(); };
    $('#labIn').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); run(); } };
    if (sel) sel.onchange = run;
    $('#labDef').onclick = () => { $('#labIn').value = def; run(); };
    $$('[data-lab]').forEach(a => { a.onclick = () => { a.href = link(a.dataset.lab); }; });
    run();
  };
})();
