// আপডেট ব্যানার, "ভুল জানাও" বাটন, লেখার আকার বাটন
const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
const puppeteer = require('./browser');
const BASE = 'http://127.0.0.1:8765/';
const R = []; const ok = (n, c, x = '') => R.push(`${c ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`);
(async () => {
  const b = await puppeteer.launch({ headless: 'new' });
  const p = await b.newPage(); await p.setViewport({ width: 1366, height: 900 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const wait = ms => new Promise(r => setTimeout(r, ms * (+process.env.WAIT_SCALE || (process.env.CI ? 3 : 1))));
  const go = async (h, sel) => { await p.goto(BASE + h, { waitUntil: 'networkidle0' }); if (sel) await p.waitForSelector(sel, { timeout: 15000 }); };

  // ১. আপডেট ব্যানার
  await go('#/', '.hero');
  await p.evaluate(() => SB.showUpdateBanner());
  ok('update banner shows', /নতুন সংস্করণ/.test(await p.$eval('#updBanner', e => e.textContent)));
  await p.evaluate(() => SB.showUpdateBanner());
  ok('banner not duplicated', (await p.$$('#updBanner')).length === 1);
  await p.screenshot({ path: OUTDIR + '/ux-banner.png' });
  await p.click('#updX'); ok('banner closes', !(await p.$('#updBanner')));

  // ২. ভুল জানাও — window.open ধরে URL পরীক্ষা
  await p.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; });
  await p.evaluate(() => { location.hash = '#/learn/select/practice'; });
  await p.waitForSelector('#practiceSet .ps-card'); await wait(200);
  await p.click('#practiceSet .ps-card:nth-child(1) [data-open]'); await p.waitForSelector('.ps-card.open .pr-editor .CodeMirror', { timeout: 20000 }); await wait(150);
  await p.evaluate(() => SB.activeEditor.setValue('select title, credit from courses'));
  await p.click('#practiceSet .ps-card.open [data-act="report"]'); await wait(100);
  const u = await p.evaluate(() => window.__opened[0] || '');
  const q = new URL(u || 'http://x/');
  ok('report opens GitHub new-issue page', /github\.com\/mdtahsinamin\/sql-pathshala\/issues\/new/.test(u), u.slice(0, 80));
  ok('report title has question id', /px:select:0/.test(q.searchParams.get('title') || ''), q.searchParams.get('title'));
  ok('report body has question + query', /courses/.test(q.searchParams.get('body') || '') && /```sql/.test(q.searchParams.get('body') || ''));
  ok('report body has no device info', !/Mozilla|Windows|Chrome\//.test(q.searchParams.get('body') || ''));
  await p.evaluate(() => { location.hash = '#/learn/join'; }); await p.waitForSelector('[data-report-page]'); await wait(200);
  await p.click('[data-report-page]'); await wait(100);
  ok('lesson page report link', /lesson%3Ajoin|lesson:join/.test(await p.evaluate(() => window.__opened[1] || '')));
  await p.evaluate(() => { location.hash = '#/theory/keys'; }); await p.waitForSelector('[data-report-page]'); await wait(200);
  ok('theory page has report link', !!(await p.$('[data-report-page="theory:keys"]')));

  await p.evaluate(() => SB.toast('x'));
  ok('toast never blocks clicks', await p.$eval('#toast', e => getComputedStyle(e).pointerEvents === 'none'));

  // ৩. লেখার আকার
  await go('#/learn/group-by', '.article');
  const size = () => p.$eval('.article p', e => e.getBoundingClientRect().height);
  const h0 = await size();
  await p.click('#fsBtn'); await wait(100);
  ok('text size → large', await p.evaluate(() => document.documentElement.dataset.fs === 'lg') && (await size()) > h0);
  await p.click('#fsBtn'); await wait(100);
  ok('text size → extra large', await p.evaluate(() => document.documentElement.dataset.fs === 'xl'));
  ok('extra large: no horizontal overflow', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await p.screenshot({ path: OUTDIR + '/ux-xl.png' });
  // এডিটর বড় হয় না (কার্সর ঠিক থাকে)
  ok('editor not zoomed', await p.$eval('.pr-editor .CodeMirror', e => getComputedStyle(e).zoom === '1' || getComputedStyle(e).zoom === 'normal'));
  await p.reload({ waitUntil: 'networkidle0' }); await p.waitForSelector('.article');
  ok('size remembered after reload', await p.evaluate(() => document.documentElement.dataset.fs === 'xl'));
  await p.setViewport({ width: 390, height: 844, isMobile: true }); await p.reload({ waitUntil: 'networkidle0' }); await p.waitForSelector('.article'); await wait(200);
  ok('mobile extra large: no overflow', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), String(await p.evaluate(() => document.documentElement.scrollWidth)));
  await p.click('#fsBtn'); await wait(80); await p.click('#fsBtn'); await wait(80);
  ok('cycles back to normal', await p.evaluate(() => !document.documentElement.dataset.fs));

  // ৪. চওড়া টেবিলে অনুশীলনের কার্ড ডান প্যানেলের নিচে ঢোকে না; বাঁ দিকের তালিকা লুকানো যায়
  const d = await b.newPage(); d.on('pageerror', e => errs.push(e.message));
  for (const [w, fs] of [[1880, ''], [1366, 'xl']]) {
    await d.setViewport({ width: w, height: 850 }); await d.evaluateOnNewDocument(f => { try { if (f) localStorage.setItem('sqlbn-fs', f); else localStorage.removeItem('sqlbn-fs'); } catch (e) { } }, fs);
    await d.goto(BASE + '#/learn/where-num/practice', { waitUntil: 'networkidle0' }); await d.waitForSelector('#practiceSet .ps-card');
    const k = await d.evaluate(() => { for (const c of document.querySelectorAll('#practiceSet .ps-card')) { c.querySelector('[data-open]').click(); const t = [...c.querySelectorAll('button, .nt-tbl')].find(x => /^\s*emp\b/.test(x.textContent)); if (t) { t.click(); return 1; } } return 0; });
    await d.waitForSelector('.ps-card.open .result-table', { timeout: 15000 }); await wait(200);
    const r = await d.evaluate(() => { const c = document.querySelector('.ps-card.open').getBoundingClientRect(), a = document.querySelector('.article').getBoundingClientRect(), ws = document.querySelector('#workspace').getBoundingClientRect(), t = document.querySelector('.ps-card.open .result-table-wrap'); return { inside: c.right <= Math.min(a.right, ws.left) + 1, scrolls: t.scrollWidth > t.clientWidth, cw: Math.round(c.width), aw: Math.round(a.width) }; });
    ok(`${w}px ${fs || 'normal'}: a wide table stays inside its card and scrolls`, k && r.inside, JSON.stringify(r));
  }
  await d.evaluate(() => localStorage.removeItem('sqlbn-fs')); await d.setViewport({ width: 1366, height: 850 }); await d.reload({ waitUntil: 'networkidle0' }); await d.waitForSelector('.article');
  const side = () => d.evaluate(() => ({ shown: getComputedStyle(document.querySelector('#sidebar')).display !== 'none', left: Math.round(document.querySelector('#app').getBoundingClientRect().left), exp: document.querySelector('#menuBtn').getAttribute('aria-expanded'), btn: getComputedStyle(document.querySelector('#menuBtn')).display !== 'none' }));
  let st = await side(); ok('lesson list shown, with a button to hide it', st.shown && st.left === 290 && st.exp === 'true' && st.btn, JSON.stringify(st));
  await d.$eval('#sideHide', e => e.click()); await wait(100); st = await side();
  ok('« hides the list and the lesson uses the full width', !st.shown && st.left === 0 && st.exp === 'false', JSON.stringify(st));
  await d.screenshot({ path: OUTDIR + '/ux-side-hidden.png' });
  await d.reload({ waitUntil: 'networkidle0' }); await d.waitForSelector('.article'); st = await side();
  ok('hidden list remembered after reload', !st.shown && st.left === 0, JSON.stringify(st));
  await d.$eval('#menuBtn', e => e.click()); await wait(100); st = await side();
  ok('☰ brings the list back', st.shown && st.left === 290 && st.exp === 'true', JSON.stringify(st));
  await d.$eval('#menuBtn', e => e.click()); await d.goto(BASE + '#/lecturer', { waitUntil: 'networkidle0' }); await d.waitForSelector('.hot');
  ok('pages without the list do not show ☰ on a desktop', await d.$eval('#menuBtn', e => getComputedStyle(e).display === 'none'));
  await d.setViewport({ width: 390, height: 844, isMobile: true }); await d.goto(BASE + '#/learn/select', { waitUntil: 'networkidle0' }); await d.waitForSelector('.article');
  await d.$eval('#menuBtn', e => e.click()); await wait(300);
  ok('phone: ☰ still opens the list even if it was hidden on a desktop', await d.evaluate(() => { const r = document.querySelector('#sidebar').getBoundingClientRect(); return document.body.classList.contains('nav-open') && r.left >= -1 && r.width > 200 && getComputedStyle(document.querySelector('#sideHide')).display === 'none'; }));
  await d.evaluate(() => localStorage.removeItem('sqlbn-side'));
  // ৫. ডানের অনুশীলন/কুইজ প্যানেল: "লুকাও" চাপলে যায়, ডানের বাটনে ফিরে আসে, মনে থাকে
  for (const [w, mob] of [[1366, false], [390, true]]) {
    await d.setViewport({ width: w, height: 850, isMobile: mob }); await d.goto(BASE + '#/learn/where-num', { waitUntil: 'networkidle0' }); await d.waitForSelector('#workspace .tab-body');
    const ws = () => d.evaluate(() => { const v = e => e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; const a = document.querySelector('.article').getBoundingClientRect(); return { panel: v(document.querySelector('#workspace')), show: v(document.querySelector('#wsShow')), hideBtn: v(document.querySelector('#wsHide')), articleRight: Math.round(a.right), wide: document.documentElement.scrollWidth <= innerWidth + 1, exp: document.querySelector('#wsShow').getAttribute('aria-expanded') }; });
    let s1 = await ws(); ok(`${w}px: practice panel shown with a Hide button`, s1.panel && s1.hideBtn && !s1.show, JSON.stringify(s1));
    await d.$eval('#wsHide', e => e.click()); await wait(100); s1 = await ws();
    ok(`${w}px: Hide removes the panel and leaves a button to bring it back`, !s1.panel && s1.show && s1.exp === 'false' && s1.wide, JSON.stringify(s1));
    if (!mob) await d.screenshot({ path: OUTDIR + '/ux-ws-hidden.png' });
    await d.reload({ waitUntil: 'networkidle0' }); await d.waitForSelector('.article'); s1 = await ws();
    ok(`${w}px: hidden panel remembered after reload`, !s1.panel && s1.show, JSON.stringify(s1));
    await d.$eval('#wsShow', e => e.click()); await wait(150); s1 = await ws();
    ok(`${w}px: the button brings the panel back`, s1.panel && !s1.show && s1.exp === 'true', JSON.stringify(s1));
    ok(`${w}px: its editor still works`, await d.evaluate(() => !!document.querySelector('#workspace .CodeMirror') || !!document.querySelector('#workspace .quiz-q')));
  }
  await d.goto(BASE + '#/lecturer', { waitUntil: 'networkidle0' }); await d.waitForSelector('.hot');
  ok('the bring-back button is only on lesson pages', !(await d.$('#wsShow')));
  await d.evaluate(() => localStorage.removeItem('sqlbn-ws')); await d.close();
  ok('no JS errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(R.join('\n')); await b.close();
  if (R.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
})().catch(e => { console.log(R.join('\n')); console.error('FATAL', e.message); process.exit(1); });
