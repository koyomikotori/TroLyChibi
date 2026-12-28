// Ba vở ba người: Sơn Tinh Thủy Tinh, Tây Du Ký, Cô bé khăn đỏ. Lời thoại trong loi-thoai.json (vo3...)
const noi = (p, k, v, ...im) => { for (const q of im) q.hideBubble(120); p.set('talk'); p.say(k, v || {}); };
const DAOTIEN = (z) => `<svg viewBox="-20 -24 40 42" width="${z}" height="${z * 1.05}" stroke="#33304a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" style="display:block"><path d="M0 15 Q-19 8 -15 -8 Q-8 -15 0 -8 Q8 -15 15 -8 Q19 8 0 15Z" fill="#ff9a8a"/><path d="M0 -8 q-4 9 0 17" fill="none" stroke-width="2" opacity=".5"/><path d="M0 -9 Q4 -22 16 -20 Q14 -9 0 -9Z" fill="#7ccb63"/></svg>`;
function* hang(q, gap, rong = 0) { // xếp hàng đúng thứ tự vai, từ trái sang phải
  const [lo, hi] = q[0].range(), g = Math.min(gap, (hi - lo) / Math.max(1, q.length - 1)), w = Math.min((hi - lo) / 2, Math.max(rong, g * (q.length - 1) / 2)), mid = clampTo(q.reduce((s, p) => s + p.x, 0) / q.length, lo + w, hi - w); q.forEach((p, i) => { const x = mid + (i - (q.length - 1) / 2) * g; p.walkTo(x, Math.abs(p.x - x) > 500); }); yield still(...q); q.forEach((p) => p.set('idle')); return [mid, g];
}
const vat = (html, z, sau) => { const e = document.createElement('div'); e.className = 'food'; e.style.zIndex = z; e.style.filter = 'none'; e.innerHTML = html; e.style.transform = 'translate(-9999px, 0)'; if (sau) document.body.prepend(e); else document.body.append(e); return e; };

