// Hộp nhạc: rơi từ trên xuống, bấm vào để chọn bài, NPC nhảy theo nhịp thật của bài đang phát
const JUKE_ART = `<svg viewBox="0 0 160 170" width="100%" height="100%" ${''}stroke="#33304a" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" fill="none">
  <path d="M22 160 v7 M138 160 v7" stroke-width="13"/><path d="M12 62 Q12 52 22 52 H138 Q148 52 148 62 V152 Q148 162 138 162 H22 Q12 162 12 152Z" fill="#a8623f"/><path d="M12 70 H148" stroke-width="3.500"/><path d="M20 60 H140" stroke="#d08a5c" stroke-width="4"/>
  <path d="M30 84 Q30 78 36 78 H92 Q98 78 98 84 V144 Q98 150 92 150 H36 Q30 150 30 144Z" fill="#5a3340"/><g data-j="cone"><circle cx="64" cy="114" r="28" fill="#f2bf4b"/><circle cx="64" cy="114" r="20" fill="#d9973a" stroke-width="3"/><circle cx="64" cy="114" r="8" fill="#5a3340" stroke-width="3"/></g>
  <rect x="106" y="80" width="33" height="38" rx="5" fill="#3b2c4a"/><g stroke="none">${[0, 1, 2, 3].map((i) => `<rect data-j="b${i}" x="${111 + i * 6.4}" y="84" width="4.600" height="30" rx="1.500" fill="${['#ff8fa8', '#ffd34d', '#8fd68a', '#7fc6ee'][i]}"/>`).join('')}</g>
  <circle cx="114" cy="135" r="7.500" fill="#f2bf4b" stroke-width="3.500"/><circle cx="133" cy="135" r="7.500" fill="#e5483f" stroke-width="3.500"/><path d="M114 135 l3 -5" stroke-width="3"/>
  <ellipse cx="72" cy="46" rx="56" ry="13" fill="#7a4632"/><g data-j="disc"><ellipse cx="72" cy="42" rx="48" ry="11" fill="#2b2838"/><ellipse cx="72" cy="42" rx="34" ry="7.600" stroke="#55506e" stroke-width="2"/><ellipse cx="72" cy="42" rx="15" ry="3.600" fill="#ff8f6a" stroke-width="2.500"/><g data-j="shine" stroke="#8d88a8" stroke-width="3"><path d="M40 40 Q44 36 52 35 M104 44 Q100 48 92 49"/></g></g>
  <path d="M132 50 V26 L104 34 L92 40" stroke-width="9"/><path d="M132 50 V26 L104 34 L92 40" stroke="#dfe3ee" stroke-width="3.500"/><circle cx="132" cy="25" r="6" fill="#f2bf4b" stroke-width="3.500"/></svg>`;

