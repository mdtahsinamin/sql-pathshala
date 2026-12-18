// সব টেস্ট চালানো: নিজেই একটা ছোট ওয়েব সার্ভার চালু করে (পোর্ট 8765), তারপর প্রতিটি *.test.js একে একে চালায়।
// ব্যবহার:  npm test            → সব
//           npm test explainer  → নামে "explainer" আছে এমন টেস্ট
const http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PORT = 8765;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT) || file.includes(`${path.sep}tests${path.sep}`)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
});

// টেস্ট আলাদা প্রসেসে async চলে — নইলে একই প্রসেসের সার্ভার আটকে যেত
function runTest(file) {
  return new Promise(resolve => {
    const child = spawn(process.execPath, [path.join(__dirname, file)], { env: process.env });
    let out = '';
    child.stdout.on('data', d => { out += d; }); child.stderr.on('data', d => { out += d; });
    const timer = setTimeout(() => { out += '\nFATAL timeout'; child.kill(); }, 20 * 60 * 1000);
    child.on('close', status => { clearTimeout(timer); resolve({ status, out }); });
  });
}

server.listen(PORT, '127.0.0.1', async () => {
  const filter = process.argv[2] || '';
  const tests = fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js') && f.includes(filter)).sort();
  let failed = 0, passed = 0;
  const summary = [];
  // টেস্টগুলো একে অন্যের ওপর নির্ভর করে না (প্রত্যেকের নিজের Chrome) — তাই কয়েকটা একসাথে চলে। JOBS=1 দিলে একে একে
  const jobs = +process.env.JOBS || (process.env.CI ? 2 : Math.max(1, Math.min(4, Math.floor(require('os').cpus().length / 3))));
  const queue = tests.sort((a, b) => /^crawl/.test(b) - /^crawl/.test(a));
  const worker = async () => { for (let t; (t = queue.shift());) {
    const t0 = Date.now();
    const r = await runTest(t);
    const out = r.out;
    const p = (out.match(/^PASS/gm) || []).length, f = (out.match(/^FAIL|FATAL/gm) || []).length;
    const ok = r.status === 0 && f === 0;
    passed += p; if (!ok) failed++;
    summary.push(`${ok ? '✅' : '❌'} ${t.padEnd(28)} ${p} pass${f ? `, ${f} fail` : ''}  (${Math.round((Date.now() - t0) / 1000)}s)`);
    if (!ok) {
      console.log(`\n── ${t} ──\n${out.split('\n').filter(l => !/^PASS/.test(l)).join('\n')}`);
      // GitHub Actions: প্রতিটি ব্যর্থতা annotation হিসেবে — রান পেজে লগইন ছাড়াই দেখা যায়
      if (process.env.GITHUB_ACTIONS) {
        const lines = out.split('\n').filter(l => /^(FAIL|FATAL)/.test(l) || /Error|error:/.test(l)).slice(0, 8);
        (lines.length ? lines : [`exit code ${r.status}`]).forEach(l => console.log(`::error title=${t}::${l.replace(/%/g, '%25').replace(/\r?\n/g, ' ').slice(0, 400)}`));
      }
    }
  } };
  await Promise.all(Array.from({ length: jobs }, worker));
  console.log('\n' + summary.sort().join('\n'));
  console.log(`\n${failed ? `❌ ${failed} test file(s) failed` : '✅ all tests passed'} · ${passed} checks passed`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    try { fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Test results\n\n${summary.map(s => '- ' + s).join('\n')}\n\n**${failed ? `${failed} test file(s) failed` : 'All tests passed'}** · ${passed} checks passed\n`); } catch (e) { }
  }
  server.close();
  process.exit(failed ? 1 : 0);
});
