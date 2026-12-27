// Mini game cho ăn: món ăn bay vào từ bốn phía, kéo hoặc ném vào miệng trợ lý
const st = window.STROKE = 'stroke="#3a3346" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const FOODS = {
  banhbao: ['bánh bao', '<path d="M6 33 Q4 14 24 11 Q44 14 42 33 Q40 41 24 41 Q8 41 6 33Z" fill="#fffaf0"/><path d="M24 11 q-6 5 -9 13 M24 11 q0 7 0 12 M24 11 q6 5 9 13" fill="none" stroke-width="2"/><circle cx="24" cy="11" r="2.600" fill="#e8574f" stroke-width="1.600"/>'],
  keoholo: ['kẹo hồ lô', '<path d="M24 4 V46" stroke-width="4"/><path d="M24 4 V46" stroke="#e2b872" stroke-width="1.800"/><circle cx="24" cy="11" r="7" fill="#e23b3f"/><circle cx="24" cy="22" r="7.500" fill="#e23b3f"/><circle cx="24" cy="33.500" r="7.500" fill="#e23b3f"/><path d="M20 9 q1 -3 4 -3 M20 20 q1 -3 4 -3 M20 31 q1 -3 4 -3" stroke="#fff" fill="none" stroke-width="2"/>'],
  dao: ['trái đào', '<path d="M24 14 Q40 6 42 24 Q42 40 24 43 Q6 40 6 24 Q8 6 24 14Z" fill="#ffb09c"/><path d="M24 14 q-5 12 0 28" fill="none" stroke="#e87e74" stroke-width="2.200"/><path d="M24 13 q3 -10 14 -8 q-3 9 -14 8z" fill="#86c267"/>'],
  trungthu: ['bánh trung thu', '<path d="M24 8 q5 -4 8 1 q7 -1 7 6 q6 4 2 9 q4 6 -2 9 q0 7 -7 6 q-3 5 -8 1 q-5 4 -8 -1 q-7 1 -7 -6 q-6 -3 -2 -9 q-4 -5 2 -9 q0 -7 7 -6 q3 -5 8 -1z" fill="#d9954a"/><circle cx="24" cy="24" r="9" fill="#e9b368" stroke-width="2"/><path d="M24 18 v12 M18 24 h12" stroke-width="2"/>'],
  tra: ['trà sữa', '<path d="M26 14 L31 3" stroke-width="5"/><path d="M26 14 L31 3" stroke="#ef8354" stroke-width="2.200"/><path d="M11 14 H37 L34 44 H14Z" fill="#e8c39e"/><path d="M9 14 H39" stroke-width="4"/><g fill="#5b3a2c" stroke="none"><circle cx="18" cy="39" r="2.600"/><circle cx="24" cy="36" r="2.600"/><circle cx="30" cy="39" r="2.600"/><circle cx="21" cy="33" r="2.400"/><circle cx="28" cy="31" r="2.400"/></g>'],
  matong: ['mật ong', '<path d="M10 16 H38 Q42 28 38 42 H10 Q6 28 10 16Z" fill="#f6b53c"/><path d="M12 8 H36 V16 H12Z" fill="#fff3dc"/><path d="M13 24 H35 V34 H13Z" fill="#fff3dc" stroke-width="2"/><path d="M24 25.500 l3 1.700 v3.400 l-3 1.700 l-3 -1.700 v-3.400z" fill="#f6b53c" stroke-width="1.600"/>'],
  banhtrang: ['bánh quy trăng', '<path d="M31 7 A18 18 0 1 0 42 33 A15 15 0 0 1 31 7Z" fill="#f4d58a"/><g fill="#9b6a3d" stroke="none"><circle cx="15" cy="22" r="2.200"/><circle cx="20" cy="32" r="2.200"/><circle cx="30" cy="36" r="2"/><circle cx="21" cy="15" r="1.800"/></g>'],
  dau: ['dâu tây', '<path d="M24 14 Q40 10 40 22 Q36 38 24 44 Q12 38 8 22 Q8 10 24 14Z" fill="#ee4b55"/><path d="M12 12 q6 -4 12 0 q6 -4 12 0 q-5 6 -12 5 q-7 1 -12 -5z M24 12 V6" fill="#7fbf5c"/><path d="M17 24 v2 M24 26 v2 M31 24 v2 M20 33 v2 M28 33 v2" stroke="#ffe29a" stroke-width="2"/>'],
  ot: ['trái ớt', '<path d="M15 13 Q28 10 31 20 Q34 34 43 38 Q26 45 17 30 Q12 21 15 13Z" fill="#e0342f"/><path d="M14 15 q2 -6 10 -4 M17 11 Q14 5 9 5" fill="none" stroke="#3a3346" stroke-width="6"/><path d="M14 15 q2 -6 10 -4 M17 11 Q14 5 9 5" fill="none" stroke="#6fae4c" stroke-width="2.600"/>'],
  khoqua: ['khổ qua', '<path d="M7 37 Q4 27 16 17 Q30 5 41 9 Q46 20 33 32 Q18 45 7 37Z" fill="#7dbb58"/><path d="M12 33 q3 -9 12 -15 M19 36 q4 -9 14 -15 M27 13 q5 -3 9 -2" fill="none" stroke="#4d8a37" stroke-width="2.400"/>'],
  thuoc: ['chén thuốc bắc', '<path d="M5 20 H43 Q42 40 24 41 Q6 40 5 20Z" fill="#e9e4da"/><ellipse cx="24" cy="20" rx="19" ry="6" fill="#4b3326"/><path d="M17 11 q-3 -4 0 -7 M26 11 q-3 -4 0 -7" fill="none" stroke="#8d9a74"/>'],
  hanh: ['hành tây', '<path d="M24 11 Q43 16 42 30 Q39 42 24 42 Q9 42 6 30 Q5 16 24 11Z" fill="#c78bb8"/><path d="M24 11 Q16 24 20 41 M24 11 Q32 24 28 41 M24 11 q-3 -5 -5 -6 M24 11 q2 -5 5 -7" fill="none" stroke-width="2"/>'],
  vo: ['chiếc vớ cũ', '<path d="M15 5 H31 V25 Q43 29 42 37 Q40 43 28 42 Q15 40 15 28Z" fill="#cfd6dc"/><path d="M15 11 H31" stroke="#7a8fa6" stroke-width="3"/><path d="M29 33 h7 M32.500 30 v6" stroke="#b86a55" stroke-width="2"/><path d="M6 20 q3 -3 0 -7 M9 31 q-4 -3 -1 -7" fill="none" stroke="#9aa86a" stroke-width="2"/>']
};
const TASTE = {
  linhnhi: { love: ['keoholo', 'banhbao'], like: ['dao', 'trungthu', 'tra'], ok: ['dau', 'matong', 'banhtrang'], bad: ['khoqua', 'thuoc', 'hanh', 'vo'] },
  lunette: { love: ['matong', 'banhtrang'], like: ['dau', 'tra', 'dao'], ok: ['banhbao', 'keoholo', 'trungthu'], bad: ['khoqua', 'thuoc', 'hanh', 'vo'] },
  mai: { love: ['trungthu', 'dau'], like: ['banhbao', 'banhtrang', 'keoholo'], ok: ['dao', 'tra', 'matong'], bad: ['khoqua', 'thuoc', 'hanh', 'vo'] }
};
const GOOD = ['banhbao', 'keoholo', 'dao', 'trungthu', 'tra', 'matong', 'banhtrang', 'dau'], BAD = ['ot', 'ot', 'khoqua', 'thuoc', 'hanh', 'vo'];
function foodEl(id, size) {
  const e = document.createElement('div'); e.className = 'food'; e.style.width = e.style.height = size + 'px'; e.style.margin = '0';
  e.innerHTML = `<svg viewBox="0 0 48 48" width="${size}" height="${size}"><g ${st}>${FOODS[id][1]}</g></svg>`; e.style.transform = 'translate(-999px, -999px)'; document.body.append(e); return e;
}
// Phản ứng sau khi nuốt; trả về điểm
function react(p, id, game = true) {
  const t = TASTE[p.id] || TASTE.linhnhi, h = p.H;
  if (id === 'ot') { p.set('spicy', 2.3); p.say('cay'); return -2; }
  if (t.bad.includes(id)) { p.set('yuck', 1.7); p.say('do', { mon: FOODS[id][0] }); return -2; }
  if (t.love.includes(id)) { p.set('yum', 1.5); p.say('thich', { mon: FOODS[id][0] }); emit('heart', 6, p.x, p.y - p.ph * 0.9, h * 0.35); return 3; }
  p.set('happy', 0.9); if (!game || Math.random() < 0.5) p.say('ngon', { mon: FOODS[id][0] }); emit('star', 3, p.x, p.y - p.ph * 0.9, h * 0.3); return t.like.includes(id) ? 2 : 1;
}

