const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
const puppeteer = require('./browser');
const R = []; const ok = (n, c, x = '') => R.push(`${c ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`);
(async () => { const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' }); const p = await b.newPage();
 const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.setViewport({ width: 1366, height: 900 });
 const wait = ms => new Promise(r => setTimeout(r, ms * (+process.env.WAIT_SCALE || (process.env.CI ? 3 : 1)))); const step = () => p.$eval('.viz-num', e => e.textContent);
 await p.goto('http://127.0.0.1:8765/#/visualize', { waitUntil: 'networkidle0' }); await p.waitForSelector('.viz-step');
 const before = await p.evaluate(() => SB.activeEditor.getValue());
 await p.click('.viz-controls [data-vstep="next"]'); await wait(150);
 ok('next goes to step 2', /^ধাপ২/.test(await step()), await step());
 ok('editor not reset by next', before === await p.evaluate(() => SB.activeEditor.getValue()));
 await p.click('.viz-controls [data-vstep="prev"]'); await wait(150);
 ok('prev back to 1', /^ধাপ১/.test(await step()), await step());
 // sample with WHERE GROUP HAVING ORDER
 const nS = await p.$$eval('[data-vs]', e => e.length); ok('5 samples', nS === 5);
 for (let s = 0; s < nS; s++) { await p.click(`[data-vs="${s}"]`); await wait(200); const total = await p.$$eval('.viz-chip.on', e => e.length);
   for (let k = 1; k < total; k++) { await p.click('.viz-controls [data-vstep="next"]'); await wait(80); }
   ok(`sample ${s}: reached final`, !!(await p.$('.viz-final'))); if (s === 4) await p.screenshot({ path: OUTDIR + '/v2-final.png', fullPage: true }); }
 await p.click('[data-vs="0"]'); await wait(200);
 await p.click('.viz-chip[data-k="where"]'); await wait(150);
 ok('chip jump + stats/tip/legend', !!(await p.$('.viz-stats')) && !!(await p.$('.viz-tip')) && !!(await p.$('.viz-legend')));
 await p.screenshot({ path: OUTDIR + '/v2-where.png', fullPage: true });
 await p.click('[data-vs="1"]'); await wait(200); await p.click('.viz-chip[data-k="group"]'); await wait(150); await p.screenshot({ path: OUTDIR + '/v2-group.png', fullPage: true });
 // play
 await p.click('[data-vs="0"]'); await wait(200); await p.click('.viz-controls [data-vstep="play"]');
 // প্রতি ৩.২ সেকেন্ডে এক ধাপ — ধীর মেশিনে একটু দেরি হতে পারে, তাই ধাপ বদলানো পর্যন্ত অপেক্ষা
 const advanced = await p.waitForFunction(() => !/^ধাপ১\//.test(document.querySelector('.viz-num').textContent), { timeout: 10000 }).then(() => true, () => false);
 ok('play advances', advanced, await step());
 await p.click('.viz-controls [data-vstep="play"]');
 // keyboard
 await p.click('[data-vs="1"]'); await wait(200); await p.focus('#vizOut'); await p.keyboard.press('ArrowRight'); await wait(100);
 ok('arrow key next', /^ধাপ২/.test(await step()));
 // modal in playground
 await p.goto('http://127.0.0.1:8765/#/playground', { waitUntil: 'networkidle0' }); await p.waitForSelector('#pgEditor .CodeMirror');
 await p.evaluate(() => SB.activeEditor.setValue("SELECT city, COUNT(*) AS n FROM students WHERE cgpa > 3 GROUP BY city HAVING COUNT(*) > 1 ORDER BY n DESC LIMIT 2"));
 await p.click('[data-act="viz"]'); await p.waitForSelector('.modal .viz-step');
 for (let k = 0; k < 7; k++) { await p.click('.modal .viz-controls [data-vstep="next"]').catch(() => {}); await wait(100); }
 ok('modal reaches 7/7 + final', /৭/.test(await p.$eval('.modal .viz-num', e => e.textContent)) && !!(await p.$('.modal .viz-final')));
 await p.click('.modal .viz-chip[data-k="having"]'); await wait(150); await p.screenshot({ path: OUTDIR + '/v2-modal.png' });
 // English
 await p.click('.modal-x'); await p.click('#langBtn'); await wait(200);
 await p.goto('http://127.0.0.1:8765/#/visualize', { waitUntil: 'networkidle0' }); await p.waitForSelector('.viz-step');
 ok('English title', /Take every row/.test(await p.$eval('.viz-title h3', e => e.textContent)));
 await p.click('#langBtn');
 // mobile
 await p.setViewport({ width: 390, height: 844, isMobile: true }); await p.goto('http://127.0.0.1:8765/#/visualize', { waitUntil: 'networkidle0' }); await p.waitForSelector('.viz-step');
 await p.click('[data-vs="0"]'); await wait(200); await p.click('.viz-chip[data-k="where"]'); await wait(150);
 ok('mobile no overflow', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), String(await p.evaluate(() => document.documentElement.scrollWidth)));
 await p.screenshot({ path: OUTDIR + '/v2-mobile.png', fullPage: true });
 ok('no JS errors', errs.length === 0, errs.join(' | '));
 console.log(R.join('\n')); await b.close(); })().catch(e => { console.log(R.join('\n')); console.error('FATAL', e.message); process.exit(1); });
