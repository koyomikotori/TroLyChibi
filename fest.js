// Ngày đặc biệt trong năm: đếm ngược giao thừa, pháo hoa, chúc mừng, quà
// Đổi dương lịch sang âm lịch Việt Nam (múi giờ 7), theo thuật toán của Hồ Ngọc Đức
const lunar = (() => {
  const F = Math.floor, R = Math.PI / 180;
  const jd = (d, m, y) => { const a = F((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3; return d + F((153 * M + 2) / 5) + 365 * Y + F(Y / 4) - F(Y / 100) + F(Y / 400) - 32045; };
  const moon = (k) => { // ngày Sóc thứ k
    const t = k / 1236.85, t2 = t * t, t3 = t2 * t, m = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3, p = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3, f = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3, s = (x) => Math.sin(x * R);
    let j = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3 + 0.00033 * s(166.56 + 132.87 * t - 0.009173 * t2);
    j += (0.1734 - 0.000393 * t) * s(m) + 0.0021 * s(2 * m) - 0.4068 * s(p) + 0.0161 * s(2 * p) - 0.0004 * s(3 * p) + 0.0104 * s(2 * f) - 0.0051 * s(m + p) - 0.0074 * s(m - p) + 0.0004 * s(2 * f + m) - 0.0004 * s(2 * f - m) - 0.0006 * s(2 * f + p) + 0.001 * s(2 * f - p) + 0.0005 * s(2 * p + m);
    const dt = t < -11 ? 0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3 : -0.000278 + 0.000265 * t + 0.000262 * t2; return F(j - dt + 0.5 + 7 / 24);
  };
  const sun = (n) => { const t = (n - 2451545.5 - 7 / 24) / 36525, m = (357.5291 + 35999.0503 * t - 0.0001559 * t * t) * R, l = 280.46645 + 36000.76983 * t + 0.0003032 * t * t + (1.9146 - 0.004817 * t) * Math.sin(m) + 0.019993 * Math.sin(2 * m) + 0.00029 * Math.sin(3 * m); return F((((l % 360) + 360) % 360) / 30); };
  const m11 = (y) => { const k = F((jd(31, 12, y) - 2415021) / 29.530588853), n = moon(k); return sun(n) >= 9 ? moon(k - 1) : n; };
  return (d, m, y) => { // trả về [ngày, tháng, tháng nhuận?]
    const n = jd(d, m, y), k = F((n - 2415021.076998695) / 29.530588853); let s = moon(k + 1); if (s > n) s = moon(k);
    let a = m11(y), b = a; if (a >= s) a = m11(y - 1); else b = m11(y + 1); const diff = F((s - a) / 29); let mon = diff + 11, leap = false;
    if (b - a > 365) { const q = F((a - 2415021.076998695) / 29.530588853 + 0.5); let i = 1, arc = sun(moon(q + 1)), last; do { last = arc; i++; arc = sun(moon(q + i)); } while (arc !== last && i < 14); const off = i - 1; if (diff >= off) { mon = diff + 10; leap = diff === off; } }
    if (mon > 12) mon -= 12; return [n - s + 1, mon, leap];
  };
})();
const LIXI = '<path d="M9 5 h30 v38 h-30z" fill="#d6323a"/><path d="M9 5 h30 v8 q-15 11 -30 0z" fill="#f05a4e"/><circle cx="24" cy="27" r="7.500" fill="#ffd34d"/><path d="M21 27 h6 M24 24 v6" stroke="#a8641e" stroke-width="2.200"/>';
const FEST = {
  nammoi: { title: (y) => `Chúc mừng năm mới ${y}!`, fire: true }, tet: { title: () => 'Chúc mừng năm mới!', fire: true, warm: true }, sinhnhat: { title: () => 'Chúc mừng sinh nhật!', fire: true },
  trungthu: { title: () => 'Trung thu vui vẻ!', bits: ['🏮', '⭐', '🥮'], up: true }, halloween: { title: () => 'Halloween vui vẻ!', bits: ['🎃', '🦇', '🍬'], up: true }, noel: { title: () => 'Giáng sinh an lành!', bits: ['❄️', '❄️', '⭐'] }
};
const fest = {
  on: false, done: {}, skew: 0, next: 0, parts: [], el: null,
  now() { return new Date(Date.now() + this.skew); },
  key(d) { return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; },
  of(d) { // những dịp rơi vào ngày d
    const a = d.getDate(), b = d.getMonth() + 1, y = d.getFullYear(), l = lunar(a, b, y), out = [], [p, q] = String(cfg.sinhNhat || '').split('/').map(Number);
    if (q && b === q && a === Math.min(p, new Date(y, q, 0).getDate())) out.push('sinhnhat');
    if (a === 1 && b === 1) out.push('nammoi'); if (l[1] === 1 && l[0] <= 3 && !l[2]) out.push('tet'); if (l[1] === 8 && l[0] === 15 && !l[2]) out.push('trungthu'); if (a === 31 && b === 10) out.push('halloween'); if (b === 12 && (a === 24 || a === 25)) out.push('noel'); return out;
  },
  free() { const p = pets[0]; return p && p.greeted && !playing() && !focus.on && !world.full && !BUSY.includes(p.state) && !['present', 'stroll', 'sulk'].includes(p.state); },
  open() { // một vùng nhỏ phía trên đầu NPC
    this.close(); const p = pets[0], W = Math.min(600, innerWidth * 0.5), V = Math.min(430, innerHeight * 0.55), x = clampTo(p.x - W / 2, 8, innerWidth - W - 8), y = clampTo(p.y - p.H * 0.9 - V, 8, innerHeight - V);
    const e = this.el = document.createElement('div'); e.className = 'fest'; e.style.cssText = `left:${x}px;top:${y}px;width:${W}px;height:${V}px`; const c = document.createElement('canvas'), k = this.dpr = Math.min(2, devicePixelRatio || 1); c.width = W * k; c.height = V * k; c.style.width = W + 'px'; c.style.height = V + 'px';
    this.txt = document.createElement('b'); e.append(c, this.txt); document.body.append(e); this.g = c.getContext('2d'); this.g.scale(k, k); Object.assign(this, { on: true, W, V, parts: [], spawn: 0 });
  },
  wear(id) { const m = ITEMS.MARKS.find((k) => k.stat === 'dip_' + id), it = m && ITEMS.WEAR[m.item]; for (const p of pets) { p.party = it ? { [it.slot]: m.item, ...(id === 'tet' ? { ao: p.id === 'lunette' ? 'aodaixanh' : 'aodaido' } : {}) } : null; p.dress(); } }, // cả nhóm mặc món của ngày đó tới hết lễ
  close() { if (this.el) this.wear(); if (this.el) this.el.remove(); this.el = null; this.parts = []; this.on = false; this.mode = ''; },
  stop() { if (this.on) this.close(); },
  countdown(id, at) { if (duo.now) duo.now.cancel(); this.open(); this.mode = 'dem'; this.id = id; this.at = at; this.sec = -1; this.txt.className = 'num'; pets[0].interrupt(); pets[0].set('happy', 3); pets[0].say('sapgiaothua'); },
  show(id, preview = false, long = false) {
    const f = FEST[id]; if (!f || !pets.length) return; if (preview) stopGames(); if (duo.now) duo.now.cancel(); this.open(); const d = this.now(), y = d.getFullYear() + (preview && d.getMonth() === 11 ? 1 : 0), p = pets[0];
    Object.assign(this, { mode: 'vui', id, f, preview, day: this.key(d), end: T + (long ? 26 : 14), dance: T + 3.2 }); this.txt.className = ''; this.txt.textContent = f.title(y); this.txt.style.fontSize = Math.min(30, this.W / 15) + 'px';
    this.wear(id); for (const q of pets) if (!BUSY.includes(q.state)) { q.interrupt(); if (q.perch === p.perch) q.set('happy', 3.4); } p.say('le' + id, { nam: y });
    if (!preview) { this.done[id] = this.day; chibi.fest(id, this.day); chibi.stat('dip_' + id, 1); wallet(20); emit('text', 1, p.x, p.y - p.ph - 34, 4, '+20 ★'); for (const q of pets) q.gain(5, q !== p); }
  },
  step(dt) {
    if (this.on) { this.draw(dt); return; }
    if (T < this.next || !pets.length) return; this.next = T + 0.25; const d = this.now();
    if (d.getHours() === 23 && d.getMinutes() === 59 && d.getSeconds() >= 45 && d.getSeconds() < 57 && this.free()) { const n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), id = this.of(n).find((k) => k === 'nammoi' || (k === 'tet' && lunar(n.getDate(), n.getMonth() + 1, n.getFullYear())[0] === 1)); if (id) { this.countdown(id, +n); return; } }
    if (T < 25 || !this.free() || world.busy || pets[0].talking() || pets[0].script) return; const key = this.key(d), id = this.of(d).find((k) => this.done[k] !== key); if (id) this.show(id);
  },
  finish() { const id = this.id, real = !this.preview, p = pets[0]; this.close(); if (id === 'tet' && p && this.free()) { if (duo.now) duo.now.cancel(); p.interrupt(); if (real) p.hand('lixi', LIXI); } },
  /* ---- Vẽ ---- */
  draw(dt) {
    const g = this.g, { W, V } = this; g.clearRect(0, 0, W, V);
    if (this.mode === 'dem') { const s = Math.ceil((this.at - this.now()) / 1000); if (s <= 0) { this.show(this.id, false, true); return; } if (s !== this.sec) { this.sec = s; this.txt.textContent = s; if (s <= 10) gunSound('tick'); } return; }
    const left = this.end - T; if (left <= 0 && !this.parts.length || left < -4) { this.finish(); return; }
    if (this.dance && T > this.dance) { this.dance = 0; for (const q of pets) if (CALM.includes(q.state) || q.state === 'happy') q.set('dance', Math.max(3, left - 1)); }
    this.txt.style.opacity = clampTo(left / 1.2, 0, 1);
    for (const a of pets) for (const b of pets) if (a !== b && a.perch === b.perch && !BUSY.includes(a.state) && !BUSY.includes(b.state)) { const d = a.x - b.x || 0.1, need = a.H * 0.74 - Math.abs(d); if (need > 0) { const [lo, hi] = a.range(); a.x = clampTo(a.x + Math.sign(d) * Math.min(need, 70 * dt), lo, hi); } } // đứng giãn ra cho dễ nhìn
    if (left > 0.5 && (this.spawn -= dt) <= 0) {
      if (this.f.fire) { this.spawn = rand(0.35, 0.85); const x = rand(W * 0.24, W * 0.76), y = rand(V * 0.26, V * 0.5); this.parts.push({ k: 'r', x: x + rand(-30, 30), y: V, tx: x, ty: y, t: 0, life: rand(0.6, 0.85), hue: this.f.warm ? pick([0, 12, 42, 48, 340]) : rand(0, 360) }); }
      else { this.spawn = 0.22; const up = this.f.up; this.parts.push({ k: 'e', s: pick(this.f.bits), x: rand(20, W - 20), y: up ? V : 0, vy: (up ? -1 : 1) * rand(38, 70), ph: rand(0, 6), z: rand(15, 27), t: 0, life: V / 55 }); }
    }
    g.lineCap = 'round';
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i]; p.t += dt; const k = p.t / p.life; if (k >= 1) { this.parts.splice(i, 1); if (p.k === 'r') this.burst(p); continue; }
      if (p.k === 'r') { const e = 1 - (1 - k) * (1 - k), x = p.x + (p.tx - p.x) * e, y = p.y + (p.ty - p.y) * e; g.strokeStyle = `hsl(${p.hue} 95% 68%)`; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - (p.tx - p.x) * 0.06, y + 16 * (1 - k) + 3); g.stroke(); }
      else if (p.k === 's') { const f = Math.exp(-2.4 * dt); p.vx *= f; p.vy = p.vy * f + 62 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const h = p.tail; h.push(p.x, p.y); if (h.length > 22) h.splice(0, 2);
        const a = Math.min(1, (1 - k) * 1.8) * (k > 0.55 ? 0.65 + 0.35 * Math.sin(T * 40 + p.ph) : 1); g.strokeStyle = `hsl(${p.hue} 100% ${66 - k * 12}%)`; g.beginPath(); g.moveTo(h[0], h[1]); for (let j = 2; j < h.length; j += 2) g.lineTo(h[j], h[j + 1]);
        g.globalAlpha = a * 0.28; g.lineWidth = 8 * (1 - k * 0.5); g.stroke(); g.globalAlpha = a; g.lineWidth = 3.2 * (1 - k * 0.5); g.stroke(); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(p.x, p.y, 2.4 * (1 - k * 0.6), 0, 7); g.fill(); g.globalAlpha = 1; }
      else { p.y += p.vy * dt; g.globalAlpha = Math.min(1, k * 6, (1 - k) * 4) * clampTo((left + 3) / 2, 0, 1); g.font = `${p.z}px "Segoe UI Emoji", "Noto Color Emoji", sans-serif`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(p.s, p.x + Math.sin(p.t * 1.6 + p.ph) * 14, p.y); g.globalAlpha = 1; }
    }
  },
  burst(p) { // giữ tia pháo trong vùng, không tràn ra chỗ khác
    const n = 48, R = Math.min(p.tx, this.W - p.tx, p.ty, this.V - p.ty, 165) * 2.3, ring = Math.random() < 0.3, two = Math.random() < 0.4 ? (p.hue + 45) % 360 : p.hue; gunSound('boom');
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rand(-0.05, 0.05), v = R * (ring ? 0.95 : i % 2 ? rand(0.8, 1) : rand(0.35, 0.65)); this.parts.push({ k: 's', x: p.tx, y: p.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, tail: [], ph: rand(0, 6), life: rand(1.1, 1.8), hue: i % 2 ? p.hue : two }); }
  }
};