const food = {
  on: false, left: 0, score: 0, combo: 0, items: [], held: null, best: 0, spawn: 0, hud: null, eaten: 0,
  start() {
    if (this.on || focus.on) return; stopGames(); Object.assign(this, { on: true, left: 45, score: 0, combo: 0, top: 0, eaten: 0, spawn: 0.4, held: null });
    this.hud = this.hud || $('hud'); this.hud.classList.add('on'); this.note = 'Kéo hoặc ném món ngon vào miệng!'; this.noteTill = T + 5;
    for (const p of pets) { p.interrupt(); p.chaseEnd = 0; if (!BUSY.includes(p.state)) p.set('reach'); } pets[0].say('batdauan');
  },
  stop(quit) {
    if (!this.on) return; this.on = false; for (const i of this.items) i.el.remove(); this.items = []; this.held = null; this.hud.classList.remove('on');
    const s = Math.max(0, this.score), rec = s > this.best; if (rec) { this.best = s; chibi.best(s); }
    for (const p of pets) { if (BUSY.includes(p.state)) continue; if (s >= 12) p.set('dance', 4); else p.set(quit ? 'idle' : 'happy', 2); }
    if (quit && !this.eaten) return;
    pets[0].say(s >= 25 ? 'ketquagioi' : s >= 12 ? 'ketquakha' : s > 0 ? 'ketquait' : 'ketquakhong', { diem: s });
    if (rec && s > 0) emit('text', 1, pets[0].x, pets[0].y - pets[0].ph - 30, 4, 'Kỷ lục mới!');
    if (!quit) { chibi.stat('an_diem', s); chibi.stat('an_combo', this.top || 0); chibi.task('an', s); chibi.task('van', 'an'); }
    if (s >= 5) { wallet(Math.floor(s / 5) + 1); emit('text', 1, pets[0].x, pets[0].y - pets[0].ph - 56, 4, `+${Math.floor(s / 5) + 1} ★`); }
    const g = Math.min(10, Math.round(s / 4)); if (g > 0) for (const p of pets) p.gain(g);
  },
  add() {
    const gold = Math.random() < 0.07, id = Math.random() < 0.64 || gold ? pick(GOOD) : pick(BAD), size = clampTo(pets[0].H * 0.34, 52, 96), side = pick(['l', 'r', 'l', 'r', 't', 'b']), W = innerWidth, V = innerHeight, sp = 1 + (45 - this.left) / 60;
    const it = { id, size, gold, el: foodEl(id, size), t: 0, life: gold ? 6 : 11, rot: rand(-30, 30), vr: rand(-120, 120), ph: rand(0, 6), move: pick(['arc', 'wave', 'drift']), toss: 0, bounce: 0 };
    if (gold) it.el.classList.add('gold');
    if (side === 'l' || side === 'r') { const s = side === 'l' ? 1 : -1; it.x = s > 0 ? -size : W + size; it.y = rand(V * 0.15, V * 0.65); it.vx = s * rand(130, 260) * sp; it.vy = it.move === 'arc' ? rand(-420, -120) : rand(-30, 30); }
    else if (side === 't') { it.x = rand(W * 0.1, W * 0.9); it.y = -size; it.vx = rand(-90, 90); it.vy = rand(60, 140) * sp; it.move = pick(['wave', 'drift', 'arc']); }
    else { it.x = rand(W * 0.1, W * 0.9); it.y = V + size; it.vx = rand(-140, 140); it.vy = -rand(900, 1250); it.move = 'arc'; }
    this.items.push(it);
  },
  hit(x, y) { for (let k = this.items.length - 1; k >= 0; k--) { const i = this.items[k]; if (Math.hypot(x - i.x, y - i.y) < i.size * 0.62) return i; } return null; },
  nearest(it) { let b = null, d = 1e9; for (const p of pets) { if (p.state !== 'reach') continue; const m = p.mouth(), k = Math.hypot(m.x - it.x, m.y - it.y); if (k < d) { d = k; b = p; } } return [b, d]; },
  step(dt) {
    if (!this.on) return;
    this.left -= dt; if (this.left <= 0) { this.stop(); return; }
    if ((this.spawn -= dt) <= 0 && this.items.length < 8) { this.spawn = rand(0.6, 1.15); this.add(); }
    for (let k = this.items.length - 1; k >= 0; k--) {
      const i = this.items[k]; i.t += dt;
      if (i === this.held) { const ox = i.x, oy = i.y; i.x = mouse.x; i.y = mouse.y; i.rot = approach(i.rot, clampTo((i.x - ox) * 3, -30, 30), 10, dt); }
      else {
        i.x += i.vx * dt; i.y += i.vy * dt; i.rot += i.vr * dt;
        if (i.toss > 0) { i.toss -= dt; i.vy += 1500 * dt; }
        else if (i.move === 'arc') i.vy += 620 * dt; else if (i.move === 'wave') i.y += Math.sin(i.t * 4 + i.ph) * 95 * dt; else { i.vy = approach(i.vy, Math.sin(i.t * 1.3 + i.ph) * 60, 1.2, dt); i.vx += Math.cos(i.t * 1.7 + i.ph) * 60 * dt; }
        if (i.y > innerHeight - i.size * 0.45 && i.vy > 0) { i.y = innerHeight - i.size * 0.45; i.vy *= -0.62; i.vr *= 0.8; if (Math.abs(i.vy) < 70) i.vy = 0; }
        const out = i.x < -i.size * 1.6 || i.x > innerWidth + i.size * 1.6 || i.t > i.life; if (out) { i.el.remove(); this.items.splice(k, 1); continue; }
      }
      const [p, d] = this.nearest(i);
      if (p && (i === this.held || i.toss > 0)) { p.open = Math.max(p.open, clampTo(1.5 - d / (p.H * 0.75), 0, 1)); if (d < p.H * (i === this.held ? 0.17 : 0.27)) { this.eat(p, i, k); continue; } }
      const fade = i === this.held ? 1 : clampTo((i.life - i.t) / 1.2, 0, 1);
      i.el.style.opacity = fade; i.el.style.transform = `translate(${i.x}px, ${i.y}px) translate(-50%,-50%) rotate(${i.rot}deg) scale(${i === this.held ? 1.15 : 1})`;
    }
    this.hud.children[0].textContent = Math.ceil(this.left) + 's'; this.hud.children[1].textContent = this.score + ' điểm'; this.hud.children[2].textContent = T < this.noteTill ? this.note : this.combo > 1 ? `Combo x${this.combo}` : `Kỷ lục ${this.best}`;
  },
  eat(p, i, k) {
    const tossed = i !== this.held && i.toss > 0; if (i === this.held) this.held = null; i.el.remove(); this.items.splice(k, 1); this.eaten++; p.open = 0;
    let s = react(p, i.id); if (s > 0) { chibi.task('ngon', 1); this.combo++; this.top = Math.max(this.top || 0, this.combo); s += Math.min(3, Math.floor(this.combo / 3)); if (tossed) s += 2; if (i.gold) s += 5; } else this.combo = 0;
    this.score += s; const m = p.mouth(); emit('text', 1, m.x + p.H * 0.35, m.y - p.H * 0.2, 4, (s > 0 ? '+' : '−') + Math.abs(s) + (tossed && s > 0 ? ' Ném trúng!' : ''));
  },
  guide(p, dt) { // nhìn theo món đang cầm, chậm rãi đi về phía đó
    const h = this.held, tx = h ? h.x : null; if (tx === null) { p.moving = false; return; }
    if (Math.abs(tx - p.x) > p.H * 0.12) p.dir = tx > p.x ? 1 : -1;
    const others = pets.find((o) => o !== p && Math.abs(o.x - p.x) < p.H * 0.7 && Math.sign(o.x - p.x) === p.dir); if (Math.abs(tx - p.x) > p.H * 0.6 && !others) { const [a, b] = p.range(); p.x = clampTo(p.x + p.dir * 55 * dt, a, b); }
  }
};

