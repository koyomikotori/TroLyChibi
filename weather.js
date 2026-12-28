// Thời tiết: thỉnh thoảng một đám mây nhỏ ghé qua đầu NPC và đổ mưa, rơi tuyết, hoặc gió đưa lá, cánh hoa. Chỉ ở một vùng, không phủ màn hình.
const TROI = { mua: { n: 130, dur: 62 }, tuyet: { n: 62, dur: 66 }, la: { n: 20, dur: 46 }, hoa: { n: 30, dur: 46 } };
const UMB = { linhnhi: ['#d8433f', '#f6d9a0', '#a82e35'], lunette: ['#3f5596', '#f4e3a4', '#2d3e74'], mai: ['#47404b', '#e2a83e', '#8f2f38'] };
const sky = {
  on: '', next: 150, real: null, el: null, bits: [], done: new Map(),
  know(t) { // thời tiết thật ngoài trời, null khi không biết
    const was = this.real && this.real.kieu, now = t && t.kieu; this.real = t || null; if ((now === 'mua' || now === 'tuyet') && now !== was) this.next = Math.min(this.next, T + 40); // ngoài trời vừa đổ mưa thì sớm có mưa
  },
  gap() { return this.real && this.real.kieu === 'mua' ? rand(300, 540) : rand(480, 900); },
  pickKind() { if (this.real && this.real.kieu && Math.random() < 0.75) return this.real.kieu; const m = new Date().getMonth(); return pick(m >= 10 || m < 1 ? ['tuyet', 'tuyet', 'mua', 'la'] : m < 4 ? ['hoa', 'hoa', 'mua', 'la'] : m < 8 ? ['mua', 'mua', 'mua', 'la'] : ['la', 'la', 'mua', 'mua']); },
  quiet: () => playing() || focus.on || fest.on || world.full || (duo.now && duo.now.name.startsWith('vo_')),
  start(kind, forced) {
    if (this.on) this.stop(true); const l = pets.filter((p) => ['idle', 'walk', 'sit', 'kneel', 'ledge', 'stretch', 'dance', 'sleep', 'happy'].includes(p.state) && !p.script); if (!l.length || (this.quiet() && !forced)) return false; const p = pick(l), H = p.H;
    this.on = kind; this.t0 = T; this.end = T + TROI[kind].dur; this.W = Math.round(H * (kind === 'mua' || kind === 'tuyet' ? 2.3 : 3.4)); this.gy = p.y; this.H = H; this.cloud = kind === 'mua' || kind === 'tuyet';
    this.hh = Math.round(Math.min(p.y - 6, H * 2.15)); this.x = clampTo(p.x, this.W / 2, innerWidth - this.W / 2); this.top = p.y - this.hh; this.bits = []; this.acts = []; this.done.clear(); this.snow = 0; this.bow = 0; this.lead = null;
    const e = this.el = document.createElement('div'); e.className = 'sky'; e.style.cssText = `left:${this.x - this.W / 2}px;top:${this.top}px;width:${this.W}px;height:${this.hh + 8}px`;
    const c = this.cv = document.createElement('canvas'), d = this.dpr = Math.min(2, devicePixelRatio || 1); c.width = this.W * d; c.height = (this.hh + 8) * d; e.append(c); this.g = c.getContext('2d'); this.g.scale(d, d);
    if (this.cloud) { const q = document.createElement('div'); q.className = 'nimbus'; const [a, b, k] = kind === 'mua' ? ['#8d9bb3', '#a9b6ca', '#6f7d97'] : ['#eef3fa', '#ffffff', '#cbd7e6']; q.innerHTML = `<svg viewBox="0 0 270 84" width="${this.W * 0.96}" style="display:block;overflow:visible" stroke="#33304a" stroke-width="4" stroke-linejoin="round"><path d="M34 74 Q6 74 8 54 Q10 38 30 38 Q32 16 58 18 Q72 0 98 8 Q124 -6 146 12 Q172 0 190 20 Q220 16 224 40 Q258 38 260 58 Q258 76 232 74Z" fill="${a}"/><path d="M40 44 Q44 28 62 29 Q76 14 98 20 Q122 8 142 24 Q166 14 180 32" fill="none" stroke="${b}" stroke-width="9" stroke-linecap="round"/><path d="M30 65 H236" stroke="${k}" stroke-width="6" stroke-linecap="round"/>${kind === 'mua' ? '<g fill="none" stroke-width="4" stroke-linecap="round"><path d="M108 46 q7 6 14 0 M146 46 q7 6 14 0"/><path d="M129 57 q5 -5 10 0" stroke-width="3.400"/></g>' : '<g stroke-linecap="round" fill="none"><path d="M108 47 q7 -8 14 0 M146 47 q7 -8 14 0"/><path d="M129 55 q5 5 10 0" stroke-width="3.400"/></g>'}<ellipse cx="102" cy="56" rx="7" ry="4" fill="#ffb7ac" stroke="none"/><ellipse cx="166" cy="56" rx="7" ry="4" fill="#ffb7ac" stroke="none"/></svg>`; e.append(q); }
    document.body.prepend(e); requestAnimationFrame(() => e.classList.add('on')); if (kind === 'mua') this.sound(true); return true;
  },
  stop(now) { // tạnh dần, hoặc tắt ngay
    if (!this.on) return; for (const a of [...this.acts]) a.cancel(); this.acts = []; this.sound(false); const e = this.el; this.el = null; this.on = ''; if (now) e.remove(); else { e.classList.remove('on'); setTimeout(() => e.remove(), 1200); } if (this.man) { const m = this.man; this.man = null; m.style.opacity = 0; setTimeout(() => m.remove(), 1500); }
    this.next = T + this.gap();
  },
  sound(on) { // tiếng mưa rất nhỏ, theo nút tắt tiếng
    if (this.rain) { const [s, a, c] = this.rain; this.rain = null; try { a.gain.setTargetAtTime(0, c.currentTime, 0.4); s.stop(c.currentTime + 2); } catch {} }
    if (!on || cfg.giong === 'tat' || !cfg.amLuong || juke.playing) return; const c = this.ac = this.ac || new AudioContext(); if (c.state === 'suspended') c.resume();
    if (!this.buf) { const b = this.buf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.buf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.35; a.gain.value = 0; a.gain.setTargetAtTime(0.035 * cfg.amLuong, c.currentTime, 1.5); s.connect(f).connect(a).connect(c.destination); s.start(); this.rain = [s, a, c];
  },
  under(p) { return Math.abs(p.x - this.x) < this.W * 0.46 && Math.abs(p.y - this.gy) < 6; },
  step(dt) {
    if (!this.on) { if (cfg.thoiTiet !== false && T > this.next) { if (this.quiet() || !this.start(this.pickKind())) this.next = T + 20; } return; }
    if (this.quiet()) { this.stop(); return; }
    const u = T - this.t0, left = this.end - T; if (left < -9 || (left < -1.5 && this.on !== 'mua' && !this.man)) { this.stop(); return; }
    this.pour = u > 1 && left > 0; if (left <= 0 && this.rain) this.sound(false); if (left <= 0 && this.on === 'mua') this.bow = Math.min(1, this.bow + dt / 1.4); if (left <= 0 && this.cloud && !this.gone) { this.gone = true; const q = this.el.querySelector('.nimbus'); if (q) q.style.opacity = 0; } else if (left > 0) this.gone = false;
    this.fall(dt, left); if (u > 2) this.react(left);
  },
  fall(dt, left) {
    const g = this.g, W = this.W, Hh = this.hh, K = this.on, s = this.H / 200, y0 = this.cloud ? this.W * 0.27 : 0, umb = this.acts.filter((a) => a.um && a.p.state === 'bo' && a.p.boAct === 'dumua').map((a) => ({ x: a.p.x - this.x + W / 2 - a.p.dir * a.p.H * 0.02, y: a.p.y - this.top - a.p.H * 1.08, r: a.p.H * 0.36 })); g.clearRect(0, 0, W, Hh + 8); g.lineCap = 'round';
    if (this.pour && this.bits.length < TROI[K].n) for (let i = 0; i < (K === 'mua' ? 3 : 1) && Math.random() < (K === 'mua' ? 1 : K === 'tuyet' ? 0.6 : 0.16); i++) this.bits.push({ x: rand(this.cloud ? W * 0.07 : W * 0.04, this.cloud ? W * 0.93 : W * 0.96), y: y0 + rand(-4, 4), v: K === 'mua' ? rand(620, 780) : K === 'tuyet' ? rand(42, 78) : rand(48, 84), r: rand(2, 4.4) * s, a: rand(0, 6.3), w: rand(1, 2.4), c: Math.floor(rand(0, 4)), n: 0 });
    if (K === 'tuyet') this.snow = left > 0 ? Math.min(1, this.snow + dt / 45) : Math.max(0, this.snow - dt / 6);
    if (this.bow > 0) { const R = W * 0.44, cx = W / 2, cy = Hh + 4, al = Math.min(this.bow, Math.max(0, (left + 9) / 2)) * 0.62; ['#f0696b', '#f6a452', '#f8dc62', '#7ccb7a', '#64aee8', '#a98be0'].forEach((c, i) => { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = 7 * s; g.beginPath(); g.arc(cx, cy, R - i * 6.6 * s, Math.PI, Math.PI * (1 + this.bow)); g.stroke(); }); g.globalAlpha = 1; }
    if (this.snow > 0.02) { g.fillStyle = '#fbfdff'; g.strokeStyle = '#a9bdd6'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(W * 0.05, Hh + 7); for (let i = 0; i <= 12; i++) g.lineTo(W * (0.05 + 0.9 * i / 12), Hh + 6 - this.snow * s * (9 + 3.5 * Math.sin(i * 2.3)) * Math.sin(Math.PI * (0.06 + 0.88 * i / 12)) ** 0.5); g.lineTo(W * 0.95, Hh + 7); g.closePath(); g.fill(); g.stroke(); }
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const b = this.bits[i]; if (b.n) { b.n += dt; if (b.n > (K === 'mua' ? 0.22 : 2.6)) { this.bits.splice(i, 1); continue; } } else { b.y += b.v * dt; b.a += dt * b.w; if (K !== 'mua') b.x += Math.sin(b.a) * (K === 'tuyet' ? 14 : 34) * dt + (K === 'tuyet' ? 0 : 16 * dt); const o = K === 'mua' && umb.find((q) => Math.abs(b.x - q.x) < q.r && b.y > q.y + (Math.abs(b.x - q.x) / q.r) ** 2 * q.r * 0.55); if (o || b.y >= Hh + 2) { if (!o) b.y = Hh + 2; b.n = 0.001; if (K === 'tuyet') { this.bits.splice(i, 1); continue; } } }
      const fade = Math.min(1, (b.y - y0 + 6) / 26) * (left < 0 ? Math.max(0, 1 + left / 1.4) : 1) * (b.x > W * 0.93 ? Math.max(0, (W - b.x) / (W * 0.07)) : 1);
      if (K === 'mua') { g.strokeStyle = '#4f92cf'; g.globalAlpha = 0.8 * fade; if (b.n) { const k = b.n / 0.22; g.globalAlpha = 0.8 * (1 - k); g.lineWidth = 1.7; g.beginPath(); g.moveTo(b.x - 2 - k * 6, b.y - 3 - k * 5); g.lineTo(b.x - 4 - k * 7, b.y - 5 - k * 3); g.moveTo(b.x + 2 + k * 6, b.y - 3 - k * 5); g.lineTo(b.x + 4 + k * 7, b.y - 5 - k * 3); g.stroke(); } else { g.lineWidth = 2; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x, b.y - 13 * s); g.stroke(); } }
      else if (K === 'tuyet') { g.globalAlpha = fade; g.fillStyle = '#fff'; g.strokeStyle = '#8fa9c8'; g.lineWidth = 1.2; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.3); g.fill(); g.stroke(); }
      else { g.globalAlpha = fade * (b.n ? Math.max(0, 1 - b.n / 2.6) : 1); g.save(); g.translate(b.x, b.y - (b.n ? 2 : 0)); g.rotate(b.n ? 0.2 : Math.sin(b.a * 1.3) * 1.1); g.scale(1, b.n ? 0.5 : 0.55 + 0.45 * Math.abs(Math.cos(b.a))); const z = s * (K === 'la' ? 1.15 : 0.85); g.scale(z, z); g.strokeStyle = K === 'la' ? '#7a3f24' : '#c76a86'; g.lineWidth = 1.5; g.fillStyle = K === 'la' ? ['#e0803a', '#d9502f', '#eeb03e', '#b8743a'][b.c] : ['#ffc2d3', '#ffd9e4', '#ff9fba', '#fff0f4'][b.c]; g.beginPath(); if (K === 'la') { g.moveTo(-10, 0); g.quadraticCurveTo(-3, -8, 9, 0); g.quadraticCurveTo(-3, 8, -10, 0); } else { g.moveTo(-6, 0); g.quadraticCurveTo(-4, -7, 6, -3); g.lineTo(4, 0); g.lineTo(6, 3); g.quadraticCurveTo(-4, 7, -6, 0); } g.fill(); g.stroke(); if (K === 'la') { g.beginPath(); g.moveTo(-14, 0); g.lineTo(5, 0); g.stroke(); } g.restore(); }
    } g.globalAlpha = 1;
  },
  react(left) { // NPC nào ở trong vùng và đang rảnh thì phản ứng; bị bấm hay kéo thì thôi
    for (const a of [...this.acts]) { if (a.p.state !== 'bo' && a.p.state !== 'walk' && a.p.state !== 'happy' && a.p.state !== 'idle') { a.cancel(); continue; } if (T > a.at) { const n = a.gen.next(); if (n.done) a.cancel(); else a.at = T + n.value; } }
    if (left < 6) { return; }
    for (const p of pets) { if (p.stay || p.goal || p.script || p.art.isImage || !CALM.includes(p.state) || !this.under(p) || T < (this.done.get(p) || 0) || (this.on === 'mua' && this.acts.length && (!this.acts.some((a) => a.um) || this.acts.length > 2))) continue; this.join(p); }
  },
  join(p) {
    p.interrupt(); const a = { p, at: 0, um: false, cancel: () => { this.acts = this.acts.filter((q) => q !== a); this.done.set(p, T + 12); if (this.lead === a) this.lead = null; if (p.script === a) { p.script = null; p.goal = null; if (['bo', 'idle', 'walk', 'happy'].includes(p.state)) p.set('idle', rand(1, 2)); } } }; a.gen = this[this.on](p, a); p.script = a; this.acts.push(a);
  },
  say(p, key, vars = {}) { if (T < (this.saidAt || 0)) return; this.saidAt = T + 3.6; for (const q of pets) if (q !== p) q.hideBubble(100); p.say(key, vars); }, // mỗi lúc một bạn nói
  act(p, name) { p.boAct = name; p.boPose = ''; p.boDone = 99; if (p.state !== 'bo') p.set('bo'); else p.since = T; },
  *mua(p, a) {
    const host = this.lead; if (host && host.um && Math.random() < 0.55) { // có bạn che ô rồi thì chạy lại đứng ké
      const s = p.x < host.p.x ? -1 : 1; p.walkTo(host.p.x + s * p.H * 0.4, true); while (p.state === 'walk') yield 0.05; p.dir = -s; this.act(p, 'neplanh'); this.say(p, 'ttchung', { ten: host.p.label }); yield 2.5; p.set('happy'); while (this.end > T && this.lead === host) yield 0.3; p.set('happy'); yield 1.5; return;
    }
    if (!host) this.lead = a; this.act(p, 'neplanh'); const that = this.real && this.real.kieu === 'mua' && Math.random() < 0.6; this.say(p, that ? 'ttmuathat' : 'ttmua'); emit('sweat', 1, p.x - 4, p.y - p.H * 0.62, 2); yield 1.5; a.um = true; p.art.umb(UMB[p.id] || ['#5f9d8f', '#f6e6b8', '#3f7468']); this.act(p, 'dumua'); while (this.end + 0.6 > T) yield 0.3; a.um = false; p.set('happy'); this.say(p, 'tttanh', {}); yield 2.6;
  },
  *tuyet(p) {
    this.act(p, 'hung'); const lanh = this.real && this.real.kieu === 'tuyet' && Math.random() < 0.6; this.say(p, lanh ? 'ttlanhthat' : 'tttuyet', lanh ? { do: this.real.do } : {}); yield 5; this.act(p, 'neplanh'); this.say(p, 'ttlanh', {}); yield 3.4;
    if (!this.man && this.end - T > 16) { // nặn người tuyết
      const side = (d) => pets.filter((q) => q !== p && Math.abs(q.x - (p.x + d * p.H * 0.5)) < p.H * 0.4).length, s = side(1) === side(-1) ? (p.x > this.x ? -1 : 1) : side(1) < side(-1) ? 1 : -1, x = clampTo(p.x + s * p.H * 0.5, this.x - this.W * 0.42, this.x + this.W * 0.42), k = p.H / 200, m = this.man = document.createElement('div'); m.className = 'snowman'; m.style.cssText = `left:${x}px;top:${this.gy}px`;
      const ball = (y, r) => `<circle cx="0" cy="${y}" r="${r}" fill="#fbfdff" stroke="#33304a" stroke-width="3.400"/><path d="M${-r * 0.5} ${y + r * 0.6} q${r * 0.6} ${r * 0.35} ${r * 1.1} -${r * 0.2}" stroke="#c4d5e8" stroke-width="4" fill="none"/>`, parts = [ball(-24, 25), ball(-62, 18), `<path d="M-17 -50 Q0 -42 17 -50 L16 -43 Q0 -35 -16 -43Z M8 -44 l8 16 l-8 1 l-5 -15z" fill="#d8433f" stroke="#33304a" stroke-width="2.800"/><circle cx="-6" cy="-66" r="2.400" fill="#33304a"/><circle cx="6" cy="-66" r="2.400" fill="#33304a"/><path d="M0 -62 L14 -59 L0 -57Z" fill="#f29a3f" stroke="#33304a" stroke-width="2"/><path d="M-22 -34 L-38 -48 M22 -34 L38 -46" stroke="#7a4f30" stroke-width="4"/><path d="M-13 -78 H13 M-9 -78 V-92 H9 V-78Z" fill="#4a5d9c" stroke="#33304a" stroke-width="3.400"/>`]; let done = 0;
      const draw = () => { m.innerHTML = `<svg width="1" height="1" style="overflow:visible;display:block" stroke-linejoin="round" stroke-linecap="round"><g transform="scale(${k})">${parts.slice(0, done).join('')}</g></svg>`; }; document.body.append(m); p.dir = s; this.act(p, 'nantuyet'); for (done = 1; done <= 3; done++) { yield 2.3; if (this.man !== m) return; draw(); emit('puff', 3, x, this.gy - 20 * k * done, 12); }
      p.set('happy'); this.say(p, 'ttnguoituyet'); yield 2.6;
    }
    while (this.end > T) { this.act(p, 'hung'); yield 4.5; this.act(p, 'neplanh'); yield 2.2; }
  },
  *la(p) { yield* this.play(p, 'ttla'); },
  *hoa(p) { yield* this.play(p, 'tthoa'); },
  *play(p, line) { this.say(p, line); while (this.end > T) { this.act(p, 'hung'); yield 4.2; if (this.end - T > 6) { this.act(p, 'mualua'); yield 5; } if (Math.random() < 0.4) { const [lo, hi] = p.range(); p.walkTo(clampTo(this.x + rand(-0.32, 0.32) * this.W, lo, hi), true); while (p.state === 'walk') yield 0.05; } } p.set('happy'); yield 1.4; }
};
