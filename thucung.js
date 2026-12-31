// Thú cưng: mỗi con theo chân một NPC, chỉ chạy trên thanh taskbar. Không kéo, không ném được; bấm hay rê chuột để vuốt ve, thả đồ ăn trong Túi đồ để cho ăn
const { THU } = VETHU;
const TRO = { meo: ['duoi', 'vo'], cho: ['lan', 'sua'], tho: ['nhaynho', 'xoaynhay'], slime: ['nayto', 'bep'], cao: ['bo', 'duoi'], rong: ['lua', 'bay'] };
class Thu {
  constructor(id, i) {
    this.id = id; this.D = THU[id]; this.i = i; this.dir = 1; this.x = pets[0] ? pets[0].x : innerWidth / 2; this.y = 0; this.st = 'dung'; this.since = T; this.until = T + 2; this.dist = 0; this.v = 0; this.vuotAt = -9; this.vuotN = 0; this.nap = 0; this.nhay = 0; this.pha = rand(0, 9);
    const e = this.el = document.createElement('div'); e.className = 'thu'; e.innerHTML = `<svg width="1" height="1" stroke="#33304a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g class="ca2">${this.D.ve}</g></svg>`; document.body.append(e); this.all = e.querySelector('.ca2');
    this.b = {}; for (const k of ['duoi', 'than', 'dau', 'tai', 'canh', 'thungoi', 'thunam', 's1', 's2', 't1', 't2']) { const q = e.querySelector('.' + k); if (q) this.b[k] = [q, +q.dataset.x || 0, +q.dataset.y || 0]; }
  }
  get S() { return cfg.chieuCao / 300 * 0.92; }
  set(st, s = 3) { this.st = st; this.since = T; this.until = T + s; }
  noi(chu, c = 'text') { emit(c, 1, this.x, FLOOR() - this.y - this.D.cao * this.S - 6, 4, chu); }
  box() { const S = this.S, w = this.id === 'slime' ? 46 : 58, h = this.D.cao * (['nam', 'ngu'].includes(this.st) ? 0.72 : 1), y = FLOOR() - this.y; return [this.x - w * S, y - h * S, this.x + w * S, y]; }
  hit(x, y, m = 0) { const b = this.box(); return x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m; }

