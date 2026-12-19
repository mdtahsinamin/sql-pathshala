/* 🎓 CSE লেকচারার প্রস্তুতি: বিষয়ভিত্তিক লিখিত ও ভাইভা, বারবার আসা টপিক, ভাইভা সিমুলেটর
   #/lecturer · #/lecturer/<বিষয়>[/viva] · #/lecturer/asked · #/lecturer/sim      ডেটা: lect-data-1..8.js
   exam, drill, demo, formulas পেজ: lect-exam.js, lect-drill.js, lect-demo.js (SB.lecturer.sub দিয়ে যোগ হয়) */
(function () {
  'use strict';
  const { $, $$, esc, store, n, pick } = SB;
  const L = window.LECT, rich = SB.cards.rich;
  const EN = () => I18N.lang === 'en';
  const T = (bn, en) => (EN() ? en : bn);
  const N = v => (EN() ? String(v) : n(v));
  const st = store.get('sqlbn-lect', {}); // key → 'ok' | 'no'
  const save = () => { store.set('sqlbn-lect', st); SB.save('lect'); };
  const hash = s => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };

  // ═══════════ প্রশ্নের তালিকা ═══════════
  const ALL = [], BY = {};
  L.forEach(s => ['written', 'viva'].forEach(kind => s[kind].forEach(q => { const it = { s, kind, q, key: `lec:${s.id}:${hash(q.q)}` }; ALL.push(it); BY[it.key] = it; })));
  const subj = id => L.find(s => s.id === id);
  const itemsOf = (s, kind) => ALL.filter(i => i.s === s && (!kind || i.kind === kind));
  const okIn = list => list.filter(i => st[i.key] === 'ok').length;
  const graded = s => !s.advice;

  // ═══════════ উত্তর আঁকা ═══════════
  const KW = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|--[^\n]*(?=\n|$))|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(include|define|using|namespace|int|long|double|float|char|void|bool|struct|class|public|private|protected|virtual|override|template|typename|union|static|const|return|if|else|for|while|do|switch|case|break|continue|default|new|delete|throw|try|catch|operator|friend|sizeof|auto|this|true|false|nullptr|NULL)\b/g;
  const paint = src => { let out = '', at = 0; src.replace(KW, (m, c, s, k, i) => { if (c && m.startsWith('--') && !/CREATE|SELECT/.test(src)) return m; out += esc(src.slice(at, i)) + `<span class="${c ? 'c' : s ? 's' : 'k'}">${esc(m)}</span>`; at = i + m.length; return m; }); return out + esc(src.slice(at)); };
  const code = (src, label) => `<div class="lx-code">${label ? `<div>${label}</div>` : ''}<pre tabindex="0">${/CREATE TABLE/.test(src) ? esc(src) : paint(src)}</pre></div>`;
  const table = rows => `<div class="lx-tb"><table><thead><tr>${rows[0].map(c => `<th>${rich(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const question = q => { const [a, ...b] = q.q.split('\n'); return rich(a) + (b.length ? ` <code>${esc(b.join(' '))}</code>` : ''); };
  function answer(q) {
    const fig = q.fig ? `<figure class="lx-fig">${SB.graphHTML(q.fig)}${q.figcap ? `<figcaption>${esc(pick(q.figcap))}</figcaption>` : ''}</figure>` : q.svg ? `<figure class="lx-fig">${q.svg}</figure>` : '';
    return `<div class="lx-en" lang="en"><p>${rich(q.a)}</p>${fig}${q.tb ? table(q.tb) : ''}${q.ls ? `<ol>${q.ls.map(x => `<li>${rich(x)}</li>`).join('')}</ol>` : ''}${q.prog ? code(q.prog, 'Program') : ''}${q.py ? code(q.py, 'Python') : ''}${q.sql ? code(q.sql, 'SQL') : ''}${(q.qs || []).map(([t, s, rs]) => code(s, `SQL ${esc(t)}`) + table(rs)).join('')}${q.rs ? `<div class="lx-code"><div>Result</div></div>${table(q.rs)}` : ''}${q.out ? `<div class="lx-code out"><div>Output</div><pre tabindex="0">${esc(q.out)}</pre></div>` : ''}${q.end ? `<p>${rich(q.end)}</p>` : ''}</div>${EN() ? '' : simple(q)}`;
  }
  const given = q => (q.code ? code(q.code) : '') + (q.setup ? code(q.setup, 'Tables') : ''); // প্রশ্নের সাথে যা দেওয়া থাকে
  const simple = q => `<div class="lx-bn"><b>${T('সহজ কথায়', 'In simple words')}</b><p>${rich(q.x)}</p></div>`;
  const spoken = q => `<div class="lx-en" lang="en"><p>${rich(q.a)}</p></div>${EN() ? '' : simple(q)}${q.f ? `<details class="lx-fu"><summary lang="en">${T('এরপর আসতে পারে:', 'A likely follow-up:')} ${rich(q.f[0])}</summary><p lang="en">${rich(q.f[1])}</p></details>` : ''}`;
  const asked = q => (q.u ? `<span class="lx-u">${T('এসেছিল', 'Asked at')}: ${esc(q.u)}</span>` : '');
  const card = (it, i) => {
    const { q, kind, key } = it, g = st[key];
    return `<details class="lx ${g || ''}" data-k="${esc(key)}"><summary><span class="lx-n">${N(i + 1)}</span><span class="lx-q"><span lang="en">${question(q)}</span>${!EN() && q.b ? `<small>${esc(q.b)}</small>` : ''}<span class="lx-meta">${kind === 'written' ? `<span>${N(q.m)} ${T('নম্বর', 'marks')}</span>` : ''}${asked(q)}<span class="lx-st"></span></span></span></summary>
      <div class="lx-body">${given(q)}${kind === 'written' ? answer(q) : spoken(q)}
      <div class="lx-acts">${q.lab ? `<a class="btn" href="#/lab/${q.lab[0]}${q.lab[1] ? '/' + encodeURIComponent(q.lab[1]) : ''}">🧪 ${T('ল্যাবে ধাপে ধাপে দেখো', 'See it step by step in the lab')}</a>` : ''}${graded(it.s) ? `<button class="btn" data-lx="no">${T('আবার পড়ব', 'Study again')}</button><button class="btn primary" data-lx="ok">${T('পারি', 'I know it')}</button>` : ''}</div></div></details>`;
  };
  const stText = k => (st[k] === 'ok' ? '✓ ' + T('পারি', 'Known') : st[k] === 'no' ? '↻ ' + T('আবার পড়ব', 'Study again') : '');
  const marks = () => $$('.lx[data-k]').forEach(d => { $('.lx-st', d).textContent = stText(d.dataset.k); });
  function grade(key, v) { st[key] = v; save(); SB.review.record(key, v === 'ok'); SB.recordActivity(); }
  function wire(after) {
    marks();
    $('#app').onclick = e => {
      const b = e.target.closest('[data-lx]'); if (!b) return;
      const d = b.closest('.lx'); grade(d.dataset.k, b.dataset.lx); d.classList.remove('ok', 'no'); d.classList.add(b.dataset.lx); marks(); if (after) after();
      if (b.dataset.lx === 'ok') { d.open = false; const nx = d.nextElementSibling; $('summary', nx && nx.matches('.lx') ? nx : d).focus(); }
      else SB.toast(T('রিভিউতে জমা হলো', 'Added to Review'));
    };
  }

  // ═══════════ হাব ═══════════
  const PLAN = [[['net', 'sec'], ['Subnetting হাতে ১০টা করো, OSI, security', 'Do 10 subnetting problems by hand; OSI; security']], [['ds', 'graph'], ['Linked list, traversal, AVL, heap, MST এঁকে এঁকে', 'Draw linked lists, traversals, AVL, heaps and MSTs']], [['code', 'c'], ['৮টা প্রোগ্রাম না দেখে খাতায় লেখো', 'Write the 8 programs on paper from memory']], [['os', 'db'], ['SJF, paging, semaphore; SQL injection, foreign key', 'SJF, paging, semaphores; SQL injection, foreign keys']], [['ai', 'toc'], ['Overfitting, GAN, A*; DFA, parse tree', 'Overfitting, GAN, A*; DFA, parse trees']], [['dld', 'arch', 'se', 'oop'], ['K-map, adder, 8086; SRS, testing', 'K-map, adders, 8086; SRS, testing']], [['quick', 'rs', 'gk', 'dm', 'board'], ['এক লাইনের প্রশ্ন, বিশ্ববিদ্যালয়ের তথ্য, ভাইভা সিমুলেটর', 'One-line questions, facts about the university, viva simulator']]];
  const SRC = [['https://cse.buet.ac.bd/assets/docs/studies/Course_Info_Booklet_2023.pdf', 'BUET CSE Course Information Booklet 2023'], ['https://web.archive.org/web/2023/https://bpsc.gov.bd/sites/default/files/files/bpsc.portal.gov.bd/psc_exam/3c11cd64_6370_4e04_be9a_60f82b085597/SYLLABUS%20FOR%20BCS%20(WRITTEN)%20EXAMINATION.pdf', 'BCS written syllabus, Computer Science'], ['https://pstu.ac.bd/about/historical-outline', 'PSTU: historical outline'], ['https://www.thedailystar.net/business/bangladesh-budget-2026-27/news/agri-share-falls-amid-rising-costs-climate-shocks-4196931', 'The Daily Star: agriculture in GDP, FY2025–26']];
  const GO = [['lecturer/exam', '📝', ['লিখিত মক পরীক্ষা', 'Written mock exam'], ['ঘড়ি ধরে লেখো, নিজে নম্বর দাও', 'Write against the clock and mark yourself']], ['lecturer/drill', '🔢', ['অঙ্ক অনুশীলন', 'Problem drill'], ['নতুন সংখ্যা, সাথে সাথে যাচাই', 'New numbers, checked at once']], ['lecturer/sim', '🎤', ['ভাইভা সিমুলেটর', 'Viva simulator'], ['১০ প্রশ্ন, ৬০ সেকেন্ড করে', 'Ten questions, 60 seconds each']],
    ['lab', '🧪', ['অ্যালগরিদম ল্যাব', 'Algorithm lab'], ['যেকোনো অঙ্কের ধাপে ধাপে সমাধান', 'Any problem solved step by step']], ['lecturer/demo', '👩‍🏫', ['ক্লাস ডেমো', 'Demo class'], ['৫টি ১০ মিনিটের পাঠ', 'Five 10-minute lessons']], ['lecturer/formulas', '🗒️', ['সূত্র-শিট', 'Formula sheet'], ['আগের রাতের রিভিশন', 'For the night before']]];
  const chip = id => `<a href="#/lecturer/${id}">${esc(pick(subj(id).title))}</a>`;
  function hub() {
    const core = ALL.filter(i => graded(i.s)), w = ALL.filter(i => i.kind === 'written').length, v = ALL.length - w, ok = okIn(core), u = ALL.filter(i => i.q.u).length, papers = window.LECT_PAPERS.length;
    $('#app').innerHTML = `<div class="page lect"><h1>🎓 ${T('CSE লেকচারার প্রস্তুতি', 'CSE Lecturer Preparation')}</h1>
      <p class="lead">${T(`${N(w)}টি লিখিত ও ${N(v)}টি ভাইভা প্রশ্ন, ${N(L.length)} ভাগে। উত্তর ইংরেজিতে, খাতায় যেভাবে লিখবে সেভাবে; পাশে বাংলায় সহজ করে বোঝানো।`, `${w} written and ${v} viva questions in ${L.length} parts. Each answer is written the way you would write it in the exam.`)}</p>
      <div class="toolbar"><a class="btn primary" href="#/lecturer/asked">${T(`আগে আসা প্রশ্ন (${N(u)})`, `Asked before (${u})`)}</a><a class="btn" href="#/print/lec">🖨 PDF</a></div>
      <div class="lect-go">${GO.map(([h, i, t, d]) => `<a href="#/${h}"><b>${i} ${T(...t)}</b><span>${T(...d)}</span></a>`).join('')}</div>
      <div class="lect-prog"><div class="pbar big"><span style="width:${ok * 100 / core.length}%"></span></div><span>${N(ok)}/${N(core.length)} ${T('পারি', 'known')}</span></div>
      <h2>${T('কোনটা সবচেয়ে বেশি আসে', 'What comes up most often')}</h2>
      <p class="muted">${T(`${N(papers)}টি লেকচারার পরীক্ষার প্রশ্ন গুনে। তালিকাগুলো প্রার্থীদের মনে রাখা, অফিসিয়াল প্রশ্নপত্র নয়। ওপর থেকে পড়া শুরু করো।`, `Counted from ${papers} lecturer exams. The lists were remembered by candidates and are not official papers. Start from the top.`)}</p>
      <ol class="hot">${[...window.LECT_HOT].sort((a, b) => b.p.length - a.p.length).map(h => `<li><div class="hot-h"><b>${esc(pick(h.t))}</b><span title="${esc(h.p.join(', '))}">${N(h.p.length)}/${N(papers)}</span></div><div class="hot-b" aria-hidden="true"><i style="width:${h.p.length * 100 / papers}%"></i></div><small lang="en">${esc(h.what)}</small><div class="hot-l">${h.to.map(chip).join('')}</div></li>`).join('')}</ol>
      <h2>${T('সব বিষয়', 'All subjects')}</h2>
      <div class="ps-hub">${L.map(s => { const a = itemsOf(s), k = okIn(a); return `<a class="ps-hub-card ${graded(s) && k === a.length ? 'solved' : ''}" href="#/lecturer/${s.id}"><b>${s.icon} ${esc(pick(s.title))}</b><span class="muted small">${s.written.length ? `${N(s.written.length)} ${T('লিখিত', 'written')} · ` : ''}${N(s.viva.length)} ${s.quick ? T('ছোট প্রশ্ন', 'short questions') : T('ভাইভা', 'viva')}${k ? ` · ${N(k)} ${T('পারি', 'known')}` : ''}</span></a>`; }).join('')}</div>
      <h2>${T('হাতে ৭ দিন থাকলে', 'If you have seven days')}</h2>
      <ol class="lect-plan">${PLAN.map(([ids, d]) => `<li><div>${ids.map(chip).join('')}</div><span>${esc(T(...d))}</span></li>`).join('')}</ol>
      <details class="lect-src"><summary>${T('টপিক ও তথ্য কোথা থেকে', 'Where the topics and facts come from')}</summary><p>${T('টপিক বাছা হয়েছে প্রার্থীদের মনে রাখা প্রশ্নের তালিকা আর নিচের সিলেবাস থেকে। উত্তরগুলো আমাদের লেখা, আর প্রতিটি প্রোগ্রাম কম্পাইল করে আউটপুট মেলানো।', "The topics come from candidates' remembered question lists and the syllabuses below. The answers are our own, and every program was compiled and its output checked.")}</p><ul>${SRC.map(([h, t]) => `<li><a href="${h}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></details></div>`;
  }

  // ═══════════ বিষয়ের পেজ ═══════════
  function subject(s, tabName) {
    const kind = s.written.length && tabName !== 'viva' ? 'written' : 'viva', list = itemsOf(s, kind), k = L.indexOf(s), prev = L[k - 1], next = L[k + 1];
    SB.context = { where: 'lecturer preparation', title: pick(s.title) };
    $('#app').innerHTML = `<div class="page lect"><p class="muted small"><a href="#/lecturer">🎓 ${T('CSE লেকচারার প্রস্তুতি', 'CSE Lecturer Preparation')}</a></p><h1>${s.icon} ${esc(pick(s.title))}</h1>
      <p class="lect-map" lang="en">${s.map.map(esc).join(' · ')}</p>
      ${s.more ? `<div class="callout info">${T('এখানে শুধু বারবার আসা প্রশ্নগুলো।', 'These are only the questions that keep coming back.')} <a href="#/learn/intro">${T('SQL লেসন', 'SQL lessons')}</a>, <a href="#/theory">${T('DBMS তত্ত্ব', 'DBMS theory')}</a>, <a href="#/jobprep">${T('চাকরির SQL প্রশ্ন', 'Job-exam SQL questions')}</a></div>` : ''}
      ${s.dated ? `<div class="callout warn">${T('সংখ্যা, পদ আর নাম বদলায়। এখানকার তথ্য ডিসেম্বর ২০২৬-এ দেখা। পরীক্ষার আগের দিন আবার মিলিয়ে নাও।', 'Figures, posts and names change. These facts were checked in December 2026. Check them again the day before your exam.')}</div>` : ''}
      ${s.advice ? `<div class="callout info">${T('এগুলোর একটাই সঠিক উত্তর নেই। এখানে উত্তর সাজানোর পরামর্শ দেওয়া হলো, কথাগুলো নিজের হতে হবে।', 'These have no single right answer. This is advice on how to build yours; the words must be your own.')}</div>` : ''}
      <div class="lect-tabs">${s.written.length ? `<a class="chip ${kind === 'written' ? 'on' : ''}" href="#/lecturer/${s.id}">✍️ ${T('লিখিত', 'Written')} ${N(s.written.length)}</a><a class="chip ${kind === 'viva' ? 'on' : ''}" href="#/lecturer/${s.id}/viva">🎤 ${T('ভাইভা', 'Viva')} ${N(s.viva.length)}</a>` : ''}<span class="spacer"></span><a class="small" href="#/print/lec-${s.id}">🖨 PDF</a></div>
      <p class="muted small" id="lxHow"></p><div class="lx-list">${list.map(card).join('')}</div>
      <div class="lesson-nav">${prev ? `<a href="#/lecturer/${prev.id}"><small>←</small>${esc(pick(prev.title))}</a>` : '<span></span>'}${next ? `<a class="next" href="#/lecturer/${next.id}"><small>→</small>${esc(pick(next.title))}</a>` : ''}</div></div>`;
    const how = () => { $('#lxHow').textContent = graded(s) ? `${T('আগে নিজে উত্তর দাও, তারপর খোলো।', 'Answer first, then open.')} ${N(okIn(list))}/${N(list.length)} ${T('পারি', 'known')}` : ''; };
    how(); wire(how);
  }
  const PAPERS = [...new Set(ALL.filter(i => i.q.u).flatMap(i => i.q.u.split(', ')))].sort();
  function askedPage(only) {
    const every = ALL.filter(i => i.q.u), a = only ? every.filter(i => i.q.u.split(', ').includes(only)) : every; let i = 0;
    SB.context = { where: 'lecturer preparation', title: 'asked before' };
    $('#app').innerHTML = `<div class="page lect"><p class="muted small"><a href="#/lecturer">🎓 ${T('CSE লেকচারার প্রস্তুতি', 'CSE Lecturer Preparation')}</a></p><h1>${T('আগে আসা প্রশ্ন', 'Asked Before')}</h1>
      <p class="lead">${T(`${N(every.length)}টি প্রশ্ন, যেগুলোর মতো প্রশ্ন আগের লেকচারার, ব্যাংক IT, BPSC আর BUET MSc পরীক্ষায় এসেছে। সময় কম থাকলে শুধু এগুলোই পড়ো।`, `${every.length} questions like those in earlier lecturer, bank IT, BPSC and BUET MSc exams. If time is short, study only these.`)}</p>
      <p class="muted small">${T('পরীক্ষার নাম প্রার্থীদের দেওয়া তালিকা থেকে নেওয়া, অফিসিয়াল নয়। প্রশ্নের ভাষা ও উত্তর আমাদের।', "Exam names come from lists shared by candidates and are not official. The wording and the answers are ours.")}</p>
      <div class="lect-tabs" role="group" aria-label="${T('কোন পরীক্ষা', 'Which exam')}"><button class="chip ${only ? '' : 'on'}" aria-pressed="${!only}" data-paper="">${T('সব', 'All')} ${N(every.length)}</button>${PAPERS.map(x => `<button class="chip ${x === only ? 'on' : ''}" aria-pressed="${x === only}" data-paper="${esc(x)}">${esc(x)} ${N(every.filter(i => i.q.u.split(', ').includes(x)).length)}</button>`).join('')}</div>
      ${L.map(s => { const x = a.filter(q => q.s === s); return x.length ? `<h2>${s.icon} ${esc(pick(s.title))}</h2><div class="lx-list">${x.map(q => card(q, i++)).join('')}</div>` : ''; }).join('')}</div>`;
    wire(); const on = $('#app').onclick;
    $('#app').onclick = e => { const b = e.target.closest('[data-paper]'); if (!b) return on(e); askedPage(b.dataset.paper); const c = $$('[data-paper]').find(x => x.dataset.paper === b.dataset.paper); if (c) c.focus({ preventScroll: true }); };
  }

  // ═══════════ 🎤 ভাইভা সিমুলেটর ═══════════
  let clock = null;
  function sim() {
    SB.context = { where: 'viva simulator' }; clearInterval(clock);
    const pool = ALL.filter(i => i.kind === 'viva'), ids = L.filter(s => s.viva.length).map(s => s.id);
    let on = new Set(store.get('sqlbn-lect-sim', ids).filter(x => ids.includes(x))); if (!on.size) on = new Set(ids);
    let deck = [], at = 0, open = false, res = [], left = 60;
    const say = t => { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/[`*]/g, '')); u.lang = 'en-US'; u.rate = .95; speechSynthesis.speak(u); };
    const setup = () => {
      $('#app').innerHTML = `<div class="page lect sim"><p class="muted small"><a href="#/lecturer">🎓 ${T('CSE লেকচারার প্রস্তুতি', 'CSE Lecturer Preparation')}</a></p><h1>🎤 ${T('ভাইভা সিমুলেটর', 'Viva Simulator')}</h1>
        <p class="lead">${T('১০টি প্রশ্ন, প্রতিটিতে ৬০ সেকেন্ড। মুখে জোরে উত্তর দাও, তারপর মিলিয়ে নিজেকে নম্বর দাও। যা পারবে না তা রিভিউতে ফিরে আসবে।', 'Ten questions, 60 seconds each. Answer aloud, then compare and mark yourself. What you miss comes back in Review.')}</p>
        <h2>${T('কোন বিষয় থেকে?', 'Which subjects?')}</h2><div class="sim-s">${ids.map(id => `<button class="chip ${on.has(id) ? 'on' : ''}" aria-pressed="${on.has(id)}" data-sim-s="${id}">${subj(id).icon} ${esc(pick(subj(id).title))}</button>`).join('')}</div>
        <div class="toolbar"><button class="btn primary" data-sim="start" ${on.size ? '' : 'disabled'}>${T('শুরু করো', 'Start')}</button><button class="btn" data-sim="all">${on.size === ids.length ? T('সব বাদ', 'Clear all') : T('সব বাছো', 'Select all')}</button></div></div>`;
    };
    const tick = () => { clearInterval(clock); left = 60; clock = setInterval(() => { const c = $('#simT'); if (!c) return clearInterval(clock); left--; c.textContent = N(Math.max(0, left)); $('.sim-bar i').style.width = left / .6 + '%'; if (left <= 0) { clearInterval(clock); reveal(); } }, 1000); };
    const draw = () => {
      const it = deck[at], q = it.q;
      $('#app').innerHTML = `<div class="page lect sim"><div class="sim-top"><span>${N(at + 1)}/${N(deck.length)} · ${it.s.icon} ${esc(pick(it.s.title))}</span>${open ? '' : `<span><b id="simT">${N(60)}</b> ${T('সেকেন্ড', 'seconds')}</span>`}</div><div class="sim-bar" aria-hidden="true"><i style="width:${open ? 0 : 100}%"></i></div>
        <h1 class="sim-q" lang="en" tabindex="-1">${question(q)}</h1>${asked(q)}
        ${open ? `<div class="sim-a">${spoken(q)}</div><div class="fc-acts"><button class="btn" data-sim-g="0">${T('পারিনি', 'Missed it')}</button><button class="btn" data-sim-g="1">${T('আধাআধি', 'Partly')}</button><button class="btn primary" data-sim-g="2">${T('পেরেছি', 'Got it')}</button></div>`
          : `<div class="fc-acts"><button class="btn" data-sim="say">🔊 ${T('প্রশ্ন শোনো', 'Hear the question')}</button><button class="btn primary" data-sim="show">${T('উত্তর মেলাও', 'Check the answer')}</button></div>`}</div>`;
      $('.sim-q').focus({ preventScroll: true });
    };
    const reveal = () => { clearInterval(clock); open = true; if (window.speechSynthesis) speechSynthesis.cancel(); draw(); };
    const next = () => { open = false; draw(); tick(); };
    const finish = () => {
      clearInterval(clock); const sum = res.reduce((a, b) => a + b, 0), weak = [...new Set(deck.filter((_, i) => res[i] < 2).map(i => i.s))];
      $('#app').innerHTML = `<div class="page lect sim"><h1>${T('ভাইভা শেষ', 'Viva finished')}</h1><p class="sim-score">${N(sum)}/${N(deck.length * 2)}</p>
        <p>${sum >= deck.length * 1.6 ? T('দারুণ। এবার একই উত্তর আরও ছোট করে বলার চেষ্টা করো।', 'Very good. Now try to give the same answers in fewer words.') : T('যেগুলো আটকেছে সেগুলো আবার পড়ো, তারপর আরেক দফা।', 'Read the ones you missed again, then try another round.')}</p>
        ${weak.length ? `<h2>${T('এগুলো আবার দেখো', 'Look at these again')}</h2><ul class="sim-w">${deck.map((d, i) => (res[i] < 2 ? `<li><span lang="en">${question(d.q)}</span> <a href="#/lecturer/${d.s.id}/viva">${esc(pick(d.s.title))}</a></li>` : '')).join('')}</ul>` : ''}
        <div class="toolbar"><button class="btn primary" data-sim="start">${T('আরেক দফা', 'Another round')}</button><button class="btn" data-sim="setup">${T('বিষয় বদলাও', 'Change subjects')}</button></div></div>`;
    };
    setup();
    $('#app').onclick = e => {
      const b = e.target.closest('[data-sim-s],[data-sim],[data-sim-g]'); if (!b) return; const d = b.dataset;
      if (d.simS) { if (on.has(d.simS)) on.delete(d.simS); else on.add(d.simS); store.set('sqlbn-lect-sim', [...on]); return setup(); }
      if (d.simG !== undefined) { res[at] = +d.simG; if (graded(deck[at].s)) grade(deck[at].key, +d.simG === 2 ? 'ok' : 'no'); at++; return at < deck.length ? next() : finish(); }
      if (d.sim === 'all') { on = on.size === ids.length ? new Set() : new Set(ids); store.set('sqlbn-lect-sim', [...on]); return setup(); }
      if (d.sim === 'setup') return setup();
      if (d.sim === 'say') return say(deck[at].q.q);
      if (d.sim === 'show') return reveal();
      if (d.sim === 'start') {
        const r = pool.filter(i => on.has(i.s.id)).map(i => [Math.random() - (st[i.key] === 'no' ? .35 : 0) + (st[i.key] === 'ok' ? .35 : 0), i]).sort((a, b) => a[0] - b[0]); // না-পারা আগে
        deck = r.slice(0, 10).map(x => x[1]); at = 0; res = []; next();
      }
    };
  }

  SB.pages = SB.pages || {};
  SB.pages.lecturer = (id, t) => {
    clearInterval(clock); $('#app').oninput = null;
    if (SB.lecturer.sub[id]) { $('#app').onclick = null; return SB.lecturer.sub[id](t); }
    if (id === 'sim') return sim();
    if (id === 'asked') return askedPage();
    const s = subj(id); if (s) return subject(s, t);
    SB.context = { where: 'lecturer preparation' }; hub();
  };

  // ═══════════ রিভিউ, মক টেস্ট, প্রিন্ট ═══════════
  SB.extraResolvers.lec = key => {
    const it = BY[key]; if (!it) return null; const body = it.kind === 'written' ? answer(it.q) : spoken(it.q);
    return { key, kind: 'viva', html: true, q: `<span lang="en">${question(it.q)}</span>${given(it.q)}`, explain: { bn: body, en: body }, level: it.q.m === 10 ? 'hard' : 'medium', topic: `${it.s.icon} ${pick(it.s.title)}`, src: T('লেকচারার প্রস্তুতি', 'Lecturer prep'), link: `#/lecturer/${it.s.id}${it.kind === 'viva' && it.s.written.length ? '/viva' : ''}` };
  };
  SB.extraPools = SB.extraPools || []; SB.extraCats = SB.extraCats || [];
  SB.extraCats.push({ id: 'cselect', label: { bn: '🎓 CSE লেকচারার (সব বিষয়)', en: '🎓 CSE lecturer (all subjects)' } });
  SB.extraPools.push((okCat, mcq, sql, viva) => { if (okCat('cselect')) ALL.forEach(i => { if (graded(i.s)) viva.push(i.key); }); });
  SB.lecturer = { state: st, ALL, BY, sub: {}, kit: { T, N, EN, rich, question, answer, spoken, code, given, asked, grade, graded, state: st, ALL, BY },
    print(id, A) {
      if (SB.lecturer.extraPrint[id]) return SB.lecturer.extraPrint[id](A);
      const list = id ? L.filter(s => s.id === id) : L;
      const part = (s, kind, name) => (s[kind].length ? `<h3>${name}</h3><ol>${s[kind].map(q => `<li class="pr-q"><div lang="en"><b>${question(q)}</b>${kind === 'written' ? ` (${N(q.m)})` : ''}</div>${!EN() && q.b ? `<div class="pr-bn">${esc(q.b)}</div>` : ''}${given(q)}${A ? (kind === 'written' ? answer(q) : `<div class="lx-en" lang="en"><p>${rich(q.a)}</p></div>${EN() ? '' : simple(q)}${q.f ? `<p lang="en"><b>${rich(q.f[0])}</b> ${rich(q.f[1])}</p>` : ''}`) : ''}</li>`).join('')}</ol>` : '');
      return `<h1>${T('CSE লেকচারার প্রস্তুতি', 'CSE Lecturer Preparation')}</h1>${list.map(s => `<h2>${s.icon} ${esc(pick(s.title))}</h2>${part(s, 'written', T('লিখিত', 'Written'))}${part(s, 'viva', s.quick ? T('ছোট প্রশ্ন', 'Short questions') : T('ভাইভা', 'Viva'))}`).join('')}`;
    } };
})();
