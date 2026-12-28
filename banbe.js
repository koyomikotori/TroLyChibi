// NPC chơi với chính bạn: bắt tay, dắt đi, đập tay, oẳn tù tì; để ý giờ giấc và pin; giấy nhớ
const TAY = {
  bao: '<path d="M14 27 V13.500 a3 3 0 0 1 6 0 V8.500 a3 3 0 0 1 6 0 V10 a3 3 0 0 1 6 0 V15 a3 3 0 0 1 6 0 V30 Q38 44 26 44 Q18 44 14 37 L6.500 28.500 a3.200 3.200 0 0 1 5 -4z"/><path d="M20 14 V23 M26 10 V22 M32 15 V23" fill="none" stroke-width="2.200"/>',
  bua: '<path d="M10 23 Q10 14 17 14.500 Q20 10.500 24.500 13 Q29 10.500 32 14.500 Q39 14 39 22 V30 Q38 42 25 42 Q11 42 10 31Z"/><path d="M17.500 15 V23 M24.500 13.500 V23 M31.500 15 V23" fill="none" stroke-width="2.200"/><path d="M11 27 Q21 21.500 28 26.500 Q30 32.500 21 33" fill="none" stroke-width="2.600"/>',
  keo: '<path d="M14 26 L8.500 10 a3.300 3.300 0 0 1 6.200 -2.300 L22 22 L27 6.500 a3.300 3.300 0 0 1 6.300 2 L30 24.500 Q39 25 38.500 32 Q37 44 25 44 Q13 44 12 34 Q11.500 29 14 26Z"/><path d="M30 24.500 Q24 25 25 30.500 M24 33 Q30 29 34 34" fill="none" stroke-width="2.200"/>'
};
const TAYTEN = { bua: 'Búa', bao: 'Bao', keo: 'Kéo' }, AN = { bua: 'keo', keo: 'bao', bao: 'bua' }, THUA = { keo: 'bua', bao: 'keo', bua: 'bao' }; // AN[x]: món bị x thắng, THUA[x]: món thắng x
const tayEl = (k, z) => `<svg viewBox="0 0 48 48" width="${z}" height="${z}" fill="#ffe3cf" stroke="#33304a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${TAY[k]}</svg>`;
const inEl = (e, x, y, m = 0) => { const r = e.getBoundingClientRect(); return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; };
const elBox = (e, m = 0) => { const r = e.getBoundingClientRect(); return [r.left - m, r.top - m, r.right + m, r.bottom + m]; };

