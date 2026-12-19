/* মেনু: ৫টি ভাগ (মোবাইলে নিচের বার), "কোথা থেকে শুরু করব" পরিকল্পনা, আর পরীক্ষার আগের রাতের রিভিশন শিট */
(function () {
  'use strict';
  const { $, $$, esc, store, n, pick, state } = SB;
  const EN = () => I18N.lang === 'en';
  const T = (bn, en) => (EN() ? en : bn);
  const N = v => (EN() ? String(v) : n(v));

  // ═══════════ মেনু ═══════════
  // [data-nav, ঠিকানা, আইকন, নাম[bn,en], ছোট বর্ণনা[bn,en]]
  const GROUPS = [
    ['learn', '📘', ['শিখুন', 'Learn'], [
      ['learn', '#/learn/intro', '📘', ['লেসন', 'Lessons'], ['শুরু থেকে অ্যাডভান্সড', 'From zero to advanced']],
      ['see', '#/see', '🎬', ['চোখে দেখো', 'See it happen'], ['ছোট অ্যানিমেটেড গল্প', 'Short animated stories']],
      ['theory', '#/theory', '🏛️', ['DBMS তত্ত্ব', 'DBMS theory'], ['পরীক্ষার তত্ত্ব ও MCQ', 'Exam theory and MCQs']],
      ['cheatsheet', '#/cheatsheet', '📄', ['চিটশিট', 'Cheatsheet'], ['সব সিনট্যাক্স এক পেজে', 'All the syntax on one page']]]],
    ['practice', '✍️', ['অনুশীলন', 'Practice'], [
      ['practice', '#/practice', '🎯', ['টপিক ধরে অনুশীলন', 'Practice by topic'], ['প্রতি টপিকে ১০টি প্রশ্ন', '10 questions per topic']],
      ['challenges', '#/challenges', '🏆', ['চ্যালেঞ্জ', 'Challenges'], ['১০০টি ইন্টারভিউ সমস্যা', '100 interview problems']],
      ['debug', '#/debug', '🐞', ['ভুল খুঁজে ঠিক করো', 'Find the bug'], ['ভুল কুয়েরি সারাও', 'Repair broken queries']],
      ['read', '#/read', '👓', ['কুয়েরি পড়ো', 'Read the query'], ['না চালিয়ে ফল বলো', 'Predict without running']],
      ['cases', '#/cases', '🗂️', ['কেস স্টাডি', 'Case studies'], ['বাস্তবের মতো রিপোর্ট', 'Realistic reports']]]],
    ['exam', '💼', ['পরীক্ষা', 'Exams'], [
      ['jobprep', '#/jobprep', '💼', ['চাকরি প্রস্তুতি', 'Job prep'], ['ব্যাংক, BPSC-র SQL প্রশ্ন', 'SQL for bank and BPSC']],
      ['lecturer', '#/lecturer', '🎓', ['CSE লেকচারার', 'CSE lecturer'], ['সব বিষয়ের লিখিত ও ভাইভা', 'Written and viva, all subjects']],
      ['mock', '#/mock', '📝', ['মক টেস্ট', 'Mock test'], ['সময় ধরে পরীক্ষা', 'Timed exam']],
      ['cards', '#/cards', '🃏', ['ফ্ল্যাশকার্ড', 'Flashcards'], ['শেখা জিনিস মনে রাখো', 'Keep it in memory']],
      ['revise', '#/revise', '🌙', ['আগের রাতের রিভিশন', 'Night-before revision'], ['সব মূল কথা এক পেজে', 'Every key point on one page']]]],
    ['tools', '🛠️', ['টুলস', 'Tools'], [
      ['playground', '#/playground', '▶️', ['প্লেগ্রাউন্ড', 'Playground'], ['নিজের মতো কুয়েরি চালাও', 'Run any query']],
      ['explain', '#/explain', '🧠', ['ব্যাখ্যা', 'Explain'], ['যেকোনো কুয়েরি বোঝাও', 'Explain any query']],
      ['visualize', '#/visualize', '🔍', ['ভিজুয়ালাইজার', 'Visualizer'], ['নিজের কুয়েরির অ্যানিমেশন', 'Animate your own query']],
      ['lab', '#/lab', '🧪', ['অ্যালগরিদম ল্যাব', 'Algorithm lab'], ['গ্রাফ, গাছ, subnet, scheduling', 'Graphs, trees, subnets, scheduling']],
      ['database', '#/database', '🗄️', ['ডেটাবেস', 'Database'], ['টেবিল ও ER ডায়াগ্রাম', 'Tables and ER diagram']]]],
    ['me', '📈', ['অগ্রগতি', 'Progress'], [
      ['path', '#/path', '🧭', ['আমার পরিকল্পনা', 'My plan'], ['আজ কী পড়ব', 'What to study today']],
      ['review', '#/review', '🔁', ['রিভিউ', 'Review'], ['ভুলগুলো আবার', 'Your mistakes again']],
      ['profile', '#/profile', '🏅', ['প্রোফাইল', 'Profile'], ['XP, ব্যাজ, সার্টিফিকেট', 'XP, badges, certificate']],
      ['print', '#/print', '🖨️', ['প্রিন্ট / PDF', 'Print / PDF'], ['প্রশ্নব্যাংক নামাও', 'Save the question banks']]]]
  ];
  let active = '';
  const bar = () => $('.topnav');
  function closeMenus() { $$('.ng.open').forEach(g => { g.classList.remove('open'); $('.ng-b', g).setAttribute('aria-expanded', 'false'); }); }
  function drawBar() {
    bar().innerHTML = GROUPS.map(([id, ic, name, links]) => `<div class="ng" data-g="${id}"><button class="ng-b" type="button" aria-expanded="false" aria-controls="ng-${id}"><span class="ng-i" aria-hidden="true">${ic}</span><span class="ng-t">${esc(T(...name))}</span></button>
      <div class="ng-m" id="ng-${id}">${links.map(([nav, href, i, nm, d]) => `<a href="${href}" data-nav="${nav}"><span class="ng-i" aria-hidden="true">${i}</span><span><b>${esc(T(...nm))}</b><small>${esc(T(...d))}</small></span></a>`).join('')}</div></div>`).join('');
    setActive(active); badge();
  }
  function setActive(name) {
    active = name;
    $$('a', bar()).forEach(a => { const on = a.dataset.nav === name; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('.ng', bar()).forEach(g => g.classList.toggle('has', !!$('a.active', g)));
  }
  function badge() {
    const d = SB.SQL && SB.review ? SB.review.dueCount() : 0;
    $$('.nav-count', bar()).forEach(x => x.remove()); if (!d) return;
    const h = `<span class="nav-count">${N(d)}</span>`;
    $('a[data-nav="review"] b', bar()).insertAdjacentHTML('beforeend', ' ' + h); $('[data-g="me"] .ng-t', bar()).insertAdjacentHTML('beforeend', ' ' + h);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.ng-b'), open = b && !b.parentNode.classList.contains('open');
    if (b || !e.target.closest('.ng-m') || e.target.closest('.ng-m a')) closeMenus();
    if (open) { b.parentNode.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const g = $('.ng.open'); if (g) { closeMenus(); $('.ng-b', g).focus(); } } });
  SB.nav = { draw: drawBar, setActive, badge };

  // ═══════════ পরিকল্পনা ═══════════
  const LEVELS = [
    ['new', '🌱', ['একদম নতুন', 'Completely new'], ['SQL আগে কখনো লিখিনি', 'I have never written SQL'], ['প্রথম দিন থেকে, একটা করে ধারণা', 'From day one, one idea at a time']],
    ['some', '🌿', ['কিছুটা জানি', 'I know the basics'], ['SELECT, WHERE পারি', 'I can use SELECT and WHERE'], ['JOIN থেকে window, transaction পর্যন্ত', 'From JOIN to windows and transactions']],
    ['job', '💼', ['চাকরির প্রস্তুতি', 'Preparing for a job'], ['ব্যাংক, BPSC, লেকচারার পরীক্ষা', 'Bank, BPSC or lecturer exams'], ['SQL, তত্ত্ব আর পরীক্ষার প্রশ্ন একসাথে', 'SQL, theory and exam questions together']]
  ];
  const three = id => [['see', id], ['ex', id], ['card', id]];
  const PLANS = {
    new: ['intro', 'select', 'where-num', 'where-text', 'order', 'null', 'expressions', 'aggregates', 'group-by', 'join', 'outer-join', 'case', 'exec-order', 'subqueries', 'insert', 'update', 'delete', 'create'].map(three),
    some: ['exec-order', 'join', 'outer-join', 'group-by', 'self-cross-join', 'subqueries', 'set-ops', 'cte', 'window', 'window-adv', 'transactions', 'index-view', 'optimization', 'security'].map(three),
    job: [['where-text', 'filter', 'intro'], ['join', 'join', 'keys'], ['outer-join', 'keys', 'er'], ['group-by', 'agg', 'algebra'], ['subqueries', 'nth', 'normal'], ['window', 'dup', 'txn'], ['create', 'ddl', 'concurrency'], ['index-view', 'norm', 'index'], ['security', 'security', 'plsql'], ['null', 'output', null]]
      .map(([l, c, th]) => [['see', l], ['job', c], th ? ['th', th] : ['see', 'triggers']]).concat([[['revise'], ['mock'], ['see', 'th-concurrency']]])
  };
  const jobIn = c => JOB_QUESTIONS.filter(q => q.cat === c);
  // প্রতিটি কাজ: { icon, text, href, done, note }
  function task([k, id]) {
    const name = id && SB.cards.titleOf(id);
    if (k === 'see') return { icon: '🎬', text: T(`দেখো: ${name}`, `Watch: ${name}`), href: '#/see/' + id, done: !!SB.storySeen[id] };
    if (k === 'ex') { const l = LESSONS.find(x => x.id === id), p = state.progress[id] || {}, ex = l.exercises.length; const got = ex ? Object.keys(p.ex || {}).length : Object.keys(p.quiz || {}).length, all = ex || l.quiz.length; return { icon: '✍️', text: ex ? T(`নিজে লেখো: ${name}`, `Write it: ${name}`) : T(`কুইজ দাও: ${name}`, `Take the quiz: ${name}`), href: '#/learn/' + id, done: SB.lessonStatus(l) === 'done', note: `${N(got)}/${N(all)}` }; }
    if (k === 'card') return { icon: '🃏', text: T('মনে আছে? ', 'Remember? ') + pick(window.MEMO[id].ask).replace(/[`*]/g, ''), href: '#/cards/' + id, done: !!SB.cards.state[id] };
    if (k === 'th') { const tp = SB.theory.TOPICS.find(x => x.id === id), got = Object.keys(SB.theory.state[id] || {}).length; return { icon: '🏛️', text: T(`তত্ত্ব ও MCQ: ${pick(tp.title)}`, `Theory and MCQs: ${pick(tp.title)}`), href: '#/theory/' + id, done: got >= tp.quiz.length, note: `${N(got)}/${N(tp.quiz.length)}` }; }
    if (k === 'job') { const qs = jobIn(id), need = Math.min(5, qs.length), got = Math.min(need, qs.filter(q => (state.jobprep[q.id] || {}).solved).length), c = JOB_CATS.find(x => x.id === id); return { icon: '💼', text: T(`পরীক্ষার প্রশ্ন: ${pick(c)}`, `Exam questions: ${pick(c)}`), href: '#/jobprep?cat=' + id, done: got >= need, note: `${N(got)}/${N(need)}` }; }
    if (k === 'revise') return { icon: '🌙', text: T('রিভিশন শিট পড়ো', 'Read the revision sheet'), href: '#/revise', done: !!SB.storySeen.revise };
    return { icon: '📝', text: T('একটা মক টেস্ট দাও', 'Take a mock test'), href: '#/mock', done: store.get('sqlbn-mock-history', []).length > 0 };
  }
  const level = () => { const v = store.get('sqlbn-path', null); return v && PLANS[v] ? v : null; };
  function plan() {
    const lv = level(); if (!lv) return null;
    const days = PLANS[lv].map(d => d.map(task)); const cur = days.findIndex(d => d.some(x => !x.done));
    return { lv, days, cur: cur < 0 ? days.length : cur, info: LEVELS.find(x => x[0] === lv) };
  }
  const chooser = () => `<div class="pt-ask"><h2>${T('কোথা থেকে শুরু করবে?', 'Where would you like to start?')}</h2><p class="muted">${T('একটা বেছে নাও। প্রতিদিন কী পড়তে হবে আমরা বলে দেব। পরে যেকোনো সময় বদলানো যায়।', 'Pick one and we will tell you what to do each day. You can change it any time.')}</p>
    <div class="pt-levels">${LEVELS.map(([id, ic, nm, who, what]) => `<button type="button" data-level="${id}"><span class="pt-ic">${ic}</span><b>${esc(T(...nm))}</b><span>${esc(T(...who))}</span><small>${esc(T(...what))}</small></button>`).join('')}</div></div>`;
  const taskRow = x => `<li class="${x.done ? 'done' : ''}"><a href="${x.href}"><span class="pt-chk" aria-hidden="true">${x.done ? '✓' : x.icon}</span><span>${esc(x.text)}</span>${x.note && !x.done ? `<small>${x.note}</small>` : ''}${x.done ? `<span class="sr">${T('শেষ', 'done')}</span>` : ''}</a></li>`;
  function todayHTML(p) {
    if (p.cur >= p.days.length) return `<div class="pt-today"><h2>🎉 ${T('পুরো পরিকল্পনা শেষ!', 'You finished the whole plan!')}</h2><p>${T('এবার মক টেস্ট দাও, অথবা নতুন একটা পরিকল্পনা নাও।', 'Take a mock test now, or pick a new plan.')}</p><div class="toolbar"><a class="btn primary" href="#/mock">📝 ${T('মক টেস্ট', 'Mock test')}</a><a class="btn" href="#/path">${T('পরিকল্পনা', 'My plan')}</a></div></div>`;
    const d = p.days[p.cur], next = d.find(x => !x.done), due = SB.review.dueCount();
    return `<div class="pt-today"><div class="pt-top"><h2>🧭 ${T('তোমার আজকের কাজ', "Today's plan")}</h2><a href="#/path">${T(`ধাপ ${N(p.cur + 1)}/${N(p.days.length)}`, `Step ${p.cur + 1} of ${p.days.length}`)}</a></div>
      <div class="pbar"><span style="width:${p.cur * 100 / p.days.length}%"></span></div>
      <ol class="pt-tasks">${d.map(taskRow).join('')}${due ? taskRow({ icon: '🔁', text: T(`পুরোনো ভুল আবার: ${N(due)}টি`, `Old mistakes again: ${due}`), href: '#/review' }) : ''}</ol>
      <a class="btn primary" href="${next.href}">${d.some(x => x.done) ? T('চালিয়ে যাও →', 'Continue →') : T('শুরু করো →', 'Start →')}</a></div>`;
  }
  SB.renderPathCard = host => {
    if (!host) return; const p = plan(); host.innerHTML = p ? todayHTML(p) : chooser();
    host.onclick = e => { const b = e.target.closest('[data-level]'); if (!b) return; store.set('sqlbn-path', b.dataset.level); SB.renderPathCard(host); SB.save('path'); };
  };
  SB.pages = SB.pages || {};
  SB.pages.path = () => {
    SB.context = { where: 'study plan' }; const p = plan();
    $('#app').innerHTML = `<div class="page path-page"><h1>🧭 ${T('আমার পরিকল্পনা', 'My plan')}</h1>${p ? `<p class="lead">${p.info[1]} ${esc(T(...p.info[2]))}: ${esc(T(...p.info[4]))}</p><div id="ptCard">${todayHTML(p)}</div>
      <h2>${T('পুরো পথ', 'The whole path')}</h2><ol class="pt-days">${p.days.map((d, i) => { const k = d.filter(x => x.done).length; return `<li class="${k === d.length ? 'done' : i === p.cur ? 'cur' : ''}"><details ${i === p.cur ? 'open' : ''}><summary><b>${T(`ধাপ ${N(i + 1)}`, `Step ${i + 1}`)}</b> ${esc(d[0].text.replace(/^[^:]+: /, ''))}<small>${N(k)}/${N(d.length)}</small></summary><ol class="pt-tasks">${d.map(taskRow).join('')}</ol></details></li>`; }).join('')}</ol>
      <details class="pt-change"><summary>${T('পরিকল্পনা বদলাও', 'Change my plan')}</summary><p class="muted small">${T('করা কাজ হারাবে না।', 'Nothing you have done is lost.')}</p>${chooser()}</details>` : chooser()}</div>`;
    $('#app').onclick = e => { const b = e.target.closest('[data-level]'); if (b) { store.set('sqlbn-path', b.dataset.level); SB.save('path'); SB.pages.path(); window.scrollTo(0, 0); } };
  };

  // ═══════════ 🌙 পরীক্ষার আগের রাতের রিভিশন ═══════════
  SB.pages.revise = () => {
    SB.context = { where: 'revision sheet' };
    if (!SB.storySeen.revise) { SB.storySeen.revise = 1; store.set('sqlbn-seen', SB.storySeen); SB.save('seen'); }
    const { titleOf, rich, readLink } = SB.cards, ids = SB.cards.ids(); const v = store.get('sqlbn-revise', { part: 'all', show: 'full' });
    const list = ids.filter(id => v.part === 'all' || (v.part === 'theory') === /^th-/.test(id));
    const chips = (key, o) => o.map(([k, l]) => `<button class="chip ${v[key] === k ? 'on' : ''}" data-rv="${key}:${k}">${l}</button>`).join('');
    const forgot = id => SB.cards.state[id] === 'no';
    const item = id => { const m = window.MEMO[id], h = `<h3>${forgot(id) ? '<span class="rv-f" title="' + T('ফ্ল্যাশকার্ডে ভুলে গিয়েছিলে', 'You forgot this flashcard') + '">●</span> ' : ''}<a href="${readLink(id)}">${esc(titleOf(id))}</a></h3>`;
      const def = `<p class="rv-d">${rich(pick(m.def))}</p>`, trick = `<p>🧠 ${rich(pick(m.trick))}</p>`, trap = `<p class="rv-t"><b>${T('ফাঁদ:', 'Trap:')}</b> ${rich(pick(m.trap))}</p>`, say = `<p class="rv-s" lang="en">“${esc(m.say)}”</p>`;
      if (v.show === 'trap') return `<section class="rv">${h}${trap}</section>`;
      if (v.show === 'say') return `<section class="rv">${h}${say}</section>`;
      if (v.show === 'test') return `<section class="rv"><details><summary>${rich(pick(m.ask))}</summary>${def}${trick}${say}</details></section>`;
      return `<section class="rv">${h}${def}${trick}${trap}${say}</section>`; };
    const block = (title, xs) => (xs.length ? `<h2>${title}</h2><div class="rv-grid">${xs.map(item).join('')}</div>` : '');
    const must = [[T('কুয়েরি চলার ক্রম', 'Order of execution'), 'FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT'],
      [T('N-তম সর্বোচ্চ বেতন', 'Nth highest salary'), 'SELECT DISTINCT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET N-1;'],
      [T('ডুপ্লিকেট খোঁজা', 'Find duplicates'), 'SELECT email, COUNT(*) FROM t GROUP BY email HAVING COUNT(*) > 1;'],
      [T('যার মিল নেই', 'Rows with no match'), 'SELECT a.* FROM a LEFT JOIN b ON b.a_id = a.id WHERE b.a_id IS NULL;'],
      [T('প্রতি দলের সেরা', 'Top row per group'), 'ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) = 1'],
      [T('কমান্ডের ভাগ', 'Command groups'), 'DDL: CREATE ALTER DROP TRUNCATE | DML: INSERT UPDATE DELETE | DCL: GRANT REVOKE | TCL: COMMIT ROLLBACK SAVEPOINT']];
    $('#app').innerHTML = `<div class="page print-page rv-page"><div class="no-print"><h1>🌙 ${T('পরীক্ষার আগের রাতের রিভিশন', 'Night-before revision')}</h1>
      <p class="lead">${T(`${N(ids.length)}টি টপিকের মূল কথা, ফাঁদ আর ভাইভার উত্তর এক পেজে। নতুন কিছু শেখার জন্য নয়, যা জানো তা ঝালিয়ে নেওয়ার জন্য।`, `The key point, the trap and the interview answer for ${ids.length} topics on one page. Not for learning something new, but for refreshing what you know.`)}</p>
      <div class="filter-row">${chips('show', [['full', T('সব', 'Everything')], ['trap', T('শুধু ফাঁদ', 'Traps only')], ['say', T('ভাইভার উত্তর', 'Interview answers')], ['test', T('নিজেকে যাচাই', 'Test yourself')]])}<span class="spacer"></span>${chips('part', [['all', T('SQL + তত্ত্ব', 'SQL + theory')], ['sql', 'SQL'], ['theory', T('তত্ত্ব', 'Theory')]])}<button class="btn sm primary" id="rvPrint">🖨 ${T('প্রিন্ট / PDF', 'Print / PDF')}</button></div></div>
      <div class="print-doc"><h1>${T('SQL ও DBMS: এক পেজে রিভিশন', 'SQL and DBMS: one-page revision')}</h1>
      ${v.show === 'test' ? '' : `<table class="rv-must"><caption>${T('এগুলো মুখস্থ', 'Know these by heart')}</caption><tbody>${must.map(([a, b]) => `<tr><th>${esc(a)}</th><td><code>${esc(b)}</code></td></tr>`).join('')}</tbody></table>`}
      ${block('SQL', list.filter(x => !/^th-/.test(x)))}${block(T('DBMS তত্ত্ব', 'DBMS theory'), list.filter(x => /^th-/.test(x)))}<p class="pr-foot">SQL Pathshala</p></div></div>`;
    $('#app').onclick = e => { const b = e.target.closest('[data-rv]'); if (b) { const [k, x] = b.dataset.rv.split(':'); v[k] = x; store.set('sqlbn-revise', v); const y = window.scrollY; SB.pages.revise(); window.scrollTo(0, y); } if (e.target.id === 'rvPrint') window.print(); };
  };
})();
