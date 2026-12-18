// সব টেস্ট এই ফাইল দিয়ে puppeteer নেয় — Chrome কোথায় আছে আর CI-তে দরকারি অপশন এখানে ঠিক হয়
const fs = require('fs');
const puppeteer = require('puppeteer-core');

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'
].filter(Boolean);
const executablePath = CANDIDATES.find(p => { try { return fs.existsSync(p); } catch (e) { return false; } });
if (!executablePath) { console.error('Chrome পাওয়া যায়নি। CHROME_PATH এনভায়রনমেন্ট ভ্যারিয়েবলে Chrome-এর পথ দাও।'); process.exit(2); }

const launch = puppeteer.launch.bind(puppeteer);
puppeteer.launch = async (o = {}) => {
  const browser = await launch({
    ...o,
    executablePath,
    args: [...(o.args || []), ...(process.env.CI ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])]
  });
  // CPU_THROTTLE=4 দিলে ধীর কম্পিউটারের (যেমন GitHub runner) মতো চালায় — অস্থির টেস্ট ধরতে
  const rate = +process.env.CPU_THROTTLE || 0;
  // পেজ মসৃণভাবে সরার মাঝখানে ক্লিক দিলে মাঝে মাঝে বাটনের পাশে পড়ে (চাপের মধ্যে ~২০০ বারে ১ বার) — তাই টেস্টে স্ক্রল তাৎক্ষণিক
  const setup = async p => {
    await p.evaluateOnNewDocument(() => { const f = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (o) { return f.call(this, o && typeof o === 'object' ? { ...o, behavior: 'instant' } : o); }; });
    if (rate > 1) await p.emulateCPUThrottling(rate);
    return p;
  };
  const wrap = x => { const newPage = x.newPage.bind(x); x.newPage = async (...a) => setup(await newPage(...a)); return x; };
  wrap(browser);
  const ctx = browser.createBrowserContext.bind(browser); browser.createBrowserContext = async (...a) => wrap(await ctx(...a));
  return browser;
};
module.exports = puppeteer;