const ban = {
  now: null, glow: null, next: 420, target: null, stars: -999,
  pickPet(p) { p = p && pets.includes(p) ? p : pets.includes(this.target) ? this.target : pets[0]; return p && !BUSY.includes(p.state) && !['stroll', 'present'].includes(p.state) && p.greeted ? p : null; },
  start(kind, p, tuMoi = false) {
    if (playing()) stopGames(); if (this.now) this.end(true); p = this.pickPet(p); if (!p) return false;
    p.stay = null; p.interrupt(); if (sky.acts) for (const a of [...sky.acts]) if (a.p === p) a.cancel(); p.lastTouch = T; if (Math.abs(mouse.x - p.x) > 8) p.dir = mouse.x > p.x ? 1 : -1;
    const m = this.now = { kind, p, at: T, phase: 'moi', els: [], cancel: () => { if (this.now === m) this.end(true); } }; p.script = m; p.vx = 0; p.handA = 82; p.vui = false; p.set('dua');
    if (kind === 'tay') { m.till = T + (tuMoi ? 9 : 14); m.lac = 0; m.xa = 0; m.run = 0; m.d = 0; p.say('moibattay'); this.hint('Giữ chuột vào tay mình: lắc để bắt tay, kéo để dắt đi'); if (p.art.isImage) this.palm(); }
    else if (kind === 'dap') { m.i = 0; m.till = T + (tuMoi ? 9 : 14); m.trick = Math.random() < 0.4; p.say('moidaptay'); this.hint('Bấm vào bàn tay'); this.palm(); }
    else { p.say('moioan'); m.ban = m.npc = 0; m.till = T + 40; this.board(); }
    return true;
  },
  /* Bấm thẳng vào bàn tay, không cần menu: giữ = nắm tay, bấm đúp = đập tay, bấm ba cái = oẳn tù tì */
  catchHand(p, x, y) {
    if (this.now) this.end(true); p.stay = null; p.interrupt(); p.lastTouch = T; p.dir = x >= p.x ? 1 : -1;
    const m = this.now = { kind: 'tay', nhanh: true, p, at: T, phase: 'cam', els: [], lac: 0, xa: 0, run: 0, d: 0, ly: y, x, y, t1: T, till: T + 60, cancel: () => { if (this.now === m) this.end(true); } }; p.script = m; p.vx = 0; p.vui = false; p.set('dua'); this.aimHand(x, y); grab = { tay: p };
  },
  tap(m) { // vừa bấm một cái vào tay: giơ tay lên chờ cú đập
    m.kind = 'dap'; m.mot = true; m.phase = 'moi'; m.i = 0; m.fx = m.x - m.p.x; m.fy = m.y - m.p.y; m.till = T + 1.2; m.p.vx = 0; this.palm(); gunSound('tick');
  },
  shine() { // bàn tay sáng lên khi rê chuột tới
    let h = null; if (!this.now && !grab && !playing() && !focus.on && !tea.on && T - mouse.moved < 8) { const p = petAt(mouse.x, mouse.y); h = p && p.handAt(mouse.x, mouse.y); } if (!h) { if (this.glow) this.glow.style.opacity = 0; return; }
    if (!this.glow) { this.glow = document.createElement('div'); this.glow.className = 'sangtay'; document.body.append(this.glow); } const z = h.R * 2; this.glow.style.opacity = 1; this.glow.style.width = this.glow.style.height = z + 'px'; this.glow.style.transform = `translate(${h.x - z / 2}px, ${h.y - z / 2}px)`;
  },
  add(cls, html) { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; document.body.append(e); this.now.els.push(e); return e; },
  hint(s) { const m = this.now; m.hint = this.add('goiy', ''); m.hint.textContent = s; },
  palm() { const m = this.now; m.palm = this.add('bantay', tayEl('bao', m.p.H * 0.27)); },
  end(cut) { // cut: bị ngắt giữa chừng
    const m = this.now; if (!m) return; this.now = null; for (const e of m.els) e.remove(); const p = m.p; if (p.script === m) p.script = null; p.vx = 0; p.vui = false; if (grab && grab.tay === p) grab = null; if (p.state === 'dua') p.set('idle', cut ? 1 : 2); this.next = Math.max(this.next, T + rand(700, 1300));
  },
  love(p, n) { if (T - (p.banAt || -99) < 45) return; p.banAt = T; p.gain(n); },
  palmAt() { const m = this.now, p = m.p, H = p.H; if (m.mot) return { x: p.x + m.fx, y: p.y + m.fy }; if (m.kind === 'tay') return { x: p.x + p.dir * H * 0.36, y: p.y - H * 0.36 }; const k = m.i === 1; return { x: p.x + p.dir * H * (k ? 0.34 : 0.36), y: p.y - H * (k ? 0.21 : 0.5) }; },
  aimHand(x, y) { const p = this.now.p, H = p.H; p.handA = clampTo(Math.atan2((x - p.x) * p.dir - H * 0.07, y - (p.y - H * 0.37)) * 180 / Math.PI, 8, 150); },
  down(x, y) { // trả về true nếu cú bấm này thuộc về trò đang chơi
    const m = this.now; if (!m) return false; const p = m.p;
    if (m.kind === 'oan') { if (!inEl(m.box, x, y)) return false; if (inEl(m.box.querySelector('.x'), x, y, 3)) { this.end(true); return true; } if (m.phase === 'moi') for (const b of m.box.querySelectorAll('[data-k]')) if (inEl(b, x, y, 2)) this.choose(b.dataset.k); return true; }
    const q = this.palmAt(), near = Math.hypot(x - q.x, y - q.y) < p.H * 0.19;
    if (m.kind === 'tay') { if (m.phase !== 'moi' || !(near || p.hit(x, y))) return false; m.phase = 'cam'; m.ly = y; m.t1 = T; p.vui = true; p.hideBubble(200); gunSound('click'); grab = { tay: p }; return true; }
    if (m.mot && m.phase === 'nghi' && T - m.t1 < 0.5 && (near || p.hit(x, y))) { this.end(true); this.start('oan', p); return true; }
    if (m.phase !== 'moi') return near || p.hit(x, y); if (near || (m.i === 0 && p.hit(x, y))) { this.smack(); return true; } return p.hit(x, y);
  },
  up() { const m = this.now; if (!m || m.kind !== 'tay' || m.phase !== 'cam') return; const p = m.p; p.vx = 0; if (m.nhanh && m.lac < 4 && m.xa < p.H * 0.5) { if (T - m.t1 < 0.32 && Math.hypot(mouse.x - m.x, mouse.y - m.y) < 12) { this.tap(m); return; } if (T - m.t1 < 0.6) { this.end(true); return; } } if (m.lac < 4 && m.xa < p.H * 0.5) { m.phase = 'lac'; m.t1 = T; return; } this.end(); p.set('happy', 1.8); },
  smack() {
    const m = this.now, p = m.p, q = this.palmAt(); gunSound('hit'); emit('star', 6 + m.i * 3, q.x, q.y, 18); m.palm.classList.add('dap'); p.kickAt = T; m.phase = 'nghi'; m.t1 = T; p.vui = true;
    if (m.i === 0) { chibi.task('goi', 1); if (m.hint) m.hint.textContent = 'Nữa nè, nhanh lên!'; }
  },
  dung(p) { return p.state === 'dua' && p.script === this.now; },
  step(dt) {
    this.shine(); const m = this.now; if (!m) { this.invite(); return; } const p = m.p;
    if (!pets.includes(p) || playing() || !this.dung(p)) { this.end(true); return; }
    if (m.hint) { const w = m.hint.offsetWidth, g = p.H * 0.34; if (!m.ben) m.ben = p.dir > 0 ? (p.x - g - w > 6 ? -1 : 1) : p.x + g + w < innerWidth - 6 ? 1 : -1; /* đứng bên không có tay */ m.hint.style.transform = `translate(${clampTo(m.ben < 0 ? p.x - g - w : p.x + g, 6, innerWidth - w - 6)}px, ${Math.min(p.y - 34, innerHeight - m.hint.offsetHeight - 6)}px)`; m.hint.style.opacity = m.phase === 'moi' && T - m.at < 9 ? 1 : 0; }
    this[m.kind](m, p, dt); if (this.now === m && m.palm) { const q = this.palmAt(); m.palm.style.transform = `translate(${q.x}px, ${q.y + Math.sin(T * 5) * 3}px) translate(-50%, -50%) scaleX(${p.dir})`; if (m.kind === 'dap') this.aimHand(q.x, q.y); }
  },
  tay(m, p, dt) {
    const H = p.H;
    if (m.phase === 'moi') { p.handA = 80 + Math.sin(T * 5) * 5; if (T > m.till) { p.say('bolo'); this.end(); } return; }
    if (m.phase === 'lac') { const u = T - m.t1; p.handA = 78 + Math.sin(u * 16) * 20; if (u > 1.3) { p.say('battay'); emit('heart', 4, p.x + p.dir * H * 0.3, p.y - H * 0.4, 16); this.love(p, 1); this.end(); p.set('happy', 1.8); } return; }
    // đang nắm: tay NPC đi theo con trỏ; kéo hẳn lên cao thì nhấc bổng lên
    if (mouse.y < p.y - H * 1.12) { this.end(true); grab = { pet: p, sx: mouse.x, sy: mouse.y, dx: clampTo(p.x - mouse.x, -H * 0.3, H * 0.3), dy: H * 0.95, moved: true }; p.grabStart(); return; }
    if (m.nhanh && !p.vui && T - m.t1 > 0.35) p.vui = true;
    const dx = mouse.x - p.x, dy = mouse.y - m.ly; m.ly = mouse.y; if (m.palm) m.palm.style.opacity = 0; if (Math.abs(dx) > H * 0.12) p.dir = dx > 0 ? 1 : -1; this.aimHand(mouse.x, mouse.y);
    if (dy) { if (Math.sign(dy) !== m.d) { if (m.run > H * 0.045) { m.lac++; if (m.lac === 4) { p.say('battay'); emit('heart', 5, mouse.x, mouse.y, 18); gunSound('hit'); this.love(p, 2); } else if (m.lac > 4 && m.lac % 4 === 0) emit('heart', 1, mouse.x, mouse.y, 12); } m.d = Math.sign(dy); m.run = 0; } m.run += Math.abs(dy); }
    const xa = Math.abs(dx) - H * 0.42, [lo, hi] = p.range(), v = xa > 0 ? Math.min(xa * 3.4, H * 2.6) : 0, x = clampTo(p.x + p.dir * v * dt, lo, hi), d = Math.abs(x - p.x); p.vx = d > 0.2 ? p.dir * v : 0; p.x = x; p.dist += d; m.xa += d;
    if (m.xa > H * 1.4 && !m.noi) { m.noi = true; p.say('dicung'); this.love(p, 2); emit('heart', 3, p.x, p.y - H, H * 0.25); } if (m.xa > H * 6 && !m.noi2) { m.noi2 = true; p.say('dixa'); }
  },
  dap(m, p) {
    const H = p.H, q = this.palmAt();
    if (m.phase === 'nghi') { if (T - m.t1 < 0.5) return; if (m.mot) { if (Math.random() < 0.5) p.say('dapgioi'); this.love(p, 1); this.end(); p.set('happy', 1.6); return; } if (++m.i > 2) { p.say('dapgioi'); this.love(p, 2); emit('star', 10, p.x, p.y - H * 0.8, H * 0.4); this.end(); p.set('happy', 2.2); return; } m.phase = 'moi'; p.vui = false; m.palm.classList.remove('dap'); if (m.i === 2) p.dir *= -1; m.till = T + (m.i === 1 ? 3.2 : 1.9); gunSound('nem'); return; }
    if (m.i === 2 && m.trick && Math.hypot(mouse.x - q.x, mouse.y - q.y) < H * 0.32 && T - m.t1 > 0.75) { m.trick = false; p.dir *= -1; m.till = T + 2.2; p.say('dapne'); gunSound('nem'); return; } // rụt tay lại trêu một lần
    if (T > m.till && m.mot) { this.end(true); return; }
    if (T > m.till) { p.say(m.i ? 'daphut' : 'bolo'); const j = m.i; this.end(); if (j) p.set('happy', 2); }
  },

  /* ---- Oẳn tù tì: ai thắng 2 lượt trước thì thắng ---- */
  board() {
    const m = this.now; m.box = this.add('oan', `<div class="h"><b></b><i class="x">✕</i></div><div class="r">${['bua', 'bao', 'keo'].map((k) => `<div data-k="${k}">${tayEl(k, 46)}<span>${TAYTEN[k]}</span></div>`).join('')}</div>`); m.show = this.add('bantay ra', ''); m.show.style.display = 'none'; this.score('Bạn ra gì?');
  },
  score(s) { const m = this.now; m.box.querySelector('b').textContent = `Bạn ${m.ban} : ${m.npc} ${m.p.label}   ${s}`; },
  guess(p, last, lastWin) { // mỗi NPC có một thói quen, để ý thì đoán được
    const any = pick(['bua', 'bao', 'keo']), r = Math.random(); if (p.id === 'mai') return r < 0.5 ? 'bua' : any; if (p.id === 'lunette') return last && r < 0.55 ? last : any; if (p.id === 'linhnhi') return last && lastWin && r < 0.6 ? THUA[last] : any; return any;
  },
  choose(k) {
    const m = this.now, p = m.p; m.phase = 'dem'; m.t1 = T; m.k = k; m.c = this.guess(p, m.last, m.lastWin); m.beat = 0; for (const b of m.box.querySelectorAll('[data-k]')) b.className = b.dataset.k === k ? 'on' : 'off'; p.say('oantuti'); this.score('');
  },
  oan(m, p) {
    const H = p.H, e = m.box, w = e.offsetWidth, h = e.offsetHeight, right = p.dir > 0 ? p.x + H * 0.62 + w < innerWidth : p.x - H * 0.62 - w < 0, s = right ? 1 : -1; p.dir = s; e.style.transform = `translate(${clampTo(p.x + s * H * 0.62 - (s < 0 ? w : 0), 4, innerWidth - w - 4)}px, ${clampTo(p.y - H * 0.62 - h * 0.3, 4, innerHeight - h - 6)}px)`;
    m.show.style.transform = `translate(${p.x + s * H * 0.4}px, ${p.y - H * 0.44}px) translate(-50%, -50%) scaleX(${s})`;
    if (m.phase === 'moi') { p.handA = 58 + Math.sin(T * 4) * 8; if (T > m.till) this.end(true); return; }
    const u = T - m.t1;
    if (m.phase === 'dem') { p.handA = 40 + Math.abs(Math.sin(u * Math.PI / 0.45)) * 58; const b = Math.floor(u / 0.45); if (b > m.beat && b < 3) { m.beat = b; gunSound('tick'); } if (u < 1.35) return;
      m.phase = 'ra'; m.t1 = T; p.handA = 84; m.show.innerHTML = tayEl(m.c, H * 0.3); m.show.style.display = ''; m.show.classList.remove('bat'); void m.show.offsetWidth; m.show.classList.add('bat'); gunSound('pop'); const win = AN[m.k] === m.c, lose = AN[m.c] === m.k; m.last = m.k; m.lastWin = win; if (win) m.ban++; if (lose) m.npc++; this.score(win ? 'Bạn thắng lượt này!' : lose ? 'Thua lượt này!' : 'Hoà, lại nào!'); p.vui = lose; if (win) emit('star', 6, mouse.x, mouse.y, 20); return; }
    if (u < 1.7) return; m.show.style.display = 'none'; p.vui = false;
    if (m.ban < 2 && m.npc < 2) { m.phase = 'moi'; m.till = T + 40; for (const b of e.querySelectorAll('[data-k]')) b.className = ''; this.score('Bạn ra gì?'); return; }
    const win = m.ban > m.npc; this.end(); this.love(p, win ? 2 : 1); p.set(win ? 'phung' : 'happy', win ? 3.4 : 2.6); p.say(win ? 'oanthua' : 'oanthang'); if (win && T - this.stars > 60) { this.stars = T; wallet(3); emit('text', 1, p.x, p.y - p.ph - 34, 4, '+3 ★'); emit('star', 9, p.x, p.y - H * 0.8, H * 0.4); }
  },

  invite() { // lâu lâu tự đưa tay ra rủ, chỉ khi bạn đang ở đó mà không bận
    if (T < this.next) return; this.next = T + 15; if (T - mouse.moved > 20 || world.busy || world.full || playing() || focus.on || fest.on || sky.on || juke.playing || nho.now || guide.on || duo.now || cfg.dungYen) return;
    const l = pets.filter((p) => p.level >= 1 && !p.perch && duo.free(p) && Math.abs(mouse.x - p.x) < innerWidth * 0.5); if (!l.length) return; this.next = T + rand(700, 1300); this.start(pick(['tay', 'dap', 'dap']), pick(l), true);
  },
  boxes() { const m = this.now; if (!m) return []; if (m.box) return [elBox(m.box, 2)]; const q = this.palmAt(), r = m.p.H * 0.19; return [[q.x - r, q.y - r, q.x + r, q.y + r]]; }
};

