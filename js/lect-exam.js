/* 📝 লিখিত মক পরীক্ষা: #/lecturer/exam — ঘড়ি ধরে খাতায় লেখা, তারপর মডেল উত্তরের পাশে নিজে নম্বর দেওয়া।
   নম্বর দেওয়ার সাথে সাথে না-পারা প্রশ্ন রিভিউতে যায়। চলমান পরীক্ষা রিলোডেও থাকে। */
(function () {
  'use strict';
  const { $, $$, esc, store, pick } = SB, L = window.LECT;
  const { T, N, question, answer, spoken, code, asked, grade, graded, state, ALL, BY } = SB.lecturer.kit;
  const RUN = 'sqlbn-lect-exam', HIST = 'sqlbn-lect-exam-h', PER_MARK = 1.5; // মিনিট
  const PAPERS = {
    line: { icon: '⚡', t: ['এক লাইনের পেপার', 'One-line paper'], d: ['৩০টি ছোট প্রশ্ন: CSE, কৃষি, গবেষণা, সাধারণ জ্ঞান। BAU-র প্রশ্নের ধাঁচ।', '30 short questions: CSE, agriculture, research and general knowledge, in the style of the BAU paper.'], plan: [[30, 1]] },
    big: { icon: '📄', t: ['বড় প্রশ্নের পেপার', 'Long-answer paper'], d: ['৪টি ১০ নম্বরের আর ২টি ৫ নম্বরের প্রশ্ন। Green, Northern-এর ধাঁচ।', 'Four 10-mark and two 5-mark questions, in the style of the Green and Northern papers.'], plan: [[4, 10], [2, 5]] },
    mix: { icon: '🧩', t: ['মেশানো পেপার', 'Mixed paper'], d: ['১০টি ছোট, ৪টি ৫ নম্বরের, ২টি ১০ নম্বরের। ধাঁচ জানা না থাকলে এটাই নাও।', 'Ten short, four 5-mark and two 10-mark questions. Take this if you do not know the pattern.'], plan: [[10, 1], [4, 5], [2, 10]] }
  };
  const total = plan => plan.reduce((s, [k, m]) => s + k * m, 0), mins = plan => Math.round(total(plan) * PER_MARK);
  const SCALE = { 1: [0, .5, 1], 5: [0, 1, 2, 3, 4, 5], 10: [0, 2, 4, 5, 6, 8, 10] };
  let clock = null;

  // ═══════════ প্রশ্ন বাছা ═══════════
  // আগে আসা আর আগে না-পারা প্রশ্ন একটু বেশি আসে; বড় প্রশ্নে এক বিষয় থেকে একটাই (যতক্ষণ বিষয় থাকে)
  const shuffle = list => list.map(i => [Math.random() - (i.q.u ? .2 : 0) - (state[i.key] === 'no' ? .2 : 0) + (state[i.key] === 'ok' ? .1 : 0), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  function build(id, subjects) {
    const ok = i => graded(i.s) && (!subjects || subjects.includes(i.s.id)), short = shuffle(ALL.filter(i => i.kind === 'viva' && ok(i))), out = [], usedS = new Set();
    PAPERS[id].plan.forEach(([k, m]) => {
      let got;
      if (m === 1) {
        const part = (f, c) => short.filter(f).slice(0, c), a = part(i => i.s.id === 'gk', Math.round(k * .27)), b = part(i => i.s.id === 'quick', Math.round(k * .33)), seen = new Set([...a, ...b]);
        got = shuffle([...a, ...b, ...short.filter(i => !seen.has(i) && (subjects || !['gk', 'quick'].includes(i.s.id))).slice(0, k - a.length - b.length)]);
      } else {
        const pool = shuffle(ALL.filter(i => i.kind === 'written' && i.q.m === m && ok(i) && !out.some(o => o.key === i.key))); got = [];
        pool.forEach(i => { if (got.length < k && !usedS.has(i.s.id)) { got.push(i); usedS.add(i.s.id); } });
        pool.forEach(i => { if (got.length < k && !got.includes(i)) got.push(i); });
      }
      got.forEach(i => out.push({ key: i.key, m }));
    });
    return out;
  }

  // ═══════════ পর্দা ═══════════
  const back = `<p class="muted small"><a href="#/lecturer">🎓 ${'%T%'}</a></p>`;
  const crumb = () => back.replace('%T%', T('CSE লেকচারার প্রস্তুতি', 'CSE Lecturer Preparation'));
  const full = run => run.items.reduce((s, i) => s + i.m, 0);
  const save = run => store.set(RUN, run);
  const groups = run => run.items.reduce((g, it, i) => { const l = g[g.length - 1]; if (l && l.m === it.m) l.at.push(i); else g.push({ m: it.m, at: [i] }); return g; }, []);
  const groupTitle = (g, k) => `${T('বিভাগ', 'Part')} ${'ABC'[k]} · ${N(g.at.length)} × ${N(g.m)} = ${N(g.at.length * g.m)}`;

  function setup() {
    clearInterval(clock); const hist = store.get(HIST, []), ids = L.filter(s => graded(s) && s.written.length).map(s => s.id); let on = [];
    const draw = () => {
      $('#app').innerHTML = `<div class="page lect exam">${crumb()}<h1>📝 ${T('লিখিত মক পরীক্ষা', 'Written Mock Exam')}</h1>
        <p class="lead">${T('খাতা-কলম নিয়ে বসো। ঘড়ি ধরে লেখো, তারপর মডেল উত্তরের পাশে রেখে নিজে নম্বর দাও।', 'Sit down with pen and paper. Write against the clock, then mark yourself beside the model answers.')}</p>
        <div class="ex-papers">${Object.entries(PAPERS).map(([id, p]) => `<button data-ex="${id}"><b>${p.icon} ${T(...p.t)}</b><span>${T(...p.d)}</span><em>${N(total(p.plan))} ${T('নম্বর', 'marks')} · ${N(mins(p.plan))} ${T('মিনিট', 'minutes')}</em></button>`).join('')}</div>
        <details class="ex-pick" ${on.length ? 'open' : ''}><summary>${T('শুধু কয়েকটা বিষয় থেকে পরীক্ষা দিতে চাও?', 'Only from some subjects?')}</summary><p class="muted small">${T('কিছু না বাছলে সব বিষয় থেকে আসবে। বাছাই ছোট হলে প্রশ্ন কম হতে পারে।', 'Choose none to take all subjects. With a small choice there may be fewer questions.')}</p>
          <div class="sim-s">${ids.map(id => { const s = L.find(x => x.id === id); return `<button class="chip ${on.includes(id) ? 'on' : ''}" aria-pressed="${on.includes(id)}" data-ex-s="${id}">${s.icon} ${esc(pick(s.title))}</button>`; }).join('')}</div></details>
        <p class="muted small">${T('সময় আর নম্বর ভাগ আমাদের ঠিক করা: প্রতি নম্বরে দেড় মিনিট। আসল পরীক্ষার নিয়ম বিজ্ঞপ্তি বা admit card-এ দেখো।', 'The time and marks are our own choice: one and a half minutes per mark. Check the real rules in the circular or admit card.')}</p>
        ${hist.length ? `<h2>${T('আগের ফল', 'Earlier results')}</h2><div class="lx-tb"><table><thead><tr><th>${T('তারিখ', 'Date')}</th><th>${T('পেপার', 'Paper')}</th><th>${T('নম্বর', 'Score')}</th><th>%</th></tr></thead><tbody>${hist.map(h => `<tr><td>${N(h.d)}</td><td>${PAPERS[h.id] ? T(...PAPERS[h.id].t) : ''}</td><td>${N(h.got)}/${N(h.of)}</td><td>${N(Math.round(h.got * 100 / h.of))}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>`;
    };
    draw();
    $('#app').onclick = e => {
      const b = e.target.closest('[data-ex],[data-ex-s]'); if (!b) return;
      if (b.dataset.exS) { const id = b.dataset.exS; on = on.includes(id) ? on.filter(x => x !== id) : [...on, id]; return draw(); }
      const id = b.dataset.ex, items = build(id, on.length ? on : null);
      const run = { id, items, t0: Date.now(), mins: Math.max(1, Math.round(items.reduce((s, i) => s + i.m, 0) * PER_MARK)), ans: {}, got: {}, phase: 'write' }; save(run); write(run);
    };
  }

  function write(run) {
    clearInterval(clock); const P = PAPERS[run.id], end = run.t0 + run.mins * 60000; let sure = false;
    const done = () => Object.values(run.ans).filter(Boolean).length;
    $('#app').innerHTML = `<div class="page lect exam"><div class="ex-top"><b id="exT" role="timer"></b><span id="exN"></span><button class="btn primary" id="exEnd">${T('জমা দাও', 'Hand in')}</button></div>
      <div class="ex-sheet"><header><h1>${T('লিখিত মক পরীক্ষা', 'Written Mock Exam')}</h1><p>${T(...P.t)} · ${T('পূর্ণমান', 'Full marks')} ${N(full(run))} · ${T('সময়', 'Time')} ${N(run.mins)} ${T('মিনিট', 'minutes')}</p></header>
      ${groups(run).map((g, k) => `<h2>${groupTitle(g, k)}</h2><ol start="${g.at[0] + 1}">${g.at.map(i => { const q = BY[run.items[i].key].q; return `<li><div lang="en">${question(q)}</div>${q.code ? code(q.code) : ''}${g.m === 1 ? `<input data-a="${i}" value="${esc(run.ans[i] || '')}" autocomplete="off" aria-label="${T('উত্তর', 'Answer')} ${i + 1}" placeholder="${T('এখানে লেখো, বা খাতায়', 'Type here, or use paper')}">` : `<label class="ex-done"><input type="checkbox" data-a="${i}" ${run.ans[i] ? 'checked' : ''}> ${T('খাতায় লেখা শেষ', 'Written on paper')}</label>`}</li>`; }).join('')}</ol>`).join('')}</div></div>`;
    const count = () => { $('#exN').textContent = `${N(done())}/${N(run.items.length)} ${T('লেখা', 'done')}`; };
    const tick = () => {
      const t = $('#exT'); if (!t) return clearInterval(clock); const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      t.textContent = `${N(Math.floor(s / 60))}:${N(String(s % 60).padStart(2, '0'))}`; t.classList.toggle('low', s < 300);
      if (!s) { clearInterval(clock); SB.toast(T('সময় শেষ। কলম রাখো।', 'Time is up. Put your pen down.')); hand(); }
    };
    const hand = () => { clearInterval(clock); run.phase = 'mark'; save(run); mark(run); };
    count(); tick(); clock = setInterval(tick, 1000); scrollTo(0, 0);
    $('#app').oninput = e => { const i = e.target.dataset.a; if (i === undefined) return; run.ans[i] = e.target.type === 'checkbox' ? e.target.checked : e.target.value.trim(); save(run); count(); };
    $('#app').onclick = e => {
      if (!e.target.closest('#exEnd')) return; const left = run.items.length - done();
      if (left && !sure) { sure = true; $('#exEnd').textContent = T(`${N(left)}টি বাকি। তবু জমা দেব`, `${left} not done. Hand in anyway`); return; }
      hand();
    };
  }

  function mark(run) {
    $('#app').oninput = null; clearInterval(clock); const P = PAPERS[run.id];
    $('#app').innerHTML = `<div class="page lect exam"><div class="ex-top"><b id="exS"></b><span id="exN"></span><button class="btn primary" id="exFin" disabled>${T('ফলাফল দেখো', 'See the result')}</button></div>
      <h1>${T('এবার নম্বর দাও', 'Now mark yourself')}</h1><p class="lead">${T(...P.t)}</p>
      <div class="callout info">${T('পরীক্ষকের চোখে দেখো। বড় প্রশ্নে নম্বর ভাগ করো: সংজ্ঞা, ছবি বা টেবিল, উদাহরণ বা অঙ্ক, শেষ কথা। একটা বাদ গেলে সেটুকু কাটো।', 'Look at it as an examiner would. Split the marks of a long answer: definition, figure or table, example or working, conclusion. Take marks off for a missing part.')}</div>
      ${run.items.map((it, i) => { const { q, kind, s } = BY[it.key]; return `<article class="ex-m" data-i="${i}"><h2 lang="en"><span>${N(i + 1)}</span> ${question(q)}</h2><p class="lx-meta"><span>${s.icon} ${esc(pick(s.title))}</span>${asked(q)}</p>${q.code ? code(q.code) : ''}
        ${it.m === 1 ? `<p class="ex-you"><b>${T('তুমি লিখেছিলে', 'You wrote')}:</b> ${run.ans[i] ? esc(run.ans[i]) : `<span class="muted">${T('কিছু লেখোনি', 'nothing')}</span>`}</p>` : ''}
        ${kind === 'written' ? `<details ${run.got[i] === undefined ? 'open' : ''}><summary>${T('মডেল উত্তর', 'Model answer')}</summary>${answer(q)}</details>` : spoken(q)}
        <div class="ex-g" role="group" aria-label="${T('নম্বর', 'Marks')}"><span>${T('নম্বর', 'Marks')}</span>${SCALE[it.m].map(v => `<button class="chip ${run.got[i] === v ? 'on' : ''}" aria-pressed="${run.got[i] === v}" data-g="${v}">${N(v)}</button>`).join('')}<span>/ ${N(it.m)}</span></div></article>`; }).join('')}</div>`;
    const sum = () => Object.values(run.got).reduce((a, b) => a + b, 0);
    const show = () => { const k = Object.keys(run.got).length; $('#exS').textContent = `${N(sum())}/${N(full(run))}`; $('#exN').textContent = `${N(k)}/${N(run.items.length)} ${T('দেখা হয়েছে', 'marked')}`; $('#exFin').disabled = k < run.items.length; };
    show(); scrollTo(0, 0);
    $('#app').onclick = e => {
      const b = e.target.closest('[data-g]');
      if (b) { const a = b.closest('.ex-m'), i = +a.dataset.i; run.got[i] = +b.dataset.g; save(run); $$('[data-g]', a).forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); return show(); }
      if (e.target.closest('#exFin')) finish(run, sum());
    };
  }

  function finish(run, got) {
    const of = full(run), pct = Math.round(got * 100 / of), d = new Date(), by = {};
    run.items.forEach((it, i) => { const s = BY[it.key].s, x = by[s.id] = by[s.id] || { s, got: 0, of: 0 }; x.got += run.got[i]; x.of += it.m; grade(it.key, run.got[i] >= it.m * .8 ? 'ok' : 'no'); });
    store.set(HIST, [{ d: `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`, id: run.id, got, of }, ...store.get(HIST, [])].slice(0, 12)); store.set(RUN, null);
    const rows = Object.values(by).sort((a, b) => a.got / a.of - b.got / b.of), weak = run.items.filter((it, i) => run.got[i] < it.m * .8).length;
    $('#app').innerHTML = `<div class="page lect exam">${crumb()}<h1>${T('ফলাফল', 'Result')}</h1><p class="sim-score">${N(got)}/${N(of)}</p>
      <p>${N(pct)}%। ${pct >= 80 ? T('দারুণ। এবার আরেকটা ধাঁচের পেপার দাও।', 'Very good. Try a different type of paper next.') : pct >= 50 ? T('ভিত ঠিক আছে। নিচের দুর্বল বিষয়গুলো আগে ধরো।', 'The base is there. Start with the weak subjects below.') : T('চিন্তা নেই, কোথায় ফাঁক সেটা এখন জানো। ওপরের বিষয়টা দিয়ে শুরু করো।', 'Do not worry: now you know where the gaps are. Start with the first subject below.')}${weak ? ' ' + T(`${N(weak)}টি প্রশ্ন রিভিউতে জমা হলো।`, `${weak} questions went to Review.`) : ''}</p>
      <div class="lx-tb"><table><thead><tr><th>${T('বিষয়', 'Subject')}</th><th>${T('নম্বর', 'Score')}</th></tr></thead><tbody>${rows.map(x => `<tr><td><a href="#/lecturer/${x.s.id}">${x.s.icon} ${esc(pick(x.s.title))}</a></td><td>${N(x.got)}/${N(x.of)}</td></tr>`).join('')}</tbody></table></div>
      <div class="toolbar"><button class="btn primary" id="exNew">${T('আরেকটা পরীক্ষা', 'Another exam')}</button><a class="btn" href="#/review">${T('রিভিউ', 'Review')}</a></div></div>`;
    scrollTo(0, 0); $('#app').onclick = e => { if (e.target.closest('#exNew')) setup(); };
  }

  SB.lecturer.sub.exam = () => {
    SB.context = { where: 'written mock exam' }; clearInterval(clock); $('#app').oninput = null;
    const run = store.get(RUN, null);
    if (run && run.items && run.items.every(i => BY[i.key])) return run.phase === 'mark' ? mark(run) : write(run);
    setup();
  };
  SB.lecturer.exam = { build, PAPERS };
})();