/* ---- Sơn Tinh Thủy Tinh ---- */
SCENES.vo_sontinh = function* (a, b, c) {
  const H = a.H, y0 = a.y, W = H * 4.6, nui = vat(`<svg viewBox="0 0 460 200" width="${W * 0.62}" height="${H * 2}" preserveAspectRatio="none" stroke="#33304a" stroke-width="5" stroke-linejoin="round" style="display:block"><path d="M4 200 Q30 96 92 62 Q128 14 178 22 Q230 -4 282 22 Q336 16 368 64 Q430 98 456 200Z" fill="#7a9a5a"/><path d="M92 62 Q120 78 150 60 Q190 84 230 58 Q272 84 312 58 Q344 80 368 64 Q336 16 282 22 Q230 -4 178 22 Q128 14 92 62Z" fill="#a6cf7a" stroke-width="3.500"/><path d="M60 200 Q90 140 84 110 M160 200 Q176 140 160 100 M300 200 Q288 140 304 98 M396 200 Q376 150 384 116" fill="none" stroke="#587540" stroke-width="5"/></svg>`, 0, true), nuoc = vat(`<svg viewBox="0 0 460 260" width="${W}" height="${H * 1.5}" preserveAspectRatio="none" style="display:block;overflow:visible"><g class="s1"><path d="M-40 26 q20 -26 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V260 H-40Z" fill="#8fd0f5" opacity=".5"/></g><g class="s2"><path d="M-40 40 q20 -24 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V260 H-40Z" fill="#3f92d4" opacity=".55"/><path d="M-40 40 q20 -24 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#e4f6ff" stroke-width="6"/></g></svg>`, 3);
  nuoc.style.opacity = 0; nuoc.style.webkitMaskImage = nuoc.style.maskImage = 'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)'; let cao = 0, dang = 0, mid = 0; const s1 = nuoc.querySelector('.s1'), s2 = nuoc.querySelector('.s2');
  const ve = () => { nui.style.transform = `translate(${mid - W * 0.31}px, ${y0 + 4 - cao}px)`; nuoc.style.opacity = dang > 2 ? 1 : 0; nuoc.style.transform = `translate(${mid - W / 2}px, ${y0 - dang}px)`; s1.setAttribute('transform', `translate(${Math.sin(T * 1.7) * 20} ${Math.sin(T * 2.3) * 4})`); s2.setAttribute('transform', `translate(${-(T * 46) % 40 + 20} ${Math.sin(T * 2) * 5})`); a.nang = c.nang = Math.max(0, cao - H * 0.3); };
  const len = (nc, dn, sec, fn) => { const c0 = cao, d0 = dang; return wait(sec, (k) => { const e = k * k * (3 - 2 * k); cao = c0 + (nc - c0) * e; dang = d0 + (dn - d0) * e; ve(); if (fn) fn(k); }); }, rung = () => { if (a.every('nui', 1 / 60, 0.12)) emit('dust', 2, mid + rand(-1, 1) * W * 0.28, y0 - 6, 12); };
  try {
    const [m] = yield* hang([a, c, b], H * 0.95, H * 1.9); mid = m; ve(); a.dir = 1; b.dir = -1; c.dir = -1; noi(c, 'vo3sonmo'); yield 2.8; noi(a, 'vo3sonta', {}, c); c.set('idle'); yield 2.3; c.dir = 1; noi(b, 'vo3sonthuy', {}, a); a.set('idle'); yield 2.4; b.hideBubble(100);
    b.walkTo(clampTo(b.x + H * 0.75, ...b.range()), false); a.walkTo(mid - H * 0.55); c.walkTo(mid + H * 0.25); yield still(a, b, c); a.dir = 1; b.dir = -1; c.dir = 1; c.set('idle');
    for (let i = 0; i < 3; i++) { // nước dâng tới đâu, núi cao tới đó
      pose(b, 'thuytinh'); a.set('idle'); if (i === 0) b.say('vo3sondang'); gunSound('splash'); yield len(cao, H * 0.3 * (i + 1), 1.5, () => { if (b.every('song', 1 / 60, 0.1)) emit('giot', 2, b.x - H * 0.4, b.y - H * 0.8, H * 0.5); }); c.set('talk'); if (i === 1) c.say('vo3sonso'); yield len(cao, dang, 0.35);
      pose(a, 'sontinh'); a.boDone = 0; if (i === 0) a.say('vo3sonnui'); gunSound('boom'); c.set('idle'); yield len(dang + H * 0.42, dang, 1.3, rung); emit('star', 5, a.x, a.y - H * 0.7, H * 0.3); yield len(cao, dang, 0.4);
    }
    b.set('tired'); b.say('vo3sonthua'); a.set('happy'); c.set('happy'); yield len(cao, dang, 1.6); yield len(cao, 0, 1.8); yield len(0, 0, 1.6, rung); a.nang = c.nang = 0;
    face(a, c); b.set('idle'); noi(c, 'vo3sonket', {}, b); yield 2.3; a.set('hug'); c.set('hug'); emit('heart', 8, (a.x + c.x) / 2, a.y - H * 0.95, H * 0.3); yield 1.8; b.set('happy'); a.set('happy'); c.set('happy'); for (const p of [a, b, c]) p.dir = p.x < mid ? 1 : -1; yield 1.4; reward('sontinh');
  } finally { nui.remove(); nuoc.remove(); a.nang = c.nang = 0; }
};

