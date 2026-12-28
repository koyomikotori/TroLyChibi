// Dùng chung: tiện ích, ảnh, hạt hiệu ứng
const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clampTo = (v, a, b) => Math.max(a, Math.min(b, v));
const approach = (v, to, rate, dt) => v + (to - v) * (1 - Math.exp(-rate * dt));
const G = 2600;
let cfg, texts, sounds = [], T = 0;           // T: đồng hồ chung (giây)
const mouse = { x: 0, y: 0, vx: 0, vy: 0, at: -99, moved: -99 };
const world = { wins: [], busy: false, full: false, focus: null }; // cửa sổ, đơn vị là px của lớp vẽ
const pets = [];
const FLOOR = () => innerHeight;

/* ---------- Ảnh ---------- */
function loadImg(url) {
  return new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
}
// Xoá nền một màu (nếu có) và cắt viền trống để chân luôn chạm đất
function clean(img, removeBg) {
  const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data;
  const corners = [0, w - 1, (h - 1) * w, h * w - 1].map((i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2], d[i * 4 + 3]]);
  const bg = corners[0];
  const dist = (i, b) => Math.hypot(d[i * 4] - b[0], d[i * 4 + 1] - b[1], d[i * 4 + 2] - b[2]);
  const flat = corners.every((q) => q[3] > 250 && Math.hypot(q[0] - bg[0], q[1] - bg[1], q[2] - bg[2]) < 40);
  if (removeBg && flat) {
    const green = bg[1] > 120 && bg[1] > 1.4 * Math.max(bg[0], bg[2]);
    const tol = green ? 110 : 38;
    const seen = new Uint8Array(w * h), stack = [];
    const push = (i) => { if (!seen[i] && dist(i, bg) < tol) { seen[i] = 1; stack.push(i); } };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (stack.length) {
      const i = stack.pop(), x = i % w;
      if (x > 0) push(i - 1);
      if (x < w - 1) push(i + 1);
      if (i >= w) push(i - w);
      if (i < w * (h - 1)) push(i + w);
    }
    for (let i = 0; i < w * h; i++) {
      if (seen[i] || (green && dist(i, bg) < 60)) { d[i * 4 + 3] = 0; continue; }
      if (green) { // khử viền xanh sát nền
        const x = i % w;
        const edge = (x > 0 && seen[i - 1]) || (x < w - 1 && seen[i + 1]) || seen[i - w] || seen[i + w];
        if (edge) d[i * 4 + 1] = Math.min(d[i * 4 + 1], Math.max(d[i * 4], d[i * 4 + 2]));
      }
    }
    g.putImageData(im, 0, 0);
  }
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 16) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) return c;
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
  o.getContext('2d').drawImage(c, -x0, -y0);
  return o;
}

