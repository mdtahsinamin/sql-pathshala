/* 🎬 নিজের কুয়েরির অ্যানিমেশন: যেকোনো সাধারণ SELECT (এক বা দুই টেবিল) থেকে নিজে গল্প বানায়, story.js-এর প্লেয়ারে চলে */
(function () {
  'use strict';
  const { $, esc, store, n } = SB;
  const T = (bn, en) => (I18N.lang === 'en' ? en : bn);
  const MAX = 40; // এর বেশি রো চোখে ধরে না
  const KW = '(?!(?:LEFT|RIGHT|FULL|INNER|CROSS|NATURAL|JOIN|ON|USING|AS)\\b)';
  const SRC = `["\`]?(\\w+)["\`]?(?:\\s+(?:AS\\s+)?${KW}(\\w+))?`;
  const FROM = new RegExp(`^\\s*${SRC}\\s*(?:(?:(LEFT|RIGHT|FULL|INNER|CROSS)\\s+(?:OUTER\\s+)?)?JOIN\\s+${SRC}\\s*((?:ON|USING)\\b[\\s\\S]*)?)?$`, 'i');

  function make(sql, db) {
    const no = (bn, en) => ({ error: T(bn, en) });
    const c = SB.parseSelect(sql);
    if (c.error || !c.from) return no('এই ধরনের কুয়েরির অ্যানিমেশন এখনো হয় না', 'This kind of query cannot be animated yet');
    const f = c.from.match(FROM);
    if (!f || (f[6] && /\bJOIN\b/i.test(f[6]))) return no('অ্যানিমেশন আপাতত সর্বোচ্চ দুই টেবিলের JOIN পর্যন্ত চলে', 'For now animation works for up to two joined tables');
    const run = q => { const r = db.exec(q); return r.length ? r[r.length - 1] : { columns: [], values: [] }; };
    const kinds = Object.fromEntries(run("SELECT lower(name), type FROM sqlite_master WHERE type IN ('table','view')").values);
    const tabs = [{ t: f[1], a: f[2] || f[1] }]; if (f[4]) tabs.push({ t: f[4], a: f[5] || f[4] });
    if (tabs.some(x => kinds[x.t.toLowerCase()] !== 'table')) return no('FROM-এ সরাসরি টেবিল থাকলে তবেই অ্যানিমেশন হয়', 'Animation needs real tables in FROM');
    if (tabs.some(x => run(`SELECT COUNT(*) FROM "${x.t}"`).values[0][0] > MAX) || run(`SELECT COUNT(*) FROM ${c.from}`).values[0][0] > 60) return no('এত বেশি রো একসাথে দেখালে বোঝা যায় না', 'Too many rows to follow on screen');

    // প্রতিটি টেবিলের দরকারি কলাম: কুয়েরিতে যেগুলোর নাম আছে, সাথে চেনার মতো একটা
    const words = new Set(sql.toLowerCase().match(/\w+/g));
    tabs.forEach((x, i) => {
      const all = run(`PRAGMA table_info("${x.t}")`).values.map(v => v[1]); let cols = all.filter(k => words.has(k.toLowerCase()));
      const face = all.find(k => /name|title/i.test(k)); if (face && !cols.includes(face)) cols.push(face);
      for (const k of all) { if (cols.length >= 3) break; if (!cols.includes(k)) cols.push(k); }
      cols = all.filter(k => cols.includes(k)).slice(0, 5);
      x.id = 't' + i; x.src = { id: x.id, title: x.a === x.t ? x.t : `${x.t} ${x.a}`, sql: `SELECT rowid, ${cols.map(k => `"${k}"`).join(', ')} FROM "${x.t}"` };
    });
    const lit = ids => (ids.length ? 'VALUES ' + ids.map(v => `(${v})`).join(',') : 'SELECT 0 WHERE 0');
    const W = c.where ? ` WHERE ${c.where}` : '', G = c.groupBy ? ` GROUP BY ${c.groupBy}` : '', H = c.having ? ` HAVING ${c.having}` : '';
    const rid = tabs.map(x => `"${x.a}".rowid`).join(', '), two = tabs.length > 1;
    const pairs = cond => run(`SELECT ${rid} FROM ${c.from}${cond}`).values;
    const keepOf = rows => Object.fromEntries(tabs.map((x, i) => [x.id, lit([...new Set(rows.map(r => r[i]).filter(v => v !== null))])]));
    const linkOf = rows => ({ a: 't0', b: 't1', sql: rows.some(r => r[0] !== null && r[1] !== null) ? 'VALUES ' + rows.filter(r => r[0] !== null && r[1] !== null).map(r => `(${r[0]},${r[1]})`).join(',') : 'SELECT 0, 0 WHERE 0' });

    const steps = [], lines = [];
    const fromLines = c.from.replace(/\s+/g, ' ').replace(/ ((?:(?:LEFT|RIGHT|FULL|INNER|CROSS) (?:OUTER )?)?JOIN )/i, '\n$1');
    const P = (t, s, o) => steps.push({ t: { bn: t[0], en: t[1] }, s: { bn: s[0], en: s[1] }, src: tabs.map(x => x.src), code: lines.join('\n'), ...o });
    const N = v => ({ bn: n(v), en: String(v) });
    const rows0 = pairs('');
    let view = {};
    if (two) {
      lines.push('FROM ' + fromLines.split('\n')[0]);
      P(['দুটো টেবিল খোলা হলো', 'Two tables are opened'], ['এখনো কেউ কারো সাথে জোড়া লাগেনি।', 'Nothing is connected yet.']);
      lines.push(fromLines.split('\n').slice(1).join(' '));
      const kind = (f[3] || 'INNER').toUpperCase(), solo = rows0.filter(r => r.includes(null)).length, j = N(rows0.length);
      view = { keep: keepOf(rows0), link: linkOf(rows0) };
      const extra = kind === 'CROSS' || !f[6] ? ['কোনো শর্ত নেই, তাই সবার সাথে সবার জোড়া।', 'There is no condition, so everyone pairs with everyone.'] : solo ? [`এর ${n(solo)}টিতে অন্য পাশে কেউ নেই, সেখানে NULL বসবে।`, `${solo} of them have nobody on the other side, so NULL goes there.`] : ['যাদের কোনো দাগ নেই তারা বাদ।', 'Rows without a line are dropped.'];
      P(['মিল ধরে জোড়া লাগানো', 'Rows are matched'], [`প্রতিটি দাগ একটি জোড়া। মোট **${j.bn}**টি রো হলো। ${extra[0]}`, `Each line is one pair. That makes **${j.en}** rows. ${extra[1]}`], view);
    } else {
      lines.push('FROM ' + fromLines);
      P(['টেবিলটা খোলা হলো', 'The table is opened'], [`**${n(rows0.length)}**টি রো সামনে এল। SELECT আগে লিখলেও কাজ শুরু হয় FROM থেকে।`, `**${rows0.length}** rows are on the table. You write SELECT first, but work begins at FROM.`]);
    }
    let rows = rows0;
    if (c.where) {
      rows = pairs(W); lines.push('WHERE ' + c.where.replace(/\s+/g, ' ')); view = { keep: keepOf(rows), ...(two ? { link: linkOf(rows) } : {}) };
      P(['শর্ত না মিললে বাদ', 'Rows that fail the test leave'], [`প্রতিটি ${two ? 'জোড়াকে' : 'রো-কে'} শর্তটা জিজ্ঞেস করা হলো। **${n(rows0.length)}**টির মধ্যে টিকল **${n(rows.length)}**টি।`, `Each ${two ? 'pair' : 'row'} was asked the question. **${rows.length}** of **${rows0.length}** stayed.`], view);
    }
    if (c.groupBy) {
      const items = c.groupBy.split(/,(?![^(]*\))/).map(g => { g = g.trim(); const it = /^\d+$/.test(g) ? c.items[+g - 1] : c.items.find(x => x.alias && x.alias.toLowerCase() === g.toLowerCase()); return it ? it.expr : g; });
      const key = items.map(g => `quote(${g})`).join(" || '|' || "); const g = run(`SELECT "${tabs[0].a}".rowid, ${key} FROM ${c.from}${W}`).values;
      const of = new Map(); let clean = true; g.forEach(([r, k]) => { if (r === null) return; if (of.has(r) && of.get(r) !== k) clean = false; of.set(r, k); });
      const groups = new Set(g.map(r => r[1])).size, color = clean && of.size ? { groupBy: 'VALUES ' + [...of].map(([r, k]) => `(${r},'${String(k).replace(/'/g, "''")}')`).join(',') } : {};
      lines.push('GROUP BY ' + c.groupBy.replace(/\s+/g, ' ')); view = { ...view, ...color };
      P(['একই মান এক ঝুড়িতে', 'Equal values share a basket'], [`**${n(groups)}**টি ঝুড়ি হলো।${clean ? ' একই রঙ মানে একই ঝুড়ি।' : ''} এরপর প্রতি ঝুড়ি থেকে একটাই রো বেরোবে।`, `That makes **${groups}** baskets.${clean ? ' Same colour, same basket.' : ''} Each basket will give one row.`], view);
      if (c.having) {
        const ok = new Set(run(`SELECT ${key} FROM ${c.from}${W}${G}${H}`).values.map(r => r[0])); const stay = pairs(W).filter((_, i) => ok.has(g[i][1]));
        lines.push('HAVING ' + c.having.replace(/\s+/g, ' ')); view = { ...view, keep: keepOf(stay), ...(two ? { link: linkOf(stay) } : {}) };
        P(['কিছু ঝুড়ি বাদ', 'Some baskets are thrown out'], [`HAVING পুরো ঝুড়ির ওপর শর্ত দেখে। **${n(groups)}**টির মধ্যে টিকল **${n(ok.size)}**টি।`, `HAVING tests whole baskets. **${ok.size}** of **${groups}** stayed.`], view);
      }
    }
    const tail = []; const full = () => [`SELECT ${c.distinct ? 'DISTINCT ' : ''}${c.selectBody.replace(/\s+/g, ' ')}`, ...lines, ...tail].join('\n');
    const body = (d, t) => `SELECT ${d ? 'DISTINCT ' : ''}${c.selectBody} FROM ${c.from}${W}${G}${H}${t}`;
    const first = run(body(false, '')), agg = !c.groupBy && first.values.length === 1 && rows.length !== 1;
    if (first.values.length > MAX) return no('ফলাফলে এত বেশি রো যে চোখে ধরে না', 'The result has too many rows to follow');
    P(['এবার SELECT', 'Now SELECT'], agg ? ['সব রো মিলে একটাই উত্তর, তাই এক রো।', 'All the rows together give one answer, so one row.'] : c.groupBy ? ['প্রতি ঝুড়ি থেকে একটি রো, হিসাবসহ।', 'One row per basket, with its totals.'] : ['টিকে যাওয়া রো থেকে শুধু চাওয়া কলামগুলো।', 'Only the columns you asked for, from the rows that stayed.'], { ...view, code: full(), sql: body(false, ''), guess: 1 });
    if (c.distinct) P(['ডুপ্লিকেট বাদ', 'Duplicates go'], ['হুবহু একই রো একবারই থাকল।', 'Identical rows are kept once.'], { ...view, code: full(), sql: body(true, '') });
    let t = '';
    if (c.orderBy) { t = ` ORDER BY ${c.orderBy}`; tail.push('ORDER BY ' + c.orderBy.replace(/\s+/g, ' ')); P(['সাজানো হলো', 'Sorted'], ['রো কমেনি, শুধু জায়গা বদলেছে।', 'No rows were lost; they only changed places.'], { ...view, code: full(), sql: body(c.distinct, t) }); }
    if (c.limit) { t += ` LIMIT ${c.limit}`; tail.push('LIMIT ' + c.limit); P(['শেষে কেটে নেওয়া', 'Finally, cut'], [c.orderBy ? 'সাজানোর পর যেটুকু চাওয়া হয়েছে শুধু সেটুকু।' : 'ORDER BY নেই, তাই কোন রোগুলো আসবে তার নিশ্চয়তা নেই।', c.orderBy ? 'After sorting, only the part you asked for.' : 'There is no ORDER BY, so which rows you get is not guaranteed.'], { ...view, code: full(), sql: body(c.distinct, t) }); }
    return { steps, db };
  }
  SB.queryStory = make;

  // ভিজুয়ালাইজারের ওপরে দুটো ট্যাব: অ্যানিমেশন / ধাপে ধাপে টেবিল
  const table = SB.renderViz;
  SB.renderViz = function (box, sql, db) {
    const old = box.previousElementSibling; if (old && old.classList.contains('viz-tabs')) old.remove();
    db = db || SB.freshDb();
    const bar = document.createElement('div'); bar.className = 'viz-tabs'; box.before(bar);
    const draw = () => {
      const mode = store.get('sqlbn-viz-mode', 'table');
      bar.innerHTML = [['anim', '🎬 ' + T('অ্যানিমেশন', 'Animation')], ['table', '📋 ' + T('ধাপে ধাপে টেবিল', 'Step-by-step tables')]].map(([k, l]) => `<button type="button" class="chip ${mode === k ? 'on' : ''}" data-vm="${k}" aria-pressed="${mode === k}">${l}</button>`).join('');
      if (mode !== 'anim') return table(box, sql, db);
      let s; try { s = make(sql, db); } catch (e) { return table(box, sql, db); } // ভুল কুয়েরির ব্যাখ্যা টেবিল ভিউ-ই দেয়
      if (s.error) { table(box, sql, db); bar.insertAdjacentHTML('beforeend', `<span class="muted small">${esc(s.error)}${T('। তাই টেবিল দেখানো হচ্ছে।', ', so the tables are shown.')}</span>`); return; }
      box.onclick = box.onkeydown = null; box.innerHTML = '<div></div>';
      if (!SB.renderStory(box.firstChild, s, { title: T('তোমার কুয়েরি', 'Your query'), link: false })) table(box, sql, db);
    };
    bar.onclick = e => { const b = e.target.closest('[data-vm]'); if (b) { e.stopPropagation(); store.set('sqlbn-viz-mode', b.dataset.vm); draw(); } };
    draw();
  };
})();
