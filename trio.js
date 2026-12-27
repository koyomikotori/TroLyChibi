// Trò chơi của ba bạn: họp mặt, tung còn, làn sóng. Cần ba NPC cùng rảnh và cùng đứng một chỗ.
const TRIO = ['hopmat', 'tungcon', 'lansong'];
const QUACON = (z) => `<svg viewBox="-34 -30 68 60" width="${z * 1.13}" height="${z}" stroke="#33304a" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" fill="none" style="display:block"><path d="M12 10 Q22 14 24 26 M9 13 Q14 20 12 28" stroke-width="8"/><path d="M12 10 Q22 14 24 26" stroke="#ffd34d" stroke-width="4"/><path d="M9 13 Q14 20 12 28" stroke="#6fb56a" stroke-width="4"/><circle r="17" fill="#e5484d"/><path d="M-17 0 Q0 -9 17 0 M-17 0 Q0 9 17 0" stroke="#ffd34d" stroke-width="3"/><path d="M0 -17 V17" stroke-width="2.600"/><circle r="4" fill="#fff" stroke-width="2.400"/></svg>`;
function* lineUp(q, gap) { // xếp hàng ngang theo thứ tự đang đứng, chừa đủ chỗ hai bên
  q.sort((a, b) => a.x - b.x); const [lo, hi] = q[0].range(), g = Math.min(gap, (hi - lo) / Math.max(1, q.length - 1)), w = g * (q.length - 1) / 2, mid = clampTo(q.reduce((s, p) => s + p.x, 0) / q.length, lo + w, hi - w);
  q.forEach((p, i) => { const x = mid + (i - (q.length - 1) / 2) * g; p.walkTo(x, Math.abs(p.x - x) > 500); }); yield still(...q); q.forEach((p, i) => { p.dir = i < (q.length - 1) / 2 ? 1 : -1; p.set('idle'); }); yield 0.35;
}
const lookAt = (q, s) => { for (const p of q) if (p !== s) p.dir = s.x > p.x ? 1 : -1; };
SCENES.hopmat = function* (...q) { // ba bạn nói chuyện, ai nói thì hai bạn kia quay sang nhìn
  yield* lineUp(q, q[0].H * 0.95); const ids = q.map((p) => p.id).sort().join('+'), key = Object.keys(texts).find((k) => k.startsWith('trochuyenba:') && k.slice(12).split('+').sort().join('+') === ids), l = (texts[key] || texts['trochuyenba:chung'] || []).filter((c) => Array.isArray(c) && c.length); if (!l.length) return;
  const abc = [...q].sort(() => Math.random() - 0.5);
  for (const row of pick(l)) { const m = /^([^:]{1,60}(?::[^:\s][^:]*)?):\s+(.*)$/.exec(String(row)); if (!m) continue; const s = q.find((p) => p.id === m[1]) || abc['abc'.indexOf(m[1])] || (m[1] === 'all' ? null : q[0]);
    if (!s) { for (const p of q) { p.set('happy', 9); p.hideBubble(0); } q[1].speak(m[2], 'noi'); yield 2; continue; } for (const p of q) if (p !== s) { p.set('idle'); p.hideBubble(120); } s.dir = q[1] === s ? (Math.random() < 0.5 ? 1 : -1) : q[1].x > s.x ? 1 : -1; lookAt(q, s); s.set('talk'); const d = s.speak(m[2], 'noi'); yield Math.max(1.6, d - 0.4); }
  for (const p of q) { p.set('happy', 9); p.gain(0, false); } yield 1.6;
};
SCENES.tungcon = function* (...q) { // tung quả còn vòng quanh, càng về sau càng nhanh, cuối cùng có bạn chụp hụt
  const H = q[0].H; yield* lineUp(q, H * 1.25); q[1].say('tungcon', {}, false); let s = pick(q), last = null; const n = 7 + Math.floor(rand(0, 5)), el = document.createElement('div'), z = H * 0.2; el.className = 'food'; el.innerHTML = QUACON(z); el.style.transform = 'translate(-999px, -999px)'; document.body.append(el);
  const put = (x, y, r) => { el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${r}deg)`; }, hand = (p) => [p.x + p.dir * H * 0.2, p.y - H * 0.5];
  try {
    s.set('offer'); yield wait(1.4, () => put(...hand(s), 0)); let rot = 0;
    for (let i = 0; i < n; i++) { const o = pick(q.filter((p) => p !== s && (p !== last || Math.random() < 0.4))) || q.find((p) => p !== s), miss = i === n - 1, sec = Math.max(0.46, 0.85 - i * 0.045); s.dir = o.x > s.x ? 1 : -1; lookAt(q, s); o.dir = s.x > o.x ? 1 : -1; s.set('hifive'); yield 0.12; o.set('reach'); gunSound('nem');
      const [x0, y0] = hand(s), [x1, y1] = miss ? [o.x, o.y - o.ph * 0.95] : hand(o), up = H * (0.35 + Math.abs(x1 - x0) / H * 0.22), t0 = T; yield () => { const k = Math.min(1, (T - t0) / sec); rot += 9 * Math.sign(x1 - x0); put(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * up, rot); for (const p of q) if (p !== s && p !== o) p.dir = x0 + (x1 - x0) * k > p.x ? 1 : -1; return k >= 1; };
      if (miss) { gunSound('hit'); emit('star', 9, o.x, o.y - H * 0.95, H * 0.2); o.set('tired'); o.say('conhut', {}, false); const a = o.dir * -1; yield wait(0.6, (k) => put(x1 + a * H * 0.5 * k, y1 + (o.y - z * 0.4 - y1) * k * k - Math.sin(Math.PI * k) * H * 0.18, rot + k * 300)); emit('dust', 3, x1 + a * H * 0.5, o.y - 4, 8); for (const p of q) if (p !== o) p.set('happy', 9); yield 1.7; const c = q.find((p) => p !== o); c.say('conthang', { ten: o.label }, false); yield 2; }
      else { last = s; s.set('idle'); s = o; s.set('offer'); gunSound('tick'); emit('star', 2, ...hand(s), 10); const t1 = T, hold = Math.max(0.12, 0.42 - i * 0.03); yield () => { put(...hand(s), rot); return T - t1 > hold; }; } }
  } finally { el.remove(); }
  for (const p of q) { p.set('happy', 9); p.gain(1, false); } yield 1.4;
};
SCENES.lansong = function* (...q) { // nhảy nối đuôi nhau như làn sóng rồi cùng múa
  yield* lineUp(q, q[0].H * 0.9); for (const p of q) p.dir = 1; q[0].say('lansong', {}, false); yield 1.6; q[0].hideBubble(200);
  for (let i = 0; i < 4; i++) { const l = i % 2 ? [...q].reverse() : q, gap = 0.34 - i * 0.05; for (const p of l) { p.script && p.hop(i === 3 ? 0.75 : 0.5); emit('star', 2, p.x, p.y - p.H * 0.9, p.H * 0.25); gunSound('tick'); yield gap; } yield () => q.every((p) => p.state !== 'jump'); yield 0.15; }
  for (const p of q) p.set('dance'); for (let k = 0; k < 6; k++) { emit('note', 1, pick(q).x, q[0].y - q[0].H * 1.05, 20); yield 0.7; } for (const p of q) { p.set('happy', 9); emit('heart', 2, p.x, p.y - p.H * 0.9, 14); } yield 1.6;
};
