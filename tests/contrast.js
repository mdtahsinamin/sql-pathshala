// পেজে চালানো হয় (page.evaluate): যে লেখার রঙ আর পটভূমির পার্থক্য এত কম যে পড়া যায় না, তার তালিকা
module.exports = (rootSel, min) => {
  const root = document.querySelector(rootSel); if (!root) return ['missing ' + rootSel];
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true }); const memo = {};
  const rgba = c => { if (memo[c]) return memo[c]; cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return (memo[c] = [d[0], d[1], d[2], d[3] / 255]); };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const out = {}; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let t; (t = w.nextNode());) {
    const s = t.nodeValue.trim(), e = t.parentElement; if (!s || !/[\p{L}\p{N}]/u.test(s) || e.closest('svg, option, script, style, .CodeMirror, .ex-actions')) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const layers = []; let faded = false, image = false;
    for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n); if (c.visibility === 'hidden' || +c.opacity < .65) faded = true; if (c.backgroundImage !== 'none' || c.webkitTextFillColor !== c.color) image = true; const b = rgba(c.backgroundColor); if (b[3]) { layers.push(b); if (b[3] > .99) break; } }
    if (faded || image || e.closest(':disabled')) continue; // ইচ্ছাকৃত হালকা (বাদ পড়া রো, বন্ধ বাটন)
    let bg = [255, 255, 255, 1]; layers.reverse().forEach(l => { bg = over(l, bg); });
    const fg = over(rgba(getComputedStyle(e).color), bg), a = lum(fg), b = lum(bg), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (k < min) { const id = `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : ''}`; if (!out[id] || out[id][0] > k) out[id] = [k, s.slice(0, 30)]; }
  }
  return Object.entries(out).map(([k, [v, s]]) => `${k} ${v.toFixed(2)} "${s}"`);
};