// Mỗi trạng thái dùng ảnh đầu tiên có trong danh sách
const POSES = {
  idle: ['dung'], sit: ['ngoi'], sleep: ['ngu'], happy: ['vui'], drag: ['keo'], fall: ['roi', 'keo'], fly: ['nem', 'keo'],
  chocma: ['xoa', 'vui'], culet: ['vui', 'xoa'], phung: ['doi', 'dung'], dua: ['chao', 'vui', 'dung'],
  splat: ['te', 'ngu'], getup: ['ngoi'], pat: ['xoa', 'vui'], crouch: ['nhun', 'dung'], jump: ['nhay', 'vui'], dance: ['mua', 'vui'], stretch: ['vuon', 'vui'],
  ledge: ['ngoi'], watch: ['lung', 'ngoi'], read: ['doc', 'ngoi'], chew: ['an', 'vui'], yum: ['ngon', 'vui'], yuck: ['do', 'keo'], spicy: ['cay', 'keo'],
  sulk: ['doi', 'ngoi'], hang: ['keo'], gather: ['hung', 'di', 'vui'], glide: ['bay', 'di', 'dung'], kneel: ['quy', 'ngoi'], tea: ['tra', 'quy', 'ngoi'], aim: ['nhun', 'dung'], tired: ['met', 'ngoi'], talk: ['noi', 'dung'], hifive: ['vui'], hug: ['vui'], reach: ['cho', 'dung'], offer: ['dung']
};
async function createImageArt(files) {
  const map = {};
  for (const f of files) {
    try {
      const img = await loadImg(f.url);
      if (f.ext === '.gif') map[f.name] = { el: img, w: img.naturalWidth, h: img.naturalHeight };
      else { const el = clean(img, cfg.xoaNen); map[f.name] = { el, w: el.width, h: el.height }; }
    } catch { console.error('Không đọc được ảnh', f.name); }
  }
  const names = Object.keys(map);
  if (!names.length) return null;
  const base = map.dung ? 'dung' : names[0];
  // Nhiều khung cho một động tác: mua1, mua2... hoặc di1, di2...
  const seqOf = (key) => names.filter((n) => new RegExp(`^${key}[-_ ]?\\d*$`).test(n)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  const frames = { walk: seqOf('di') };
  for (const st in POSES) for (const key of POSES[st]) { const q = seqOf(key); if (q.length) { frames[st] = q; break; } }
  if (frames.walk.length === 1) frames.walk.push(base);
  const wrap = document.createElement('div');
  Object.assign(wrap.style, { width: '0', height: '0' });
  for (const n of names) { Object.assign(map[n].el.style, { display: 'none', position: 'absolute', bottom: '0', transform: 'translateX(-50%)' }); wrap.append(map[n].el); }
  let cur = base, height = 200;
  return {
    el: wrap, isImage: true,
    has: (st) => !!(frames[st] && frames[st].length),
    own: (key) => seqOf(key).length > 0,
    cycle: () => height * 0.42,
    size: () => ({ w: map[cur].dw, h: map[cur].dh }),
    lieHalf: () => map[cur].dw * 0.4,
    pose(st, t, _talk, c) {
      const q = frames[st] && frames[st].length ? frames[st] : [base];
      const i = st === 'walk' ? Math.floor((((c.dist / this.cycle()) % 1) + 1) % 1 * q.length) : Math.floor(c.u * 8);
      const n = q[i % q.length];
      if (n !== cur || map[n].el.style.display === 'none') { map[cur].el.style.display = 'none'; map[n].el.style.display = 'block'; cur = n; }
    },
    setHeight(H) {
      height = H; const k = H / map[base].h;
      for (const n of names) {
        const m = map[n], s = Math.min(k, 1.25 * H / m.h, 1.6 * H / m.w);
        m.dw = m.w * s; m.dh = m.h * s; m.el.style.width = m.dw + 'px'; m.el.style.height = m.dh + 'px';
      }
    }
  };
}

/* ---------- Hạt hiệu ứng ---------- */
const parts = [];
function emit(kind, n, x, y, spread = 30, text) {
  for (let i = 0; i < n && parts.length < 90; i++) {
    const e = document.createElement('div'); e.className = 'fx ' + kind;
    e.textContent = text || { giot: '', heart: '♥', star: '★', note: '♪', z: 'z', dust: '', fire: '', puff: '', petal: '', leaf: '', foxfire: '', drop: '', moon: '✦', sweat: '' }[kind];
    document.body.append(e);
    const quick = kind === 'drop' || kind === 'dust' || kind === 'puff';
    parts.push({ e, x: x + rand(-spread, spread), y: y + rand(-6, 6), vx: kind === 'sweat' || kind === 'giot' ? 0 : quick ? rand(-90, 90) : kind === 'text' ? 0 : rand(-22, 22), vy: kind === 'sweat' ? 55 : kind === 'giot' ? rand(130, 190) : kind === 'petal' || kind === 'leaf' || kind === 'moon' ? rand(28, 62) : kind === 'foxfire' ? rand(-50, -20) : kind === 'drop' ? rand(-190, -90) : quick ? rand(-40, -5) : kind === 'fire' ? rand(-130, -70) : kind === 'text' ? -46 : rand(-70, -35), life: 0, max: quick || kind === 'giot' ? 0.5 : kind === 'petal' || kind === 'leaf' || kind === 'moon' ? rand(1.3, 2.2) : kind === 'foxfire' ? rand(0.5, 0.9) : kind === 'fire' ? rand(0.35, 0.6) : rand(0.9, 1.5) });
  }
}
function stepFx(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const q = parts[i]; q.life += dt; const k = q.life / q.max;
    if (k >= 1) { q.e.remove(); parts.splice(i, 1); continue; }
    q.x += q.vx * dt; q.y += q.vy * dt;
    q.e.style.opacity = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
    q.e.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%, -50%) scale(${0.7 + k * 0.6})`;
  }
}
// Tia sét đánh xuống và mũi tên bay ngang, dùng cho tiết mục của bộ trang phục
function flyEl(html, css, frames, ms) { const e = document.createElement('div'); e.className = 'shoot'; e.style.cssText = css; e.innerHTML = html; document.body.append(e); const a = e.animate(frames, { duration: ms, easing: 'linear', fill: 'forwards' }); a.onfinish = () => e.remove(); return a; }
function bolt(x, y) { let px = 0, d = 'M0 0'; const n = 7; for (let i = 1; i <= n; i++) { px = i === n ? 0 : rand(-26, 26); d += ` L${px.toFixed(0)} ${(y * i / n).toFixed(0)}`; } flyEl(`<svg width="1" height="${y}" style="overflow:visible;display:block"><path d="${d}" fill="none" stroke="#33304a" stroke-width="15" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ffd34d" stroke-width="9" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fffbe0" stroke-width="3.5" stroke-linejoin="round"/></svg>`, `left:${x}px;top:0`, [{ opacity: 1 }, { opacity: 0.2, offset: 0.2 }, { opacity: 1, offset: 0.32 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], 620); }
function arrow(p) { const s = p.H / 300, x = p.x + p.dir * p.H * 0.3, y = p.y - p.H * 0.4, end = p.dir > 0 ? innerWidth + 80 : -80, d = Math.abs(end - x); gunSound('pop'); flyEl(`<svg width="${64 * s}" height="${20 * s}" viewBox="0 0 64 20" style="display:block"><path d="M6 10 H54" stroke="#33304a" stroke-width="6" stroke-linecap="round"/><path d="M6 10 H54" stroke="#d9a35c" stroke-width="2.4"/><path d="M50 4 L62 10 L50 16Z" fill="#c3cedb" stroke="#33304a" stroke-width="2.6" stroke-linejoin="round"/><path d="M4 4 l8 6 l-8 6" fill="none" stroke="#d63a3f" stroke-width="3"/></svg>`, `left:0;top:0`, [{ transform: `translate(${x}px, ${y}px) scaleX(${p.dir})` }, { transform: `translate(${(x + end) / 2}px, ${y - 14 * s}px) scaleX(${p.dir})` }, { transform: `translate(${end}px, ${y + 6 * s}px) scaleX(${p.dir})` }], Math.max(260, d / 1.5)); }
function corkShot(p, to) { const s = p.H / 300, x = p.x + p.dir * p.H * 0.38, y = p.y - p.H * 0.46, end = to === undefined ? (p.dir > 0 ? innerWidth + 40 : -40) : to; gunSound('pop'); flyEl(`<svg width="${22 * s}" height="${22 * s}" viewBox="0 0 24 24" style="display:block"><path d="M5 4 H19 L17 20 H7Z" fill="#d9a35c" stroke="#33304a" stroke-width="3" stroke-linejoin="round"/></svg>`, 'left:0;top:0', [{ transform: `translate(${x}px, ${y}px) rotate(0deg)` }, { transform: `translate(${end}px, ${y + (to === undefined ? 30 * s : 0)}px) rotate(${p.dir * 1800}deg)` }], Math.max(to === undefined ? 240 : 120, Math.abs(end - x) / (to === undefined ? 1.7 : 3))); }
