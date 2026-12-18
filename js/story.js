/* 🎬 চোখে দেখো — ছোট ডেটার ওপর ধাপে ধাপে অ্যানিমেশন (সব ফলাফল আসল SQLite থেকে), 🧠 মনে রাখার কার্ড, 🃏 ফ্ল্যাশকার্ড */
(function () {
  'use strict';
  const { $, $$, esc, store, n, pick } = SB;
  const EN = () => I18N.lang === 'en';
  const T = (bn, en) => (EN() ? en : bn);
  const N = v => (EN() ? String(v) : n(v));
  const rich = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lessonOf = id => LESSONS.find(l => l.id === id);
  const titleOf = id => { const l = lessonOf(id); return l ? SB.L(l).title : id; };

  // ═══════════ গল্পের প্রতিটি ধাপের ছবি (snapshot) আগে থেকে হিসাব ═══════════
  function parseSrc(s) {
    if (typeof s !== 'string') return { id: s.id, title: s.title, sql: s.sql, head: s.head };
    const [t, cols] = s.split(':');
    return { id: t, title: t, sql: `SELECT id AS k_, ${cols} FROM ${t}` };
  }
  function build(id) {
    const db = new SB.SQL.Database(); const out = [];
    const last = sql => { const r = db.exec(sql); return r[r.length - 1] || null; };
    const ids = sql => { const r = last(sql); return new Set(r ? r.values.map(v => String(v[0])) : []); };
    try {
      db.exec(window.STORY_SEED);
      for (const st of window.STORIES[id]) {
        const snap = { st, error: null, result: null };
        if (st.run) { try { db.exec(st.run); } catch (e) { snap.error = e.message; } }
        if (st.after) { try { db.exec(st.after); } catch (e) { snap.error = e.message; } }
        snap.src = (st.src || []).map(parseSrc).map(s => {
          const r = last(s.sql);
          return { id: s.id, title: s.title, cols: r ? r.columns.slice(1).map(c => c.replace(/_$/, '')) : (s.head || []), rows: r ? r.values.map(v => ({ k: String(v[0]), v: v.slice(1) })) : [] };
        });
        // রো না থাকলে কলামের নাম আগের ধাপ থেকে
        const prev = out[out.length - 1];
        snap.src.forEach(s => { if (!s.cols.length && prev) { const p = prev.src.find(x => x.id === s.id); if (p) s.cols = p.cols; } });
        const keep = typeof st.keep === 'string' ? { [(snap.src[0] || {}).id]: st.keep } : (st.keep || null);
        snap.keep = keep ? Object.fromEntries(Object.entries(keep).map(([k, q]) => [k, ids(q)])) : null;
        if (st.groupBy) { const r = last(st.groupBy), names = []; snap.group = new Map(); r.values.forEach(([k, g]) => { if (!names.includes(g)) names.push(g); snap.group.set(String(k), names.indexOf(g) % 4); }); }
        if (st.scan) snap.scan = ids(st.scan);
        if (st.link) { const r = last(st.link.sql); snap.link = { a: st.link.a, b: st.link.b, pairs: r ? r.values.map(v => v.map(String)) : [] }; }
        if (st.sql) { const r = last(st.sql); snap.result = r ? { cols: r.columns, rows: r.values } : { cols: [], rows: [] };
          if (st.plan && r) snap.result = { cols: [T('পরিকল্পনা', 'plan')], rows: r.values.map(v => [v[v.length - 1]]) }; }
        snap.code = st.code || [st.run, st.sql, st.after].filter(Boolean).join('\n\n');
        out.push(snap);
      }
    } finally { db.close(); }
    return out;
  }

  // ═══════════ আঁকা ═══════════
  const cell = v => (v === null ? '<i class="nul">NULL</i>' : esc(v));
  function srcHTML(s, snap, prev, plain) {
    const before = prev && prev.src.find(x => x.id === s.id);
    const diff = snap.st.run && before && !plain;
    const keep = !plain && snap.keep && snap.keep[s.id];
    const colOn = snap.st.cols;
    let rows = s.rows.map(r => {
      const cls = []; let old = null;
      if (diff) { old = before.rows.find(x => x.k === r.k); if (!old) cls.push('new'); }
      if (keep) cls.push(keep.has(r.k) ? 'on' : 'off');
      if (!plain && snap.group && snap.group.has(r.k) && snap.src[0].id === s.id) cls.push('g' + snap.group.get(r.k));
      const order = snap.scan && snap.scan.has(r.k) ? s.rows.indexOf(r) : -1;
      if (order >= 0) cls.push('scan');
      return `<tr data-k="${esc(s.id + ':' + r.k)}" class="${cls.join(' ')}" ${order >= 0 ? `style="--d:${order * .35}s"` : ''}>${r.v.map((v, i) => {
        const j = old ? before.cols.indexOf(s.cols[i]) : -1;
        const chg = old && (j < 0 ? !before.cols.length || s.cols.length !== before.cols.length : old.v[j] !== v);
        return `<td class="${chg ? 'chg' : ''} ${colOn && colOn.includes(s.cols[i]) ? 'col' : ''}">${cell(v)}</td>`; }).join('')}</tr>`;
    });
    if (diff) before.rows.forEach((r, i) => { if (!s.rows.some(x => x.k === r.k)) rows.splice(Math.min(i, rows.length), 0, `<tr class="gone">${r.v.map(v => `<td>${cell(v)}</td>`).join('')}</tr>`); });
    if (!rows.length) rows = [`<tr class="none"><td colspan="${Math.max(1, s.cols.length)}">${T('খালি, কোনো রো নেই', 'empty, no rows')}</td></tr>`];
    return `<div class="st-card" data-src="${esc(s.id)}"><div class="st-name">${esc(s.title)}</div><table><thead><tr>${s.cols.map(c => `<th class="${colOn && colOn.includes(c) ? 'col' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  }
  function resultHTML(snap) {
    if (snap.error) return `<div class="st-card res err"><div class="st-name">✕ ${T('ডেটাবেস আটকে দিল', 'The database said no')}</div><p class="st-err">${esc(snap.error)}</p></div>`;
    if (!snap.result) return '';
    const seen = {}; const r = snap.result;
    return `<div class="st-card res ${snap.st.warn ? 'warn' : ''}"><div class="st-name">${snap.st.plan ? T('ডেটাবেসের পরিকল্পনা', "The database's plan") : T('ফলাফল', 'Result')}${snap.st.plan ? '' : `<span>${N(r.rows.length)} ${T('রো', r.rows.length === 1 ? 'row' : 'rows')}</span>`}</div>
      ${r.rows.length ? `<table><thead><tr>${r.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.rows.map((v, i) => { const j = JSON.stringify(v); seen[j] = (seen[j] || 0) + 1; return `<tr data-k="${esc('r:' + j + seen[j])}" style="--i:${i}">${v.map(x => `<td>${cell(typeof x === 'number' && !Number.isInteger(x) ? Math.round(x * 100) / 100 : x)}</td>`).join('')}</tr>`; }).join('')}</tbody></table>` : `<p class="st-empty">${T('একটাও রো আসেনি', 'No rows came back')}</p>`}</div>`;
  }
  function codeHTML(snap, prev) {
    if (!snap.code) return '';
    const old = new Set(prev ? prev.code.split('\n').map(x => x.trim()) : []);
    return `<pre class="st-code" aria-label="SQL">${snap.code.split('\n').map(l => `<span class="ln ${prev && prev.code && l.trim() && !old.has(l.trim()) ? 'hot' : ''}">${esc(l) || ' '}</span>`).join('')}</pre>`;
  }
  function guessOptions(snap) {
    const truth = snap.result.rows.length, src = snap.src[0] ? snap.src[0].rows.length : truth + 2;
    const o = [truth]; [src, truth + 1, truth - 1, truth + 2, truth + 3].forEach(v => { if (v >= 0 && !o.includes(v) && o.length < 3) o.push(v); });
    return o.sort((a, b) => a - b);
  }

  // ═══════════ প্লেয়ার ═══════════
  SB.renderStory = function (host, id, opt = {}) {
    if (!host || !window.STORIES[id] || !SB.SQL) return null;
    let snaps; try { snaps = build(id); } catch (e) { host.innerHTML = ''; return null; }
    let i = Math.min(Math.max(0, opt.step || 0), snaps.length - 1), timer = null; const answered = {};
    host.classList.add('story');
    host.innerHTML = `<div class="st-head"><h2>🎬 ${opt.title ? esc(opt.title) : T('চোখে দেখো', 'See it happen')}</h2>${opt.link === false ? '' : `<a href="#/see/${id}">${T('বড় করে দেখো', 'Open full size')}</a>`}</div>
      <div class="st-stage"><svg class="st-links" aria-hidden="true"></svg><div class="st-srcs"></div><div class="st-res"></div></div>
      <div class="st-say" aria-live="polite"></div><div class="st-codebox"></div>
      <div class="st-ctrl"><button class="btn sm" data-st="prev">${T('← আগে', '← Back')}</button><div class="st-dots">${snaps.map((s, k) => `<button data-st-go="${k}" aria-label="${T('ধাপ', 'Step')} ${N(k + 1)}: ${esc(pick(s.st.t))}"></button>`).join('')}</div><button class="btn sm" data-st="play"></button><button class="btn sm primary" data-st="next"></button></div>`;
    const stage = $('.st-stage', host);
    const asking = () => snaps[i].st.guess && snaps[i].result && !(i in answered) && !timer;

    function links() {
      const svg = $('.st-links', host), s = snaps[i]; svg.innerHTML = '';
      if (!s.link) return;
      const box = stage.getBoundingClientRect(); if (!box.width) return;
      svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
      const at = (src, k) => $$(`[data-src="${src}"] tr[data-k]`, stage).find(r => r.dataset.k === src + ':' + k);
      svg.innerHTML = s.link.pairs.map(([a, b], k) => {
        const A = at(s.link.a, a), B = at(s.link.b, b); if (!A || !B) return '';
        const p = A.getBoundingClientRect(), q = B.getBoundingClientRect();
        const x1 = p.right - box.left, y1 = p.top + p.height / 2 - box.top, x2 = q.left - box.left, y2 = q.top + q.height / 2 - box.top, m = (x1 + x2) / 2;
        return `<path pathLength="1" style="--i:${k}" d="M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}"/>`;
      }).join('');
    }
    function draw(animate) {
      const s = snaps[i], prev = snaps[i - 1], ask = asking();
      const old = new Map(); if (animate && !calm()) $$('tr[data-k]', stage).forEach(r => { const b = r.getBoundingClientRect(); old.set(r.dataset.k, b.top); });
      const base = stage.getBoundingClientRect().top;
      $('.st-srcs', host).innerHTML = s.src.map(x => srcHTML(x, s, prev, ask)).join('');
      $('.st-srcs', host).classList.toggle('linked', !!s.link);
      $('.st-res', host).innerHTML = ask ? `<div class="st-card res wait"><div class="st-name">${T('ফলাফল', 'Result')}</div><p>?</p></div>` : resultHTML(s);
      // FLIP: যে রো আগেও ছিল সেটা পুরোনো জায়গা থেকে নতুন জায়গায় সরে আসে, নতুন রো ভেসে ওঠে
      if (animate && !calm()) {
        const shift = stage.getBoundingClientRect().top - base;
        $$('tr[data-k]', stage).forEach(r => {
          const was = old.get(r.dataset.k), now = r.getBoundingClientRect().top - shift;
          if (was === undefined) { if (r.closest('.res')) r.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 90 * (+r.style.getPropertyValue('--i') || 0), fill: 'backwards', easing: 'ease-out' }); }
          else if (Math.abs(was - now) > 1 && r.closest('.res')) r.animate([{ transform: `translateY(${was - now}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
        });
      }
      const g = answered[i];
      $('.st-say', host).innerHTML = ask
        ? `<h3>🤔 ${T('আগে বলো: কয়টা রো আসবে?', 'Guess first: how many rows?')}</h3><p>${T('নিচের কুয়েরিটা পড়ে মনে মনে চালাও। ভুল হলেও সমস্যা নেই, আগে ভাবলে বেশি মনে থাকে।', 'Read the query below and run it in your head. A wrong guess is fine: guessing first helps you remember.')}</p>
           <div class="st-opts">${guessOptions(s).map(v => `<button class="btn" data-st-guess="${v}">${N(v)}</button>`).join('')}<button class="linklike" data-st-guess="-1">${T('সরাসরি দেখাও', 'Just show me')}</button></div>`
        : `<h3>${rich(pick(s.st.t))}</h3>${g !== undefined && g >= 0 ? `<p class="st-fb ${g === s.result.rows.length ? 'ok' : 'no'}">${g === s.result.rows.length ? T('✓ ঠিক ধরেছ!', '✓ You got it!') : T(`তুমি বলেছিলে ${N(g)}, এসেছে ${N(s.result.rows.length)}। কেন, দেখো:`, `You said ${g}; it is ${s.result.rows.length}. Here is why:`)}</p>` : ''}<p>${rich(pick(s.st.s))}</p>`;
      $('.st-codebox', host).innerHTML = codeHTML(s, prev);
      if (window.CodeMirror && CodeMirror.runMode) $$('.st-code .ln', host).forEach(l => { const x = l.textContent; if (x.trim()) { l.textContent = ''; CodeMirror.runMode(x, 'text/x-sqlite', l); } });
      $$('[data-st-go]', host).forEach((d, k) => { d.className = k === i ? 'cur' : k < i ? 'done' : ''; d.toggleAttribute('aria-current', k === i); });
      const last = i === snaps.length - 1;
      $('[data-st="prev"]', host).disabled = i === 0;
      $('[data-st="next"]', host).textContent = last ? T('↺ আবার', '↺ Again') : T('পরের ধাপ →', 'Next →');
      $('[data-st="next"]', host).disabled = ask;
      $('[data-st="play"]', host).textContent = timer ? T('⏸ থামাও', '⏸ Pause') : T('▶ নিজে চলুক', '▶ Play all');
      links();
      if (opt.onStep) opt.onStep(i, snaps.length);
    }
    const stop = () => { clearInterval(timer); timer = null; };
    const to = k => { i = k; draw(true); };
    host.onclick = e => {
      const b = e.target.closest('button'); if (!b || !host.contains(b)) return; e.stopPropagation();
      if (b.dataset.stGo !== undefined) { stop(); return to(+b.dataset.stGo); }
      if (b.dataset.stGuess !== undefined) { answered[i] = +b.dataset.stGuess; if (answered[i] === snaps[i].result.rows.length) SB.recordActivity(); draw(true); $('[data-st="next"]', host).focus({ preventScroll: true }); return; }
      const a = b.dataset.st;
      if (a === 'prev') { stop(); to(Math.max(0, i - 1)); }
      if (a === 'next') { stop(); to(i === snaps.length - 1 ? 0 : i + 1); }
      if (a === 'play') {
        if (timer) { stop(); return draw(false); }
        timer = setInterval(() => { if (!host.isConnected) return stop(); if (i >= snaps.length - 1) { stop(); return draw(false); } to(i + 1); }, 5200);
        to(i === snaps.length - 1 ? 0 : i);
      }
    };
    host.onkeydown = e => { if (e.key === 'ArrowRight' && i < snaps.length - 1 && !asking()) { stop(); to(i + 1); e.preventDefault(); } if (e.key === 'ArrowLeft' && i > 0) { stop(); to(i - 1); e.preventDefault(); } };
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (!host.isConnected) return ro.disconnect(); links(); }); ro.observe(stage); }
    draw(false);
    return { steps: snaps.length, snaps };
  };
  SB.buildStory = build;

  // ═══════════ 🧠 মনে রাখার কার্ড ═══════════
  SB.memoHTML = function (id) {
    const m = window.MEMO[id]; if (!m) return '';
    const row = (cls, label, html) => `<div class="mm-row ${cls}"><dt>${label}</dt><dd>${html}</dd></div>`;
    return `<section class="memo" id="memo"><h2>🧠 ${T('এক নজরে মনে রাখো', 'Remember this')}</h2><dl>
      ${row('def', T('এক লাইনে', 'In one line'), rich(pick(m.def)))}
      ${row('trick', T('মনে রাখার কৌশল', 'Memory hook'), rich(pick(m.trick)))}
      ${row('trap', T('এখানে সাবধান', 'Watch out'), rich(pick(m.trap)))}
      ${row('say', T('ভাইভায় এভাবে বলো', 'Say it in an interview'), `<span lang="en">${esc(m.say)}</span>`)}</dl>
      <a class="small" href="#/cards/${id}">🃏 ${T('ফ্ল্যাশকার্ডে নিজেকে যাচাই করো', 'Test yourself with the flashcard')}</a></section>`;
  };

  // ═══════════ পেজ: সব গল্প ═══════════
  const storyIds = () => LESSONS.map(l => l.id).filter(id => window.STORIES[id]);
  SB.pages = SB.pages || {};
  SB.pages.see = id => {
    const ids = storyIds();
    if (!id || !window.STORIES[id]) {
      SB.context = { where: 'visual stories' };
      $('#app').innerHTML = `<div class="page"><h1>🎬 ${T('চোখে দেখো', 'See SQL happen')}</h1>
        <p class="lead">${T(`${N(ids.length)}টি ছোট গল্প। প্রতিটিতে একই পাঁচজন ছাত্র, ৩–৪টি ধাপ। ডেটা চোখের সামনে বদলায়, তাই পড়ার আগেই ধারণাটা ধরা যায়।`, `${ids.length} short stories with the same five students and 3–4 steps each. Watch the data change and the idea clicks before you read.`)}</p>
        ${SECTIONS.map(sec => { const ls = LESSONS.filter(l => l.section === sec.id && window.STORIES[l.id]); return ls.length ? `<h2>${SB.sectionTitle(sec)}</h2><div class="ps-hub">${ls.map(l => `<a class="ps-hub-card" href="#/see/${l.id}"><b>${esc(SB.L(l).title)}</b><span class="muted small">${N(window.STORIES[l.id].length)} ${T('ধাপ', 'steps')} · ${esc(pick(window.STORIES[l.id][window.STORIES[l.id].length - 1].t))}</span></a>`).join('')}</div>` : ''; }).join('')}</div>`;
      return;
    }
    SB.context = { where: 'visual story', title: titleOf(id) };
    const k = ids.indexOf(id), prev = ids[k - 1], next = ids[k + 1];
    $('#app').innerHTML = `<div class="page see-page"><p class="muted small"><a href="#/see">🎬 ${T('চোখে দেখো', 'See SQL happen')}</a> / ${N(k + 1)}</p><h1>${esc(titleOf(id))}</h1><div id="seeHost"></div>${SB.memoHTML(id)}
      <div class="toolbar"><a class="btn primary" href="#/learn/${id}">${T('পুরো লেসন পড়ো', 'Read the full lesson')}</a><a class="btn" href="#/learn/${id}/practice">${T('এবার নিজে লেখো', 'Now write it yourself')}</a></div>
      <div class="lesson-nav">${prev ? `<a href="#/see/${prev}"><small>←</small>${esc(titleOf(prev))}</a>` : '<span></span>'}${next ? `<a class="next" href="#/see/${next}"><small>→</small>${esc(titleOf(next))}</a>` : ''}</div></div>`;
    SB.renderStory($('#seeHost'), id, { link: false });
  };

  // ═══════════ 🃏 ফ্ল্যাশকার্ড ═══════════
  const st = store.get('sqlbn-cards', {});
  const save = () => { store.set('sqlbn-cards', st); SB.save('cards'); };
  const cardIds = () => LESSONS.map(l => l.id).filter(id => window.MEMO[id]);
  const backHTML = m => `<p class="fc-def">${rich(pick(m.def))}</p><p class="fc-trick">🧠 ${rich(pick(m.trick))}</p><p class="fc-say" lang="en">“${esc(m.say)}”</p>`;
  SB.extraResolvers = SB.extraResolvers || {};
  SB.extraResolvers.fc = (key, id) => { const m = window.MEMO[id]; if (!m) return null; const back = l => { const p = o => o[l]; return `<p>${rich(p(m.def))}</p><p>🧠 ${rich(p(m.trick))}</p><p lang="en">“${esc(m.say)}”</p>`; };
    return { key, kind: 'viva', html: true, q: rich(pick(m.ask)), explain: { bn: back('bn'), en: back('en') }, level: 'easy', topic: '🃏 ' + titleOf(id), src: T('ফ্ল্যাশকার্ড', 'Flashcard'), link: '#/cards/' + id }; };
  SB.pages.cards = startId => {
    SB.context = { where: 'flashcards' };
    const all = cardIds(); let mode = 'all', deck = [], i = 0, open = false;
    const setDeck = first => {
      deck = mode === 'all' ? [...all.filter(x => !st[x]), ...all.filter(x => st[x] === 'no'), ...all.filter(x => st[x] === 'ok')] : all.filter(x => st[x] === 'no');
      if (first && deck.includes(first)) deck = [first, ...deck.filter(x => x !== first)];
      i = 0; open = false;
    };
    const draw = focus => {
      const ok = all.filter(x => st[x] === 'ok').length, no = all.filter(x => st[x] === 'no').length, id = deck[i], m = window.MEMO[id];
      $('#app').innerHTML = `<div class="page fc-page"><h1>🃏 ${T('ফ্ল্যাশকার্ড', 'Flashcards')}</h1>
        <p class="lead">${T('প্রশ্নটা পড়ে আগে মুখে উত্তর দাও, তারপর কার্ড উল্টাও। ভুলে গেলে কার্ডটা রিভিউতে জমা হবে আর ১, ৩, ৭ দিন পরে ফিরে আসবে।', 'Say your answer out loud first, then flip. Cards you forget go to Review and come back after 1, 3 and 7 days.')}</p>
        <div class="pbar big"><span style="width:${ok * 100 / all.length}%"></span></div>
        <div class="filter-row"><span class="muted">${N(ok)}/${N(all.length)} ${T('মনে আছে', 'remembered')}</span><span class="spacer"></span><button class="chip ${mode === 'all' ? 'on' : ''}" data-fm="all">${T('সব', 'All')}</button><button class="chip ${mode === 'no' ? 'on' : ''}" data-fm="no">${T('ভুলে যাওয়া', 'Forgotten')} ${N(no)}</button></div>
        ${m ? `<div class="fc ${open ? 'open' : ''}" id="fc" tabindex="0" role="button" aria-expanded="${open}"><div class="fc-top">${esc(titleOf(id))}<span>${N(i + 1)}/${N(deck.length)}</span></div><h2>${rich(pick(m.ask))}</h2>${open ? backHTML(m) : `<p class="muted">${T('উত্তর ভাবো, তারপর চাপ দাও', 'Think of the answer, then tap')}</p>`}</div>
        <div class="fc-acts">${open ? `<button class="btn" data-fa="no">${T('ভুলে গেছি', 'Forgot it')}</button><button class="btn primary" data-fa="ok">${T('মনে ছিল', 'Knew it')}</button>` : `<button class="btn primary" data-fa="flip">${T('উত্তর দেখো', 'Show answer')}</button>`}</div>
        ${open ? `<p class="fc-more"><a href="#/see/${id}">🎬 ${T('চোখে দেখো', 'See it happen')}</a> · <a href="#/learn/${id}">${T('লেসন পড়ো', 'Read the lesson')}</a></p>` : ''}`
        : `<div class="callout tip">${mode === 'no' ? T('ভুলে যাওয়া কোনো কার্ড নেই। দারুণ!', 'No forgotten cards. Nice work!') : T('এই দফার সব কার্ড শেষ!', 'You finished every card in this round!')} <button class="btn sm" data-fa="again">${T('আবার শুরু', 'Start again')}</button></div>`}</div>`;
      if (focus && $('#fc')) $('#fc').focus({ preventScroll: true });
    };
    const act = a => {
      if (a === 'flip') { open = true; return draw(true); }
      if (a === 'again') { mode = 'all'; setDeck(); return draw(true); }
      const id = deck[i]; st[id] = a; save(); SB.review.record('fc:' + id, a === 'ok'); SB.recordActivity(); i++; open = false; draw(true);
    };
    setDeck(startId); draw();
    $('#app').onclick = e => {
      const f = e.target.closest('[data-fm]'); if (f) { mode = f.dataset.fm; setDeck(); return draw(); }
      const b = e.target.closest('[data-fa]'); if (b) return act(b.dataset.fa);
      if (e.target.closest('#fc') && !open) act('flip');
    };
    $('#app').onkeydown = e => { if (!$('#fc') || e.target.closest('button,a')) return; if ((e.key === ' ' || e.key === 'Enter') && !open) { e.preventDefault(); act('flip'); } else if (open && e.key === '1') act('no'); else if (open && e.key === '2') act('ok'); };
  };
  SB.cards = { state: st, ids: cardIds };
})();