  /* ---- Đi theo NPC ---- */
  get chu() { return pets[this.i % pets.length]; }
  dich() { // chỗ đứng cạnh chủ, không chồng lên bạn khác
    const p = this.chu; if (!p) return this.x; const H = cfg.chieuCao, dong = Math.floor(this.i / pets.length), s = this.phia || 1, lo = 60 * this.S, hi = innerWidth - lo; if (this.ngoai) return this.ngoai; let x = p.x + s * H * (0.46 + dong * 0.36); if (x < lo || x > hi) { this.phia = -s; x = p.x - s * H * (0.46 + dong * 0.36); } return clampTo(x, lo, hi);
  }
  step(dt) {
    const p = this.chu; if (!p) return; const bong = choi.bong, H = cfg.chieuCao, u = T - this.since, tam = !['away'].includes(p.state); this.ngoai = 0;
    if (this.id === 'cho' && bong && !bong.npc && !bong.giu && bong.dat && this.st !== 'an') { this.ngoai = clampTo(bong.x - Math.sign(bong.x - this.x || 1) * 60 * this.S, 60, innerWidth - 60); if (this.every('sua', 1.6)) this.noi('gâu!'); } // cún thì mê bóng
    const g = this.dich(), d = Math.abs(g - this.x); if (d < H * 0.2) this.xaTu = T;
    if (['vuot', 'an', 'tro'].includes(this.st)) { if (T > this.until) this.set('dung', 1.5); }
    else if (this.st === 'di') { const xa = d > H * 1.8 || (p.state === 'hunt') || this.ngoai, vm = Math.max(xa ? 330 : 0, cfg.tocDo * 1.15, d * 1.3) * (this.D.kieu === 'chay' ? 1 : 0.9); this.chay = vm > 200; this.v = approach(this.v, Math.min(vm, 620), 7, dt); const b = Math.sign(g - this.x) * Math.min(d, this.v * dt); this.x += b; this.dist += Math.abs(b); if (Math.abs(b) > 0.05) this.dir = b > 0 ? 1 : -1; if (d < 6 + this.v * 0.02) { this.v = 0; this.set('dung', rand(1, 2.5)); if (Math.random() < 0.7) this.dir = p.x > this.x ? 1 : -1; } }
    else if (tam && T - (this.xaTu || T) > (this.st === 'ngu' ? 1.6 : 0.45)) { if (this.st === 'ngu' || this.st === 'nam') this.set('tro', 0.01); this.set('di', 99); this.v = 0; }
    else if (T > this.until) this.nghi(p);
    if (!tam) this.xaTu = T; this.anh(dt, u); this.ve();
  }
  every(k, s) { this.ev = this.ev || {}; if (T < (this.ev[k] || 0)) return false; this.ev[k] = T + s; return true; }
  nghi(p) { const r = Math.random(); const gio = new Date().getHours(); if (p.state === 'sleep' || ((gio >= 22 || gio < 6) && Math.random() < 0.3)) this.set('ngu', rand(14, 30)); else if (r < 0.26) this.set('ngoi', rand(5, 12)); else if (r < 0.42) this.set('nam', rand(6, 14)); else if (r < 0.62 && !focus.on && !cfg.dungYen) this.lamTro(); else if (r < 0.74 && !cfg.dungYen) { this.phia = -(this.phia || 1); this.set('dung', 0.5); } else { this.set('dung', rand(2, 5)); if (Math.random() < 0.4) this.dir *= -1; } }
  lamTro(k) { this.tro = k || pick(TRO[this.id]); this.moc = 0; this.x0 = this.x; this.set('tro', { duoi: 2.6, vo: 1.5, lan: 1.7, sua: 1.8, nhaynho: 2.1, xoaynhay: 1.3, nayto: 2, bep: 2.4, bo: 1.7, lua: 2.2, bay: 3.4 }[this.tro]); }
  anh(dt, u) { // hiệu ứng kèm theo
    const S = this.S, y = FLOOR() - this.y, once = (n, at) => u > at && this.moc < n && (this.moc = n, true);
    if (this.st === 'ngu' && this.every('z', 2.4)) emit('z', 1, this.x + this.dir * 24 * S, y - 60 * S, 5);
    if (this.st === 'di' && this.chay && this.every('bui', 0.16)) emit(this.id === 'slime' ? 'giot' : 'dust', 1, this.x - this.dir * 34 * S, y - 4, 5);
    if (this.st !== 'tro') return; const t = this.tro;
    if (t === 'sua' && (once(1, 0.25) || once(2, 0.95))) this.noi(pick(this.D.tieng)); if (t === 'lua' && (once(1, 0.8) || once(2, 1.2))) for (let i = 0; i < 4; i++) { const z = rand(20, 34) * S, x = this.x + this.dir * 72 * S, y0 = y - 66 * S, a = rand(-14, 14) * S, L = rand(70, 120) * S; flyEl(LUA(z), 'left:0;top:0;opacity:0', [0, 0.15, 1].map((k) => ({ transform: `translate(${x + this.dir * L * k - z / 2}px, ${y0 + a * k - z / 2}px) scaleX(${this.dir}) scale(${0.5 + k * 0.8})`, opacity: k === 1 ? 0 : k ? 1 : 0.6, offset: k })), 460 + i * 70); }
    if (t === 'bay' && u < 3 && this.every('phan', 0.18)) emit('moon', 1, this.x, y, 16 * S); if (t === 'bep' && once(1, 0.35)) { emit('giot', 5, this.x, y - 14 * S, 26 * S); } if (t === 'nayto' && (once(1, 0.62) || once(2, 1.28) || once(3, 1.92))) emit('giot', 3, this.x, FLOOR() - 5, 18 * S); if (t === 'bo' && once(1, 0.95)) emit('dust', 6, this.x + this.dir * 40 * S, FLOOR() - 4, 14); if (t === 'lan' && once(1, 1.5)) emit('star', 3, this.x, y - 70 * S, 14); if (t === 'xoaynhay' && once(1, 1)) emit('star', 5, this.x, y - 80 * S, 20);
  }

