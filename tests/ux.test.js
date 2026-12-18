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
  ok('no JS errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(R.join('\n')); await b.close();
  if (R.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
})().catch(e => { console.log(R.join('\n')); console.error('FATAL', e.message); process.exit(1); });