/* ---- Giấy nhớ: tới giờ bạn dặn thì NPC đưa ra, giữ tới khi bạn bấm Xong ---- */
const nho = {
  list: [], now: null, el: null, again: 0, n: 0,
  add(l) { for (const k of l) if (!this.list.some((q) => q.id === k.id) && !(this.now && this.now.id === k.id)) this.list.push(k); },
  show(k) {
    this.now = k; this.n = 0; this.again = T + 60; const e = this.el = document.createElement('div'), d = new Date(k.luc); e.className = 'giay'; e.innerHTML = '<small></small><p></p><div><span data-b="xong">Xong rồi</span><span data-b="hoan">10 phút nữa</span></div>'; const hm = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`, tre = Date.now() - k.luc > 180000;
    e.querySelector('small').textContent = tre ? `Bạn dặn lúc ${hm}${d.toDateString() === new Date().toDateString() ? '' : ` ngày ${d.getDate()}/${d.getMonth() + 1}`}` : `Bạn dặn, ${hm}`; e.querySelector('p').textContent = k.chu; document.body.append(e); this.call();
  },
  call() { gunSound('go'); const p = pets[0]; if (!p || vangMat) return; if (playing() || BUSY.includes(p.state) || ['stroll', 'present'].includes(p.state) || p.script) p.say('nhodan'); else p.tell('happy', 3, 'nhodan'); },
  hit(x, y) { return !!this.el && inEl(this.el, x, y); },
  down(x, y) { const b = [...this.el.querySelectorAll('[data-b]')].find((k) => inEl(k, x, y, 3)); if (!b) return; const k = this.now, p = pets[0]; chibi.nho(k.id, b.dataset.b); this.el.remove(); this.el = this.now = null; this.next = T + 1.5; if (b.dataset.b === 'xong' && p) { p.say('nhoxong'); emit('star', 6, p.x, p.y - p.H * 0.8, p.H * 0.35); } },
  step() {
    if (!this.now) { if (this.list.length && (vangMat || T > (this.next || 0)) && pets[0] && pets[0].greeted) this.show(this.list.shift()); return; }
    if (T > this.again && this.n < 4) { this.n++; this.again = T + 90; this.call(); }
    const e = this.el, p = pets[0], w = e.offsetWidth, h = e.offsetHeight, top = !p || vangMat || playing() || ban.now || BUSY.includes(p.state) || p.state === 'stroll'; let x, y;
    if (top) { x = (innerWidth - w) / 2; y = 12; } else { const right = p.x + p.half + w + 8 < innerWidth; x = right ? p.x + p.half : p.x - p.half - w; y = p.y - p.H * 0.5 - h * 0.4; } e.style.transform = `translate(${clampTo(x, 4, innerWidth - w - 4)}px, ${clampTo(y, 4, innerHeight - h - 6)}px)`;
  }
};

/* ---- Để ý tới bạn ---- */
const deY = {
  khuya: 0, pin: null, low: false, vang: 0,
  async start(vang) { this.vang = vang || 0; try { const b = this.pin = await navigator.getBattery(); b.addEventListener('levelchange', () => this.battery()); b.addEventListener('chargingchange', () => this.battery()); this.due = T + 20; } catch {} },
  battery() { // báo một lần khi còn 20%, một lần nữa khi còn 10%
    const b = this.pin; if (!b || vangMat || cfg.quanTam === false) return; const n = Math.round(b.level * 100); if (b.charging) { if (this.low) { this.low = false; this.tell('camsac'); } this.said = 0; return; } const muc = n <= 10 ? 2 : n <= 20 ? 1 : 0; if (muc > (this.said || 0)) { this.said = muc; this.low = true; this.tell('pinyeu', { pin: n }); }
  },
  tell(k, v) { const p = pets[0]; if (!p) return; if (playing() || focus.on || BUSY.includes(p.state) || p.script) p.say(k, v); else p.tell('happy', 2.6, k, v); },
  hello(p) { // câu chào lúc mở máy
    if (p !== pets[0]) return 'chao'; if (this.vang >= 3) { const n = this.vang; this.vang = 0; setTimeout(() => { p.gain(3); emit('heart', 8, p.x, p.y - p.H * 0.8, p.H * 0.4); }, 900); this.v = { ngay: n }; return 'lauroi'; } const h = new Date().getHours(); if (Math.random() < 0.4) return 'chao'; return h >= 5 && h < 11 ? 'chaosang' : h >= 11 && h < 14 ? 'chaotrua' : h >= 14 && h < 18 ? 'chaochieu' : 'chaotoi';
  },
  step() {
    if (this.due && T > this.due) { this.due = 0; this.battery(); }
    if (T < (this.at || 30)) return; this.at = T + 20; const d = new Date(), h = d.getHours() + d.getMinutes() / 60; if (cfg.quanTam === false || !(h >= 23.5 || h < 4) || Date.now() - this.khuya < 3600000 || world.full || playing() || focus.on || fest.on || ban.now || (T - mouse.moved > 60 && !world.busy)) return; const p = pets[0]; if (!p || BUSY.includes(p.state) || p.script || p.talking()) return; this.khuya = Date.now(); this.tell('khuya', { gio: d.getHours() });
  }
};