  /* ---- Dáng: chỉ xoay, dời các phần đã vẽ sẵn ---- */
  dat(k, r = 0, dx = 0, dy = 0, sx = 1, sy = 1) { const b = this.b[k]; if (b) b[0].setAttribute('transform', `translate(${(b[1] + dx).toFixed(2)} ${(b[2] + dy).toFixed(2)}) rotate(${r.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-b[1]} ${-b[2]})`); }
  ve() {
    const u = T - this.since, t = T + this.pha, st = this.st, k = this.D.kieu, sin = Math.sin, br = sin(t * 2.6); let mat = t % 4.3 < 0.13 ? 'nham' : 'mo', y = 0, R = 0, sx = 1, sy = 1 + br * 0.012, flip = 1, ox = 0, oy = 0; // R: xoay cả con quanh giữa thân
    const P = { duoi: [sin(t * (this.id === 'cho' ? 9 : 2.4)) * 9], than: [0], dau: [sin(t * 1.5) * 2, 0, br * 0.6], tai: [sin(t * 1.9) * 3], canh: [sin(t * 2.2) * 6], s1: [0], s2: [0], t1: [0], t2: [0] };
    const chan = (a, b, c, e) => { P.s1 = [a]; P.s2 = [b]; P.t1 = [c]; P.t2 = [e]; }, bo = (q) => { P.s1 = P.s2 = [0, 0, 3 * q, 1 + 0.1 * q, 1 - 0.55 * q]; P.t1 = [-40 * q, 6 * q, 9 * q]; P.t2 = [-52 * q, 6 * q, 11 * q]; P.than = [0, 0, 11 * q]; P.canh = [-10 * q, 0, 11 * q]; P.duoi[2] = 13 * q; };
    if (st === 'di' || (st === 'tro' && this.tro === 'bo' && u < 0.35)) {
      const w = this.dist / (this.S * (this.chay ? 17 : 11));
      if (k === 'chay') { const a = this.chay ? 40 : 27; if (this.chay) chan(sin(w) * a, sin(w + 0.6) * a, -sin(w) * a, -sin(w + 0.6) * a); else chan(sin(w) * a, -sin(w) * a, -sin(w) * a, sin(w) * a); y = Math.abs(sin(w)) * (this.chay ? 7 : 2.5); R = this.chay ? sin(w * 2 + 0.6) * -4 : 0; P.dau = [sin(w * 2) * 2.4, 0, Math.abs(sin(w)) * -1.5]; P.canh = [-18 + sin(t * 14) * 16]; P.duoi[0] += this.chay ? 14 : 0; }
      else { const q = (this.dist / (this.S * (k === 'nhay' ? 82 : 66))) % 1, a = sin(q * Math.PI); y = a * (k === 'nhay' ? 26 : 22); if (k === 'nhay') { R = (0.5 - q) * -26; P.s2 = [(0.5 - q) * -50]; P.t1 = [q < 0.5 ? -40 * a : 30 * a]; P.t2 = [q < 0.5 ? -52 * a : 22 * a]; P.tai = [-26 * a]; } else { sy = 0.8 + a * 0.34; sx = 1 / sy ** 0.7; } }
    } else if (st === 'ngoi') { const q = Math.min(1, u / 0.25); if (k === 'chay') { sy = 0.86 + 0.14 * q + br * 0.012; P.dau = [P.dau[0], -11, -14 + br * 0.6]; P.canh = [P.canh[0] - 6, -2, -4]; P.duoi = [P.duoi[0], this.id === 'rong' ? 2 : 6, { meo: 27, cho: 28, cao: 22, rong: 17 }[this.id]]; } else if (k === 'nhay') P.dau = [P.dau[0] + (u % 5 > 3.6 ? 10 : 0), -4 * q, 0]; }
    else if (st === 'nam' || st === 'ngu') { const q = Math.min(1, u / 0.35), z = st === 'ngu' ? 1 : 0; if (k === 'chay') { sy = 0.88 + 0.12 * q + br * 0.012; bo(1); P.dau = [(z ? 8 : 0) * q + P.dau[0] * (1 - z), 4 * q, (z ? 25 : 14) * q + br * 0.6]; P.duoi[0] = z ? -26 * q : P.duoi[0]; } else if (k === 'nhay') { P.dau = [z * 6 * q, 2 * q, (z ? 15 : 7) * q + br]; P.tai = [-62 * q * (z || 0.6)]; } else { sy = 1 - 0.16 * q + br * 0.03; sx = 1 / sy; } if (z) mat = 'nham'; }
    else if (st === 'vuot') { mat = 'cuoi'; const m = sin(t * 8); if (k === 'chay') { P.dau = [m * 5, 2, 3]; P.duoi = [sin(t * 16) * 16]; P.than = [0, 0, 1.5]; } else if (k === 'nhay') { P.dau = [m * 5, 0, 3]; P.tai = [-20 + m * 8]; } else { sy = 0.9 + m * 0.07; sx = 1 / sy; } }
    else if (st === 'an') { const m = Math.max(0, sin(t * 13)); mat = u > 1.5 ? 'cuoi' : mat; if (k === 'nay') { sy = 0.92 + m * 0.12; sx = 1 / sy; } else P.dau = [10 + m * 7, 5, 12 + m * 3]; }
    else if (st === 'tro') {
      const a = this.tro, H = (n) => Math.abs(sin(u * n));
      if (a === 'duoi') { const q = u * 9; flip = Math.cos(q) > 0 ? 1 : -1; ox = sin(q) * 13; chan(sin(t * 22) * 26, -sin(t * 22) * 26, -sin(t * 22) * 26, sin(t * 22) * 26); P.dau = [14, -4, 4]; P.duoi = [30, 10, 0]; mat = 'mo'; }
      else if (a === 'vo') { R = -14 * Math.min(1, u / 0.2); const m = sin(u * 15); P.t1 = [-70 + m * 30]; P.t2 = [-70 - m * 30]; P.dau = [6, 0, 0]; }
      else if (a === 'lan') { const q = clampTo((u - 0.15) / 1.2, 0, 1); R = 360 * q * q * (3 - 2 * q); y = -6 * sin(q * Math.PI); if (q > 0 && q < 1) { chan(40, 30, -40, -30); mat = 'cuoi'; } }
      else if (a === 'sua') { const m = u < 1.4 ? Math.max(0, sin(u * 9)) : 0; R = -7 * m; y = 7 * m; P.dau = [-14 * m, 0, -3 * m]; P.duoi = [sin(t * 18) * 16]; }
      else if (a === 'nhaynho') { y = H(4.4) * 20; P.s2 = [H(4.4) * 26]; P.t1 = P.t2 = [-H(4.4) * 40]; P.tai = [-H(4.4) * 24]; }
      else if (a === 'xoaynhay') { const q = clampTo(u / 0.95, 0, 1); y = sin(q * Math.PI) * 74; R = sin(q * Math.PI * 2) * 34; P.s2 = [50 * sin(q * Math.PI)]; P.tai = [-34 * sin(q * Math.PI)]; mat = 'cuoi'; }
      else if (a === 'nayto') { const q = (u / 0.65) % 1, h = sin(q * Math.PI); y = u < 1.95 ? h * 66 : 0; sy = u < 1.95 ? 0.74 + h * 0.46 : 1; sx = 1 / sy ** 0.8; mat = 'cuoi'; }
      else if (a === 'bep') { const q = u < 0.35 ? u / 0.35 : u < 1.7 ? 1 : 1 - (u - 1.7) / 0.7; sy = 1 - 0.62 * q + (u > 2.1 ? sin(u * 30) * 0.05 : 0); sx = 1 + 0.55 * q; mat = q > 0.6 ? 'nham' : 'mo'; }
      else if (a === 'bo') { const q = clampTo((u - 0.35) / 0.6, 0, 1); y = sin(q * Math.PI) * 60; R = -30 + 74 * q; if (u > 0.95) { const e = clampTo((u - 1.2) / 0.4, 0, 1); R = 44 * (1 - e); y = 0; } if (u < 0.35) R = -8; ox = 30 * Math.min(1, q) * (u > 1.2 ? 1 - clampTo((u - 1.2) / 0.4, 0, 1) : 1); P.t1 = P.t2 = [-50 * sin(q * Math.PI)]; P.s1 = P.s2 = [40 * sin(q * Math.PI)]; }
      else if (a === 'lua') { const m = u > 0.6 && u < 1.6; R = m ? -5 : 0; P.dau = [u < 0.6 ? -14 * u / 0.6 : m ? 6 + sin(t * 40) * 1.5 : 0]; P.canh = [-26]; mat = m ? 'cuoi' : 'mo'; }
      else if (a === 'bay') { const q = Math.min(1, u / 0.6, Math.max(0, (this.until - T) / 0.5)); y = 66 * q * q * (3 - 2 * q) + sin(t * 5) * 5 * q; P.canh = [-24 + sin(t * 26) * 34]; chan(24 * q, 30 * q, 20 * q, 26 * q); R = -6 * q; mat = 'cuoi'; }
    }
    this.y = Math.max(0, y) * this.S; const ng = k !== 'chay' ? '' : st === 'ngoi' ? 'thungoi' : st === 'nam' || st === 'ngu' ? 'thunam' : ''; if (ng !== this.ng) { this.ng = ng; for (const n of ['than', 's1', 's2', 't1', 't2', 'thungoi', 'thunam']) if (this.b[n]) this.b[n][0].setAttribute('display', (n.startsWith('thu') ? n === ng : !ng) ? 'inline' : 'none'); } for (const n in this.b) if (P[n]) this.dat(n, ...P[n]); if (mat !== this.mat) { this.mat = mat; this.el.dataset.mat = mat; }
    const g = k === 'nay' ? 0 : -34; this.all.setAttribute('transform', `translate(${(ox * this.dir).toFixed(1)} ${(-y + oy).toFixed(2)}) scale(${(this.dir * flip * sx).toFixed(3)} ${sy.toFixed(3)}) translate(0 ${g}) rotate(${R.toFixed(2)}) translate(0 ${-g})`); this.el.style.transform = `translate(${this.x}px, ${FLOOR()}px) scale(${this.S})`;
  }