/* ---- Tây Du Ký: Bát Giới ăn vụng ---- */
SCENES.vo_tayduky = function* (a, b, c) {
  const H = a.H, z = H * 0.2, dao = vat(DAOTIEN(z), 4), chu = []; const dat = (x, y, k = 1) => { dao.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${k})`; }; dat(-99, -99);
  try {
    yield* hang([a, b, c], H * 1.0, H * 2.2); a.dir = 1; b.dir = -1; c.dir = -1; noi(b, 'vo3taydoi'); yield 2.4; noi(a, 'vo3tayhai', {}, b); b.set('idle'); yield 2.1; a.hideBubble(100);
    const x0 = a.x, [lo, hi] = a.range(); a.walkTo(clampTo(a.x - H * 1.5, lo, hi), true); yield still(a); a.set('stretch'); yield 0.8; a.walkTo(x0, true); yield () => { dat(a.x + a.dir * H * 0.3, a.y - H * 0.5); return a.state !== 'walk'; };
    a.dir = 1; b.dir = -1; a.set('offer'); a.say('vo3taydao'); yield wait(1.5, () => dat(a.x + H * 0.32, a.y - H * 0.42)); const bx = b.x - H * 0.02, by = b.y - z * 0.5; yield wait(0.5, (k) => dat(a.x + H * 0.32 + (bx - H * 0.42 - a.x - H * 0.32 + H * 0) * k, a.y - H * 0.42 + (by - a.y + H * 0.42) * k)); const px = bx - H * 0.42;
    pose(b, 'duongtang'); b.say('vo3tayniem'); a.dir = -1; a.set('sit'); a.hideBubble(100); yield 1.7; c.set('idle'); noi(c, 'vo3taythem', {}, b); yield 2.2; // Bát Giới rón rén vòng qua
    c.walkTo(px + H * 0.36, false); yield still(c); c.dir = -1; c.set('reach'); const g0 = [px, by]; yield wait(0.7, (k) => { const m = c.mouth(); c.open = 1; dat(g0[0] + (m.x - g0[0]) * k, g0[1] + (m.y - g0[1]) * k - Math.sin(k * 3.14) * H * 0.1, 1 - k * 0.45); }); dat(-99, -99); c.set('chew'); emit('crumb', 6, c.mouth().x, c.mouth().y, 8); yield 1.2;
    a.set('idle'); a.dir = 1; yield 0.3; noi(a, 'vo3taybat', {}, c); emit('!', 1, a.x, a.y - H * 1.05, 2); yield 1.4; c.set('idle'); c.say('vo3tayoan'); a.hideBubble(200);
    for (let i = 0; i < 2; i++) { const xa = clampTo(b.x + (i ? -1 : 1) * H * 2.1, lo, hi); c.walkTo(xa, true); yield 0.35; a.walkTo(xa - (i ? -1 : 1) * H * 0.62, true); yield still(c, a); } // rượt quanh sư phụ
    a.dir = c.x > a.x ? 1 : -1; c.dir = -a.dir; for (let i = 0; i < 2; i++) { pose(a, 'danh'); yield 0.18; pose(c, '', 'ouch'); emit('star', 5, c.x, c.y - H * 0.75, H * 0.2); gunSound('hit'); yield 0.45; }
    b.set('idle'); b.dir = a.x > b.x ? 1 : -1; noi(b, 'vo3taydung', {}, c); yield 1.9; pose(b, 'duongtang'); b.say('vo3taychu'); pose(a, 'khoc'); a.say('vo3taydau'); for (let i = 0; i < 9; i++) { emit('moon', 2, a.x, a.y - H * 0.85, H * 0.28); gunSound('tick'); yield 0.24; }
    c.set('tired'); noi(c, 'vo3tayxin', {}, a, b); b.set('idle'); a.set('tired'); yield 2.4; noi(b, 'vo3tayket', {}, c); yield 2; yield* hang([a, b, c].sort((p, q) => p.x - q.x), H * 0.72); for (const p of [a, b, c]) p.set('happy'); emit('heart', 6, b.x, b.y - H, H * 0.6); yield 1.8; reward('tayduky');
  } finally { dao.remove(); for (const e of chu) e.remove(); }
};

/* ---- Cô bé khăn đỏ ---- */
SCENES.vo_khando = function* (a, b, c) {
  const H = a.H, W = H * 1.25, giuong = vat(`<svg viewBox="0 0 125 70" width="${W}" stroke="#33304a" stroke-width="3" stroke-linejoin="round" style="display:block"><path d="M4 8 H14 V70 H4Z M111 22 H121 V70 H111Z" fill="#a5703f"/><path d="M10 34 H115 V60 H10Z" fill="#fff3dc"/><path d="M8 36 Q30 24 62 32 Q96 24 118 36 V62 Q62 70 8 62Z" fill="#e58aa0"/><path d="M24 34 V62 M44 31 V65 M64 32 V66 M84 30 V65 M104 32 V62 M9 48 Q62 56 117 48" stroke="#fff" stroke-width="3" fill="none" opacity=".75"/></svg>`, 4), hat = (k) => { b.party = k ? { dau: 'munngu', lung: '' } : null; b.dress(); }; giuong.style.opacity = 0; giuong.style.transition = 'opacity .4s';
  try {
    const [m, g] = yield* hang([a, b, c], H * 1.25, H * 2.4), [lo, hi] = a.range(); c.walkTo(clampTo(c.x + H * 1.4, lo, hi), false); a.walkTo(clampTo(a.x - H * 0.9, lo, hi), false); yield still(a, c); c.set('sit'); c.dir = 1; b.dir = -1; hat(true); emit('puff', 7, b.x, b.y - H * 0.5, H * 0.3); giuong.style.transform = `translate(${b.x - W / 2}px, ${b.y - W * 0.56 + 3}px)`; giuong.style.opacity = 1; b.set('kneel'); b.say('vo3soicho'); yield 2.3;
    a.dir = 1; a.say('vo3khantoi'); a.walkTo(b.x - H * 0.98); b.hideBubble(100); yield still(a); a.dir = 1; yield 0.8;
    for (const [h, d] of [['vo3khantai', 'vo3soitai'], ['vo3khanmat', 'vo3soimat'], ['vo3khanmieng', '']]) { noi(a, h, {}, b); yield 2.2; a.set('idle'); if (d) { a.hideBubble(100); b.say(d); b.set('kneel'); yield 2; } }
    giuong.style.opacity = 0; hat(false); emit('puff', 12, b.x, b.y - H * 0.5, H * 0.35); gunSound('boom'); b.set('idle'); b.say('vo3soian'); a.hideBubble(50); a.set('land'); pose(b, 'soi'); emit('!', 1, a.x, a.y - H * 1.05, 2); yield 1.3;
    for (let i = 0; i < 2; i++) { const x = i ? clampTo(m + H * 0.5, lo, hi) : clampTo(m - H * 1.8, lo, hi); a.walkTo(x, true); if (i === 0) a.say('vo3khancuu'); yield 0.3; b.walkTo(x - Math.sign(x - b.x) * H * 0.7, true); yield still(a, b); }
    c.dir = b.x > c.x ? 1 : -1; b.hideBubble(50); c.set('idle'); pose(c, 'thosan'); c.boDone = 0; c.say('vo3thotoi'); for (let i = 0; i < 6; i++) { emit('note', 2, c.x + c.dir * H * 0.35, c.y - H * 0.6, 12); if (i % 2 === 0) gunSound('go'); yield 0.25; } b.dir = c.x > b.x ? 1 : -1; b.set('land'); emit('sweat', 2, b.x, b.y - H * 0.8, 10); yield 0.5; a.dir = c.x > a.x ? 1 : -1;
    const xb = c.x > b.x ? -1 : 1; c.walkTo(b.x - xb * H * 0.75, true); yield still(c); c.dir = b.x > c.x ? 1 : -1; pose(b, 'khoc'); c.set('idle'); noi(c, 'vo3thobat', {}, a); yield 2.1; c.set('idle'); c.hideBubble(100); b.say('vo3soixin'); emit('sweat', 3, b.x, b.y - H * 0.5, 14); yield 2.3;
    a.walkTo(b.x + (a.x > b.x ? 1 : -1) * H * 0.75); yield still(a); a.dir = b.x > a.x ? 1 : -1; b.set('idle'); b.dir = -a.dir; a.set('offer'); a.say('vo3khanket'); b.hideBubble(100); yield 2; b.set('reach'); yield 0.5; b.set('chew'); emit('crumb', 5, b.mouth().x, b.mouth().y, 8); yield 1.4; for (const p of [a, b, c]) p.set('happy'); emit('heart', 7, b.x, b.y - H, H * 0.6); yield 1.9; reward('khando');
  } finally { giuong.remove(); b.party = null; b.dress(); }
};

for (const v of ITEMS.PLAYS) { // diễn xong hay bị ngắt thì đều trả đồ mượn
  const f = SCENES['vo_' + v.id]; if (f) SCENES['vo_' + v.id] = function* (...q) { try { yield* f(...q); } finally { coiDo(q); } };
}