const juke = {
  on: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0, el: null, playing: false, song: null, list: [], bar: 0, ph: 0, en: 0, period: 0.5, pop: 0, fails: 0, last: 0, state: 0,
  size() { return cfg.chieuCao * 0.62; },
  box() { const s = this.size(); return [this.x - s * 0.47, this.y - s * 1.0, this.x + s * 0.47, this.y]; },
  hit(x, y) { if (!this.on) return false; const b = this.box(); return x > b[0] && x < b[2] && y > b[1] && y < b[3]; },
  toggle() { if (this.on) this.away(); else this.drop(); },
  drop() {
    const p = pets[0], side = p.x > innerWidth / 2 ? -1 : 1, s = this.size(); Object.assign(this, { on: true, x: clampTo(p.x + side * p.H * 1.15, s, innerWidth - s), y: -20, vx: 0, vy: 60, rot: rand(-14, 14), squash: 0, landed: false, first: true });
    const e = this.el = document.createElement('div'); e.className = 'juke'; e.innerHTML = JUKE_ART; document.body.append(e); this.svg = e.firstElementChild; this.part = {}; e.querySelectorAll('[data-j]').forEach((k) => { this.part[k.dataset.j] = k; }); this.draw();
  },
  away() { this.stop(); chibi.closeMusic(); emit('dust', 9, this.x, this.y - this.size() * 0.4, this.size() * 0.35); this.on = false; if (this.el) this.el.remove(); this.el = null; if (grab && grab.juke) grab = null; },
  drag(x, y) { const s = this.size(); this.held = true; this.x = clampTo(x, s * 0.4, innerWidth - s * 0.4); this.y = Math.min(FLOOR(), Math.max(s, y)); this.vx = this.vy = 0; },
  toss(vx, vy) { this.held = false; this.vx = clampTo(vx, -1500, 1500); this.vy = clampTo(vy, -1500, 1200); this.landed = false; },
  click() { this.pop = 1; const s = this.size(); chibi.openMusic({ x: this.x, y: this.y - s * 1.08 }); },
  /* ---- Phát nhạc ---- */
  setup() {
    if (this.audio) return; const a = this.audio = new Audio(); a.crossOrigin = 'anonymous'; a.preload = 'auto';
    const c = this.ctx = new AudioContext(), g = this.gain = c.createGain(), f = this.an = c.createAnalyser(); f.fftSize = 2048; f.smoothingTimeConstant = 0.45; this.bins = new Uint8Array(f.frequencyBinCount); c.createMediaElementSource(a).connect(f); f.connect(g); g.connect(c.destination); g.gain.value = 0; // đo trước khi chỉnh âm lượng, nên vặn nhỏ vẫn nhảy đúng nhịp
    a.addEventListener('ended', () => { chibi.task('nhac', 1); for (const p of pets) if (p.state === 'nhac') p.gain(1, false); this.next(1, true); });
    a.addEventListener('error', () => { if (!this.song) return; this.fails++; this.tell('Không phát được bài này'); if (this.fails < Math.min(5, this.list.length)) setTimeout(() => { if (this.song && this.playing) this.next(1); }, 900); else this.stop(); });
    a.addEventListener('playing', () => { this.fails = 0; });
  },
  async play(id) {
    this.setup(); this.list = await chibi.songs(); const s = this.list.find((k) => k.id === id) || this.list[0]; if (!s) { this.stop(); return; } if (!this.on) return;
    const fresh = !this.playing; this.song = s; this.audio.src = 'nhac://bai/' + s.id.split('/').map(encodeURIComponent).join('/'); this.ctx.resume(); Object.assign(this, { playing: true, avg: 0, peak: 40, lastBeat: 0, gaps: [], period: 0.5, bar: 0, ph: 0, beatN: 0 });
    for (const p of pets) { p.hush(); p.bubble.classList.remove('on'); } this.audio.play().catch(() => {}); this.tell(); if (fresh) this.gather();
  },
  pause() { if (!this.song) { this.play(); return; } if (this.playing) { this.audio.pause(); this.playing = false; } else { this.playing = true; this.ctx.resume(); this.audio.play().catch(() => {}); this.gather(); } this.tell(); },
  stop() { if (this.audio) { this.audio.pause(); this.audio.removeAttribute('src'); this.audio.load(); } const was = this.playing; this.playing = false; this.song = null; this.tell(); if (was && pets[0] && pets[0].state === 'nhac') pets[0].say('hetnhac', {}, false); },
  async next(step, auto = false) {
    this.list = await chibi.songs(); if (!this.list.length) { this.stop(); return; } const i = this.list.findIndex((k) => this.song && k.id === this.song.id), n = this.list.length;
    if (auto && cfg.lapNhac === 'mot' && i >= 0) { this.play(this.song.id); return; }
    const j = cfg.lapNhac === 'tron' && n > 1 && step > 0 ? (Math.max(0, i) + 1 + Math.floor(Math.random() * (n - 1))) % n : ((i < 0 && step > 0 ? -1 : i) + step + n) % n; this.play(this.list[j].id);
  },
  command(c, v) { if (c === 'hoi') this.tell(); else if (!this.on) return; else if (c === 'dung') { if (this.playing) this.pause(); } else if (c === 'bai') this.play(v); else if (c === 'phat') this.pause(); else if (c === 'ke') this.next(1); else if (c === 'truoc') { if (this.audio && this.audio.currentTime > 4) this.audio.currentTime = 0; else this.next(-1); } else if (c === 'tua' && this.audio && this.audio.duration) this.audio.currentTime = clampTo(v, 0, 1) * this.audio.duration; else if (c === 'cat') this.away(); },
  tell(err) { if (err) { this.err = err; this.errT = T + 4; } const a = this.audio; chibi.music({ id: this.song && this.song.id, name: this.song && this.song.name, play: this.playing, t: a && this.song ? a.currentTime : 0, dur: a && this.song && Number.isFinite(a.duration) ? a.duration : 0, err: T < (this.errT || 0) ? this.err : '' }); },
  pluck() { if (cfg.giong === 'tat' || !cfg.amLuong || this.playing) return; const c = this.pc = this.pc || new AudioContext(), t = c.currentTime + 0.01, S = [294, 330, 392, 440, 523, 587, 659]; if (c.state === 'suspended') c.resume(); this.pi = clampTo((this.pi === undefined ? 3 : this.pi) + pick([-2, -1, -1, 1, 1, 2]), 0, 6); for (const [k, g] of [[1, 0.16], [2, 0.05], [3.01, 0.025]]) { const o = c.createOscillator(), a = c.createGain(); o.type = 'triangle'; o.frequency.value = S[this.pi] * k; a.gain.setValueAtTime(g * cfg.amLuong, t); a.gain.exponentialRampToValueAtTime(0.0006, t + 0.9 / k); o.connect(a).connect(c.destination); o.start(t); o.stop(t + 1); } }, // tiếng đàn bầu của Thạch Sanh
  gather() { // nhạc vừa lên: ai đang rảnh thì chạy lại
    if (playing() || focus.on || fest.on) return; if (duo.now) duo.now.cancel(); let said = false;
    for (const p of pets) if (!p.stay && !BUSY.includes(p.state) && !['present', 'stroll', 'sulk'].includes(p.state)) { p.interrupt(); p.dancedAt = 0; p.set('idle', rand(0.2, 1)); if (!said) { said = true; p.say('nghenhac', {}, false); } }
  },
  spot(p) { // mỗi bạn một chỗ hai bên hộp
    const i = Math.max(0, pets.filter((k) => !k.stay).indexOf(p)), s = this.size() * 0.5 + p.H * (0.36 + 0.62 * (i >> 1)), room = p.half; let d = i % 2 ? -1 : 1; if (this.x + d * s < room || this.x + d * s > innerWidth - room) return clampTo(this.x - d * (s + p.H * 0.62), room, innerWidth - room); return this.x + d * s;
  },
  move(old) { const l = this.en > 0.62 ? [2, 3, 4, 1] : this.en > 0.35 ? [0, 1, 4, 3] : [0, 1, 0]; const q = l.filter((k) => k !== old); return pick(q.length ? q : l); },
  gr() { return this.playing ? { ph: this.ph, en: this.en } : null; },
  /* ---- Nghe nhịp ---- */
  listen(dt) {
    const f = this.an, b = this.bins; f.getByteFrequencyData(b); const hz = this.ctx.sampleRate / f.fftSize, sum = (a, z) => { let s = 0, n = 0; for (let i = Math.max(1, Math.round(a / hz)); i <= Math.round(z / hz) && i < b.length; i++) { s += b[i]; n++; } return n ? s / n : 0; };
    const low = sum(35, 150), all = sum(35, 6000); this.levels = [low, sum(150, 600), sum(600, 2400), sum(2400, 8000)]; this.peak = Math.max(this.peak * (1 - 0.02 * dt), all, 24); this.en = approach(this.en, clampTo(all / this.peak * 1.1 - 0.17 + (this.audio.currentTime - this.lastBeat < 1.3 ? 0.12 + clampTo((0.62 - this.period) * 1.8, 0, 0.3) : 0), 0, 1), 1.2, dt);
    const rise = low - (this.low0 || 0); this.low0 = low; this.avg = approach(this.avg, Math.max(0, rise), 1.2, dt); const now = this.audio.currentTime, gap = now - this.lastBeat; let hit = false;
    if (rise > 5 && rise > this.avg * 2.6 && gap > 0.26 && low > 60) {
      hit = true; if (gap < 2) { let g = gap; while (g > 0.86) g /= 2; while (g < 0.36) g *= 2; this.gaps.push(g); if (this.gaps.length > 14) this.gaps.shift(); if (this.gaps.length > 3) { const l = [...this.gaps].sort((x, y) => x - y); this.period = approach(this.period, l[l.length >> 1], 5, 0.12); } } this.lastBeat = now;
    }
    const was = Math.floor(this.ph); this.ph += dt / this.period; if (hit) { const e = this.ph - Math.round(this.ph); if (Math.abs(e) < 0.42) this.ph -= e * 0.3; } // kéo nhịp về đúng tiếng trống
    if (Math.floor(this.ph) > was) { this.pop = Math.max(this.pop, 0.45 + 0.5 * this.en); this.beatN++; if (this.beatN % 4 === 0) this.bar++; if (this.beatN % 2 === 0) emit('note', 1, this.x + rand(-1, 1) * this.size() * 0.3, this.y - this.size() * 0.95, 12); }
  },
  step(dt) {
    if (!this.on) return; const s = this.size(), fl = FLOOR();
    if (!this.held) {
      if (this.y < fl || this.vy < 0) { this.vy += G * dt; this.y += this.vy * dt; this.x += this.vx * dt; this.rot += this.vx * 0.02 * dt; const w = s * 0.45; if (this.x < w || this.x > innerWidth - w) { this.x = clampTo(this.x, w, innerWidth - w); this.vx *= -0.5; }
        if (this.y >= fl) { this.y = fl; const v = this.vy; if (v > 200) { emit('dust', Math.min(10, Math.round(v / 130)), this.x, fl - 4, s * 0.45); this.squash = Math.min(1, v / 1500); gunSound('hit'); if (this.first) for (const p of pets) if (Math.abs(p.x - this.x) < s * 3 && ['idle', 'sit', 'kneel'].includes(p.state)) p.dir = this.x > p.x ? 1 : -1; } this.first = false; this.vy = v > 260 ? -v * 0.32 : 0; this.vx *= 0.55; if (!this.vy) this.vx = 0; } }
      else if (this.y > fl) this.y = fl; this.rot = approach(this.rot, 0, this.y >= fl ? 14 : 2, dt);
    } else this.rot = approach(this.rot, clampTo(mouse.vx / 60, -16, 16), 8, dt);
    this.pop = approach(this.pop, 0, 9, dt); this.squash = approach(this.squash || 0, 0, 7, dt);
    if (this.audio) {
      const talk = pets.some((p) => p.talking()), to = this.playing ? cfg.amNhac ** 1.6 * (talk ? 0.5 : 1) : 0; this.gain.gain.value = approach(this.gain.gain.value, to, talk ? 9 : 4, dt); if (this.playing) this.listen(dt);
      if (this.song && T > this.state) { this.state = T + 0.5; this.tell(); }
    }
    this.draw();
  },
  draw() {
    const s = this.size(), w = s * 160 / 170, e = this.svg, k = this.pop * 0.07 - (this.squash || 0) * 0.22; e.style.width = w + 'px'; e.style.height = s + 'px'; e.style.left = -w / 2 + 'px'; e.style.top = -s + 'px'; e.style.transformOrigin = '50% 100%'; e.style.transform = `rotate(${this.rot + (this.playing ? Math.sin(this.ph * Math.PI) * 1.6 : 0)}deg) scale(${1 - k * 0.6}, ${1 + k})`; this.el.style.transform = `translate(${this.x}px, ${this.y}px)`;
    const p = this.part; p.cone.setAttribute('transform', `translate(64 114) scale(${1 + this.pop * 0.14}) translate(-64 -114)`); const a = this.playing ? this.audio.currentTime * 3.5 : 0; p.shine.setAttribute('transform', `translate(72 42) scale(1 .23) rotate(${a * 57.3 % 360}) scale(1 4.35) translate(-72 -42)`);
    for (let i = 0; i < 4; i++) { const h = this.playing && this.levels ? clampTo(this.levels[i] / 215 * 30, 3, 30) : 3; p['b' + i].setAttribute('height', h.toFixed(1)); p['b' + i].setAttribute('y', (114 - h).toFixed(1)); }
  }
};