  /* ---- Vuốt ve, cho ăn ---- */
  vuot(manh) {
    if (this.st === 'an') return; const moi = this.st !== 'vuot'; if (moi) this.set('vuot', 1.2); else this.until = T + 1.1; if (moi || this.every('tim', 0.4)) emit('heart', 1, this.x + rand(-14, 14), FLOOR() - this.y - this.D.cao * this.S, 10); if (moi && this.every('tieng', 2.5)) this.noi(pick(this.D.tieng)); if (manh) { gunSound('tick'); chibi.task('thu', 1); }
  }
  an(id, el) { const S = this.S, x = this.x + this.dir * 44 * S, y = FLOOR() - 16 * S; el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(.55)`; this.set('an', 2.3); setTimeout(() => { el.remove(); emit('crumb', 7, x, y, 8); }, 1300); setTimeout(() => { if (!thucung.l.includes(this)) return; emit('heart', 6, this.x, FLOOR() - this.D.cao * S, 18 * S); this.noi('măm măm'); chibi.task('thu', 1); }, 1500); }
}

const thucung = {
  l: [], on: undefined, next: 60,
  nap() { this.xep(); },
  xep() { const muon = nha.d && nha.d.thu ? Object.keys(nha.d.thu).filter((k) => THU[k] && !nha.d.thu[k].an).slice(0, VETHU.TOIDA) : []; this.l = this.l.filter((t) => { if (muon.includes(t.id)) return true; emit('puff', 6, t.x, FLOOR() - 30, 14); t.el.remove(); return false; }); muon.forEach((k, i) => { let t = this.l.find((q) => q.id === k); if (!t) { t = new Thu(k, i); this.l.push(t); t.x = clampTo(t.x + rand(-1, 1) * 90, 60, innerWidth - 60); if (this.on !== false) emit('star', 8, t.x, FLOOR() - 40, 24); } t.i = i; t.phia = i % 2 ? -1 : 1; }); this.on = undefined; },
  at(x, y, m) { return this.on ? [...this.l].reverse().find((t) => t.hit(x, y, m)) : null; },
  boxes() { return this.on ? this.l.map((t) => t.box()) : []; },
  down(x, y) { const t = this.at(x, y); if (!t) return false; t.vuot(true); return true; }, // chỉ vuốt, không nắm lên được
  step(dt) {
    const on = !!pets.length && !vangMat && !world.full && !playing(); if (on !== this.on) { this.on = on; for (const t of this.l) t.el.style.display = on ? '' : 'none'; } if (!on) return;
    for (const t of this.l) { t.step(dt); if (!grab && mouse.x !== t.mx && t.hit(mouse.x, mouse.y)) { if (t.mx !== undefined && T - (t.reAt || -9) < 0.5) { t.re = (t.re || 0) + Math.abs(mouse.x - t.mx); if (t.re > 60 * t.S) t.vuot(); } else t.re = 0; t.reAt = T; } t.mx = mouse.x; }
    if (T > this.next && this.l.length) { this.next = T + rand(150, 320); const t = pick(this.l), p = t.chu; if (p && nha.ranh(p) && ['ngoi', 'nam', 'dung'].includes(t.st) && !cfg.dungYen && !ban.now && !choi.ru) this.chuVuot(p, t); }
  },
  chuVuot(p, t) { // NPC cúi xuống vuốt thú của mình
    const m = choi.muon(p, () => {}), x = t.x + (p.x < t.x ? -1 : 1) * p.H * 0.34, [lo, hi] = p.range(), tu = T; t.set('ngoi', 12); p.walkTo(clampTo(x, lo, hi)); let bat = 0;
    const id = setInterval(() => { if (p.script !== m || !this.l.includes(t) || !this.on || T - tu > 14) { clearInterval(id); choi.tra(p, m); return; } if (p.state === 'walk') return; if (!bat) { bat = T; p.dir = t.x > p.x ? 1 : -1; t.dir = -p.dir; p.set('dua'); p.handA = 42; p.vui = true; p.say('thuvuot', { thu: t.D.ten.toLowerCase() }, false); } p.handA = 42 + Math.sin(T * 9) * 9; t.vuot(); if (T - bat > 3.4) { clearInterval(id); choi.tra(p, m, 'happy', 1.6); } }, 40);
  },
  async mua(k) { // bấm trong bảng: mua, thả ra, cho về
    const co = nha.d.thu[k]; gunSound('tick'); const dang = Object.values(nha.d.thu).filter((q) => !q.an).length; if (!co) { const r = await chibi.nhaMua('thu:' + k); if (!r || !r.ok || nha.d.thu[k]) return; nha.d.thu[k] = { an: dang >= VETHU.TOIDA }; if (nha.bang) nha.bang.sao = r.sao; gunSound('go'); const p = pets[0]; if (p && !p.script) p.say('thumoi', { thu: THU[k].ten.toLowerCase() }); } else if (co.an && dang >= VETHU.TOIDA) { if (nha.bang) nha.bang.nhac = `Chỉ thả ra được ${VETHU.TOIDA} con một lúc. Cho bớt một con về nhé.`; } else co.an = !co.an;
    this.xep(); nha.luu(); if (nha.bang) nha.veBang();
  }
};
