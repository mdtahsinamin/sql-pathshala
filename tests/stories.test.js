// 🎬 চোখে দেখো, 🧠 মনে রাখার কার্ড, 🃏 ফ্ল্যাশকার্ড
const OUTDIR = require('path').join(__dirname, 'output'); require('fs').mkdirSync(OUTDIR, { recursive: true });
const puppeteer = require('./browser');
const BASE = 'http://127.0.0.1:' + (process.env.PORT || 8765) + '/';
const R = []; const ok = (n, c, x = '') => R.push(`${c ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`);
(async () => {
  const b = await puppeteer.launch({ headless: 'new' }); const p = await b.newPage(); await p.setViewport({ width: 1366, height: 900 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const go = async (h, sel) => { await p.goto(BASE + h, { waitUntil: 'networkidle0' }); await p.waitForSelector(sel, { timeout: 15000 }); };
  const txt = s => p.$eval(s, e => e.textContent);
  const click = s => p.$eval(s, e => e.click());
  await go('#/', '#homeStory .st-card');
  ok('home shows a story', true);

  // ডেটা: প্রতিটি লেসনে গল্প ও কার্ড, দুই ভাষায়, এরর শুধু যেখানে ইচ্ছাকৃত
  const bad = await p.evaluate(() => { const o = []; const both = (x, w) => { if (!x || !x.bn || !x.en) o.push(w + ' missing language'); };
    [...LESSONS.filter(l => !['review1', 'next'].includes(l.id)), ...SB.theory.TOPICS.map(t => ({ id: 'th-' + t.id }))].forEach(l => { if (!STORIES[l.id]) o.push(l.id + ' no story'); if (!MEMO[l.id]) o.push(l.id + ' no memo'); });
    Object.entries(STORIES).forEach(([id, st]) => { st.forEach((s, i) => { both(s.t, id + i); both(s.s, id + i); }); SB.buildStory(id).forEach((x, i) => { if (!!x.error !== !!(x.st.fail || x.st.after)) o.push(`${id}#${i + 1} ${x.error || 'expected an error'}`); if (x.st.guess && !x.result) o.push(id + i + ' guess without result'); }); });
    Object.entries(MEMO).forEach(([id, m]) => { ['ask', 'def', 'trick', 'trap'].forEach(k => both(m[k], id + k)); if (!m.say) o.push(id + ' say'); }); return o; });
  ok('every lesson has a valid story + memo', !bad.length, bad.slice(0, 5).join(' | '));

  await go('#/learn/outer-join', '#lessonStory .st-card');
  ok('story sits before the lesson text', await p.evaluate(() => !!(document.querySelector('#lessonStory').compareDocumentPosition(document.querySelector('.lesson-content')) & 4)));
  ok('join lines drawn', (await p.$$('.st-links path')).length === 4);
  await click('#lessonStory [data-st="next"]');
  ok('asks before revealing', !!(await p.$('[data-st-guess]')) && !!(await p.$('.st-card.wait')) && !(await p.$('#lessonStory tr.on')));
  ok('next locked until guess', await p.$eval('#lessonStory [data-st="next"]', e => e.disabled));
  await click('#lessonStory [data-st-guess="5"]');
  ok('right guess praised + NULL row shown', /ঠিক ধরেছ/.test(await txt('.st-say')) && /NULL/.test(await txt('.st-card.res')));
  ok('changed SQL line highlighted', /LEFT JOIN/.test(await txt('.st-code .hot')));
  await click('#lessonStory [data-st="next"]');
  await p.evaluate(() => [...document.querySelectorAll('[data-st-guess]')].find(x => !['1', '-1'].includes(x.dataset.stGuess)).click());
  ok('wrong guess explained', /তুমি বলেছিলে/.test(await txt('.st-say')) && /Sadia/.test(await txt('.st-card.res')));
  await p.evaluate(() => document.querySelector('#lessonStory [data-st="prev"]').focus()); await p.keyboard.press('ArrowLeft');
  ok('arrow key steps back', await p.$eval('[data-st-go="1"]', e => e.className === 'cur'));
  ok('memo card on lesson', (await p.$$('#memo .mm-row')).length === 4);
  ok('lesson layout: no overflow', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await p.screenshot({ path: OUTDIR + '/story-lesson.png' });

  await go('#/see/delete', '#seeHost .st-card'); await click('[data-st-go="1"]');
  ok('deleted rows shown struck out', (await p.$$('tr.gone')).length === 3);
  await click('[data-st="play"]');
  ok('play moves on by itself', await p.waitForFunction(() => document.querySelector('[data-st-go="2"]').className === 'cur', { timeout: 20000 }).then(() => true, () => false));
  await go('#/see', '.ps-hub-card'); ok('hub lists all stories', (await p.$$('.ps-hub-card')).length === 42);

  await go('#/cards/null', '#fc');
  ok('opens the requested card', /NULL/.test(await txt('#fc h2')) && !(await p.$('.fc-def')));
  await p.focus('#fc'); await p.keyboard.press('Space');
  ok('flips with the keyboard', !!(await p.$('.fc-def')));
  await click('[data-fa="no"]');
  ok('forgotten card goes to review', await p.evaluate(() => !!SB.review.data['fc:null'] && !!SB.resolveItem('fc:null')));
  await click('[data-fa="flip"]'); await click('[data-fa="ok"]');
  ok('known card counted, not in review', await p.evaluate(() => Object.values(SB.cards.state).includes('ok') && Object.keys(SB.review.data).length === 1));
  await click('[data-fm="no"]'); ok('forgotten filter', /1\/1|১\/১/.test(await txt('.fc-top')));
  await go('#/review/session?key=fc%3Anull', '#rsShow'); await click('#rsShow'); ok('card works in review', /অজানা/.test(await txt('.explain-box')));

  await click('#langBtn'); await go('#/see/join', '#seeHost .st-card');
  ok('English has no Bangla left', !/[\u0980-\u09FF]/.test(await txt('.see-page')), ((await txt('.see-page')).match(/[\u0980-\u09FF]+/) || [''])[0]);
  await click('#langBtn');
  // মোবাইলে সব গল্পের সব ধাপ: পেজ যেন পাশে না সরে
  await p.setViewport({ width: 390, height: 844, isMobile: true }); await go('#/see/join', '#seeHost .st-card');
  const over = await p.evaluate(() => { const o = []; Object.keys(STORIES).forEach(id => { SB.pages.see(id); document.querySelectorAll('[data-st-go]').forEach((_, i) => { document.querySelector(`[data-st-go="${i}"]`).click(); const g = document.querySelector('[data-st-guess="-1"]'); if (g) g.click(); if (document.documentElement.scrollWidth > innerWidth + 1) o.push(id + '#' + (i + 1)); }); }); return o; });
  ok('mobile: no page overflow in any step', !over.length, over.join(','));
  await p.evaluate(() => SB.pages.see('join')); await click('[data-st-go="1"]'); await new Promise(r => setTimeout(r, 900)); await p.screenshot({ path: OUTDIR + '/story-mobile.png' });
  ok('no JS errors', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
})().catch(e => { console.log(R.join('\n')); console.error('FATAL', e.message); process.exit(1); });
