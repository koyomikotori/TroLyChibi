// Mini game hứng sao: NPC chạy theo con trỏ, đội giỏ hứng sao và né thiên thạch
const SKY = {
  sao: [1, 34, '<path d="M24 4 L30 17 L44 18.500 L33.500 28 L37 42 L24 34.500 L11 42 L14.500 28 L4 18.500 L18 17Z" fill="#ffd34d"/><path d="M19 22 v3 M29 22 v3 M21.500 28.500 q2.500 2 5 0" stroke-width="2.200" fill="none"/>'],
  saolon: [3, 52, '<path d="M24 4 L30 17 L44 18.500 L33.500 28 L37 42 L24 34.500 L11 42 L14.500 28 L4 18.500 L18 17Z" fill="#ff9fb4"/><path d="M18 24 q2 -3 4 0 M26 24 q2 -3 4 0 M21 28.500 h6 q0 4 -3 4 q-3 0 -3 -4z" stroke-width="2" fill="none"/>'],
  trang: [5, 48, '<path d="M30 5 A19 19 0 1 0 43 32 A15 15 0 0 1 30 5Z" fill="#fff0a8"/><path d="M14 24 q2 -2 4 0 M17 31 q3 2 6 0" stroke-width="2" fill="none"/>'],
  da: [-3, 50, '<path d="M9 30 Q5 18 16 11 Q30 4 40 15 Q47 28 37 38 Q22 46 9 30Z" fill="#7d6f86"/><circle cx="20" cy="20" r="4" fill="#5f5369" stroke-width="2"/><circle cx="32" cy="28" r="5" fill="#5f5369" stroke-width="2"/><path d="M18 31 l5 -2 M34 17 l-5 -1" stroke-width="2.400"/>']
};
const stars = {
  on: false, left: 0, ready: 0, score: 0, items: [], spawn: 0, doneTill: 0, hits: 0,
  start() {
    if (this.on) return; stopGames(); Object.assign(this, { on: true, left: 40, ready: 2.2, score: 0, spawn: 0, hits: 0, doneTill: 0 }); $('hud').classList.add('on');
    for (const p of pets) { p.interrupt(); p.chaseEnd = 0; if (p.perch) p.drop(); } pets[0].say('hungsao');
  },
  stop(quit = true) {
    if (!this.on) return; this.on = false; $('big').classList.remove('on'); for (const i of this.items) i.el.remove(); this.items = [];
    const s = this.score; for (const p of pets) if (p.state === 'gather') p.set(quit ? 'idle' : s >= 20 ? 'dance' : 'happy', quit ? 1 : 3.5);
    if (s > 0) { wallet(s); chibi.task('sao', s); }
    if (quit) { $('hud').classList.remove('on'); return; }
    chibi.stat('sao_diem', s); if (!this.hits) chibi.stat('sao_sach', s); chibi.task('van', 'sao');
    const h = $('hud').children; h[0].textContent = 'Hết giờ!'; h[1].textContent = `+${s} ★`; h[2].textContent = `Trúng đá ${this.hits} lần`; this.doneTill = T + 5;
    pets[0].say(s > 0 ? 'hungxong' : 'ketquakhong', { sao: s }); for (const p of pets) p.gain(Math.min(6, 1 + Math.floor(s / 8)));
  },
  step(dt) {
    if (!this.on) { if (this.doneTill && T > this.doneTill) { this.doneTill = 0; if (!playing()) $('hud').classList.remove('on'); } return; }
    for (const p of pets) if (['idle', 'walk', 'sit', 'kneel', 'happy', 'sleep', 'stretch', 'dance', 'ledge', 'watch', 'aim', 'sulk', 'tired'].includes(p.state)) p.set('gather');
    const h = $('hud').children, big = $('big');
    h[0].textContent = Math.ceil(this.left) + 's'; h[1].textContent = `${this.score} ★`; h[2].textContent = 'Rê chuột để chạy, né thiên thạch!';
    if (this.ready > 0) { this.ready -= dt; big.textContent = this.ready > 0.7 ? Math.ceil((this.ready - 0.7) / 0.5) : 'Hứng!'; big.classList.toggle('on', this.ready > 0); return; }
    this.left -= dt; if (this.left <= 0) { this.stop(false); return; }
    const k = 1 - this.left / 40; if ((this.spawn -= dt) <= 0) { this.spawn = rand(0.42, 0.8) * (1 - k * 0.38); this.add(k); }
    for (let n = this.items.length - 1; n >= 0; n--) {
      const i = this.items[n]; i.t += dt; i.y += i.vy * dt; i.x += (i.vx + Math.sin(i.t * 2.4 + i.ph) * i.sway) * dt; i.rot += i.vr * dt;
      if (i.id === 'da' && i.t - i.puff > 0.05) { i.puff = i.t; emit('fire', 1, i.x - i.vx * 0.03, i.y - i.size * 0.45, 8); }
      let gone = i.y > innerHeight + i.size;
      for (const p of pets) {
        if (p.state !== 'gather') continue; const H = p.H, rock = i.id === 'da';
        if (Math.abs(i.x - p.x) < H * (rock ? 0.25 : 0.33) && i.y > p.y - H * (rock ? 0.98 : 1.16) && i.y < p.y - H * (rock ? 0.1 : 0.5)) {
          gone = true; const v = SKY[i.id][0]; this.score = Math.max(0, this.score + v); emit('text', 1, i.x, p.y - H * 1.15, 4, (v > 0 ? '+' : '−') + Math.abs(v) + ' ★');
          if (rock) { this.hits++; p.vx = p.vy = 0; p.rot = p.dir; p.set('splat', 1.1); p.say('trungda'); emit('star', 5, p.x, p.y - H * 0.8, 30); } else emit('star', v > 1 ? 4 : 1, i.x, i.y, 16); break;
        }
      }
      if (gone) { i.el.remove(); this.items.splice(n, 1); continue; }
      i.el.style.transform = `translate(${i.x}px, ${i.y}px) translate(-50%,-50%) rotate(${i.rot}deg)`;
    }
  },
  add(k) {
    const r = Math.random(), id = r < 0.24 + k * 0.12 ? 'da' : r < 0.86 ? 'sao' : r < 0.96 ? 'saolon' : 'trang', size = SKY[id][1] * clampTo(pets[0].H / 200, 0.8, 1.5), e = document.createElement('div'); e.className = 'food'; e.style.transform = 'translate(-999px, -999px)'; e.style.width = e.style.height = size + 'px';
    e.innerHTML = `<svg viewBox="0 0 48 48" width="${size}" height="${size}"><g ${st}>${SKY[id][2]}</g></svg>`; document.body.append(e);
    const near = id === 'da' && Math.random() < 0.5 ? pets[0].x + rand(-120, 120) : rand(innerWidth * 0.06, innerWidth * 0.94), spd = innerHeight / 800;
    this.items.push({ id, size, el: e, x: clampTo(near, 40, innerWidth - 40), y: -size, vx: id === 'da' ? rand(-50, 50) : rand(-20, 20), vy: (id === 'da' ? rand(330, 430) : id === 'trang' ? rand(300, 380) : rand(190, 290)) * (1 + k * 0.45) * spd, sway: id === 'da' ? 0 : rand(20, 70), ph: rand(0, 6), rot: 0, vr: id === 'da' ? rand(-160, 160) : rand(-40, 40), t: 0, puff: 0 });
  },
  run(p, dt) { // các NPC khác chạy kèm hai bên
    const k = pets.indexOf(p), off = k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2) * p.H * 0.85, tx = clampTo(mouse.x + off, p.half, innerWidth - p.half), dx = tx - p.x, top = 760 * clampTo(innerWidth / 1500, 0.8, 1.7);
    p.vx = approach(p.vx, Math.abs(dx) < 4 ? 0 : clampTo(dx * 7, -top, top), 14, dt); p.x = clampTo(p.x + p.vx * dt, p.half, innerWidth - p.half); p.dist += Math.abs(p.vx) * dt; if (Math.abs(p.vx) > 40) p.dir = p.vx > 0 ? 1 : -1;
  }
};
const playing = () => food.on || tag.on || stars.on || cards.on || gun.on || cau.on;
function stopGames() { if (food.on) food.stop(true); tag.stop(); stars.stop(); cards.stop(); gun.stop(); cau.stop(); fest.stop(); sky.stop(true); focus.stop(false); tag.doneTill = stars.doneTill = cards.doneTill = 0; if (duo.now) duo.now.cancel(); if (ban.now) ban.end(true); vuon.dong(); $('hud').classList.remove('on'); }
function wallet(n) { if (n > 0) chibi.stars(Math.round(n)); }
