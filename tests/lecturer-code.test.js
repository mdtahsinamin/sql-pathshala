// লেকচারার অংশের প্রতিটি C/C++ প্রোগ্রাম সত্যি g++-এ কম্পাইল করে চালায়, আর লেখা আউটপুটের সাথে মেলায় (ব্রাউজার লাগে না)
const fs = require('fs'), path = require('path'), os = require('os');
const { execFile } = require('child_process');
const R = []; const ok = (n, c, x = '') => R.push(`${c ? 'PASS' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`);
global.window = {};
['lect-data-1.js', 'lect-data-2.js', 'lect-data-3.js', 'lect-data-4.js', 'lect-data-5.js', 'lect-data-6.js', 'lect-data-7.js', 'lect-data-8.js'].forEach(f => new Function('window', fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'))(window));
const run = (cmd, args, opt) => new Promise(r => execFile(cmd, args, { timeout: 90000, ...opt }, (e, out, err) => r({ e, out: String(out), err: String(err) })));
const tidy = s => s.replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').trim();
const GPP = process.env.GPP || (fs.existsSync('C:/msys64/mingw64/bin/g++.exe') ? 'C:/msys64/mingw64/bin/g++.exe' : 'g++');
(async () => {
  const L = window.LECT, all = [], py = [];
  L.forEach(s => {
    const bad = [];
    s.written.forEach((w, i) => { const at = `${s.id}/w${i + 1}`;
      if (![w.q, w.b, w.a, w.x].every(t => t && t.trim()) || ![5, 10].includes(w.m)) bad.push(at + ' missing part');
      if (w.tb && w.tb.some(r => r.length !== w.tb[0].length)) bad.push(at + ' ragged table');
      if ([w.q, w.b, w.a, w.x, w.end, ...(w.ls || []), ...(w.tb || []).flat()].some(t => t && /(^|[ ("])\*[A-Za-z][^*]*\*(?=[ .,:;)"?]|$)/.test(t.replace(/`[^`]*`/g, '').replace(/\*\*/g, '')))) bad.push(at + ' shows a literal *');
      if (w.qs && (!w.setup || w.qs.some(x => x.length !== 3 || x[2].some(r => r.length !== x[2][0].length)))) bad.push(at + ' broken SQL list');
      if ((w.prog || w.code || w.py) && !w.out) bad.push(at + ' no output');
      if (/[ঀ-৿]/.test([w.q, w.a, w.end, ...(w.ls || []), ...(w.tb || []).flat()].join(''))) bad.push(at + ' Bangla inside the English answer');
      if (w.py) py.push([at, w.py, w.out]);
      if (w.prog || w.code) all.push([at, w.prog || w.code, w.out]); });
    s.viva.forEach((v, i) => { if (![v.q, v.a, v.x].every(t => t && t.trim()) || (v.f && v.f.length !== 2) || /[ঀ-৿]/.test(v.q + v.a + (v.f || []).join(''))) bad.push(`${s.id}/v${i + 1}`); });
    ok(`${s.id}: ${s.written.length} written + ${s.viva.length} viva are complete`, !bad.length, bad.join(', '));
  });
  const qs = L.flatMap(s => [...s.written, ...s.viva].map(q => q.q)); ok('no question repeated', new Set(qs).size === qs.length);

  for (const [at, src, out] of py) {
    const tries = []; for (const x of [process.env.PYTHON, 'python3', 'python'].filter(Boolean)) { const r = await run(x, ['-I', '-c', src]); tries.push(r); if (r.out) break; }
    const r = tries.find(x => x.out); if (!r) { console.log('SKIP  python not found'); continue; }
    ok(`${at} Python output`, tidy(r.out) === tidy(out), r.err.slice(0, 200) || JSON.stringify(r.out));
  }

  const env = { ...process.env, PATH: path.dirname(GPP) + path.delimiter + process.env.PATH };
  if ((await run(GPP, ['--version'], { env })).e) console.log('SKIP  g++ not found: programs were not compiled');
  else {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lect-')); const queue = [...all];
    const worker = async () => { for (let t; (t = queue.shift());) {
      const [at, src, out] = t, d = path.join(dir, at.replace('/', '-')); fs.mkdirSync(d);
      fs.writeFileSync(path.join(d, 'a.cpp'), src);
      // C প্রোগ্রামও C++ হিসেবে বৈধ; যেগুলো খাঁটি C সেগুলো C হিসেবেও দেখা হয়
      const isC = !/<iostream>|<c[a-z]+>|<vector>|<stack>|<queue>|<algorithm>|<utility>/.test(src);
      const c = await run(GPP, ['-std=c++17', '-O1', '-Wall', '-Wextra', '-Wno-unused-parameter', '-o', 'a.exe', 'a.cpp'], { cwd: d, env });
      const asC = isC ? await run(GPP, ['-x', 'c', '-std=c99', '-Wall', '-fsyntax-only', 'a.cpp'], { cwd: d, env }) : { err: '' };
      if (c.e) { ok(`${at} compiles`, false, c.err.slice(0, 300)); continue; }
      const r = await run(path.join(d, 'a.exe'), [], { cwd: d, env }), warn = /warning|error/.test(c.err + asC.err);
      ok(`${at} output`, !r.e && tidy(r.out) === tidy(out) && !warn, tidy(r.out) === tidy(out) ? (warn ? (c.err + asC.err).slice(0, 300) : '') : `got ${JSON.stringify(tidy(r.out))}, page says ${JSON.stringify(tidy(out))}`);
    } };
    await Promise.all(Array.from({ length: Math.max(2, Math.min(4, os.cpus().length >> 1)) }, worker));
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(R.join('\n')); if (R.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
})();