/* ---------- Hẹn giờ tập trung ---------- */
const focus = {
  on: false, left: 0, total: 0, last: 0,
  start(min) {
    stopGames();
    Object.assign(this, { on: true, left: min * 60, total: min, told: 0, last: Date.now() });
    for (const p of pets) { p.interrupt(); p.chaseEnd = 0; if (!BUSY.includes(p.state)) p.set('read'); } pets[0].say('doc');
  },
  stop(done) {
    if (!this.on) return; this.on = false; for (const p of pets) { p.tag.classList.remove('on'); if (!BUSY.includes(p.state)) p.set(done ? 'happy' : 'stretch', done ? 5 : 2.4); }
    if (done) { pets[0].say('xong', { phut: this.total }); chime(); for (const p of pets) p.gain(Math.max(2, Math.round(this.total / 4))); }
  },
  step() {
    if (!this.on) return; const now = Date.now(); this.left -= Math.min(5, (now - this.last) / 1000); this.last = now; // tính theo đồng hồ thật, bỏ qua lúc máy ngủ
    const gone = Math.floor((this.total * 60 - Math.max(0, this.left)) / 60 + 1e-6); if (gone > this.told) { chibi.task('doc', gone - this.told); this.told = gone; }
    if (this.left <= 0) { this.stop(true); return; }
    const s = Math.ceil(this.left), t = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, el = pets[0].tag; if (el.textContent !== t) el.textContent = t; el.classList.toggle('on', !BUSY.includes(pets[0].state));
  }
};
function chime() {
  if (cfg.giong === 'tat' || !cfg.amLuong) return; const c = new AudioContext(), t = c.currentTime + 0.05;
  [784, 988, 1319].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t + i * 0.16); g.gain.linearRampToValueAtTime(0.16 * cfg.amLuong, t + i * 0.16 + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.16 + 0.9); o.connect(g).connect(c.destination); o.start(t + i * 0.16); o.stop(t + i * 0.16 + 1); }); setTimeout(() => c.close(), 2000);
}
