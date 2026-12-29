// Đồ đặt sát thanh taskbar: NPC tự tới ngồi, ngủ, trú mưa; bếp lửa nấu nông sản trong vườn thành món ăn
const { DO: DOD, MON } = DODAT;
for (const k in MON) FOODS['m_' + k] = [MON[k].ten.toLowerCase(), MON[k].ve];
const nha = {
  d: null, o: {}, bang: null, dung: [], bepNau: null, next: 25, on: undefined, noi: null,
  get S() { return cfg.chieuCao / 300; },
  get hien() { return !!this.d && !this.d.an && !world.full && !playing() && !vangMat; },
  nap(d) { this.d = d; this.dungHinh(); thucung.nap(); },
  luu() { if (this.d) chibi.nha(this.d); },
  dat: (k) => nha.d && nha.d.do[k] && !nha.d.do[k].an, // đang bày ra
  x(k) { return this.o[k] ? this.o[k].x : 0; },
  toi_: () => { const h = new Date().getHours(); return h >= 18 || h < 6; },

  /* ---- Dựng hình: lớp sau nằm dưới NPC, lớp trước nằm trên ---- */
  dungHinh() {
    for (const k in this.o) { this.o[k].sau.remove(); this.o[k].truoc.remove(); } this.o = {}; if (!this.d) return; this.wCu = cfg.chieuCao + '|' + innerWidth;
    for (const k in this.d.do) if (DOD[k] && !this.d.do[k].an) {
      const D = DOD[k], mk = (h, c) => { const e = document.createElement('div'); e.className = 'dodat ' + c; e.innerHTML = `<svg width="1" height="1" stroke="#33304a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g transform="scale(${this.S})">${h}</g></svg>`; return e; };
      const sau = mk((D.sang ? '' : '') + D.sau + (D.day ? `<g class="day" transform="translate(0 -322)">${D.day}</g>` : ''), 'dsau'), truoc = mk(D.truoc + (D.dayt ? `<g class="day" transform="translate(0 -322)">${D.dayt}</g>` : ''), 'dtruoc'); document.body.prepend(sau); document.body.append(truoc); this.o[k] = { sau, truoc, day: [sau, truoc].map((e) => e.querySelector('.day')).filter(Boolean), x: 0, goc: 0, vg: 0 }; if (D.sang) { const q = document.createElement('i'); q.className = 'quang'; q.style.cssText = `width:${this.S * 420}px;height:${this.S * 420}px;left:${-this.S * 210}px;top:${D.sang[1] * this.S - this.S * 210}px`; sau.prepend(q); }
      this.datX(k, this.d.do[k].x * innerWidth);
    }
    this.on = undefined; this.den();
  },
  datX(k, x) { const o = this.o[k], w = DOD[k].khung[0] * this.S; o.x = clampTo(x, w + 2, Math.max(w + 2, innerWidth - w - 2)); o.sau.style.transform = o.truoc.style.transform = `translate(${o.x}px, ${FLOOR()}px)`; },
  den() { const o = this.o.den; if (!o) return; const v = this.d.do.den.den, sang = v === undefined || v === null ? this.toi_() : v; if (o.sang === sang) return; o.sang = sang; o.sau.classList.toggle('sang', sang); },
  choTrong(k) { // tìm chỗ trống để bày, né vườn và các món đã có
    const w = DOD[k].khung[0] * this.S, ban = []; if (vuon.hien && vuon.el) ban.push([vuon.x0, vuon.x0 + vuon.el.offsetWidth]); for (const j in this.o) if (j !== k) ban.push([this.x(j) - DOD[j].khung[0] * this.S, this.x(j) + DOD[j].khung[0] * this.S]); let tot = innerWidth / 2, it = Infinity;
    for (let x = w + 8; x < innerWidth - w - 8; x += 24) { const de = ban.reduce((a, [l, r]) => a + Math.max(0, Math.min(r, x + w) - Math.max(l, x - w)), 0) + Math.abs(x - innerWidth * 0.6) * 0.02; if (de < it) { it = de; tot = x; } } return tot;
  },

  step(dt) {
    if (!this.d || vangMat) return; if (this.wCu !== cfg.chieuCao + '|' + innerWidth) { this.xong(); this.dungHinh(); }
    const on = this.hien; if (on !== this.on) { this.on = on; for (const k in this.o) this.o[k].sau.style.display = this.o[k].truoc.style.display = on ? '' : 'none'; if (!on) { this.xong(); if (this.bang) this.dong(); } } if (!on) { if (this.bepNau) this.stepNau(); return; }
    const u = this.o.xichdu; if (u && (u.goc || u.vg || u.day_)) { // con lắc thật: NPC nhún thì đu cao dần, thôi nhún thì chậm lại
      const E = u.vg * u.vg / 2 + 7.5 * (1 - Math.cos(u.goc)); u.vg += (-Math.sin(u.goc) * 7.5 - u.vg * (u.day_ ? 0.02 : 0.9) + (u.day_ && E < 0.75 ? Math.sign(u.vg || 1) * 0.42 : 0)) * dt; u.goc += u.vg * dt; if (!u.day_ && Math.abs(u.goc) + Math.abs(u.vg) < 0.012) { u.goc = u.vg = 0; for (const e of u.day) e.setAttribute('transform', 'translate(0 -322)'); } }
    if (u && u.goc) for (const e of u.day) e.setAttribute('transform', `translate(0 -322) rotate(${(-u.goc * 180 / Math.PI).toFixed(2)})`); // cùng góc với NPC trong khung hình này
    for (const v of [...this.dung]) v.step(); if (this.bepNau) this.stepNau(); if (T > (this.tDen || 0)) { this.tDen = T + 20; this.den(); }
    if (T > this.next) { this.next = T + 7; this.nghi(); }
  },

  /* ---- NPC dùng đồ ---- */
  ranh: (p) => !p.art.isImage && vuon.ranh(p) && duo.free(p),
  choNgoi(k) { const D = DOD[k]; return D.ngoi.map((_, i) => i).filter((i) => !this.dung.some((v) => v.k === k && v.i === i)); },
  nghi() { // lâu lâu có bạn đi nghỉ; trời mưa thì rủ nhau vô lều, tối thì ra võng
    if (cfg.dungYen || focus.on || fest.on || guide.on || choi.bong || choi.ru) return; const l = pets.filter((p) => this.ranh(p) && T > (p.nhaNghi || 0)); if (!l.length) return; const mua = sky.on === 'mua' || sky.on === 'tuyet'; if (!mua && Math.random() > 0.16) return;
    const co = Object.keys(this.o).filter((k) => (DOD[k].ngoi.length || DOD[k].ngam) && (DOD[k].ngam || this.choNgoi(k).length) && (!mua || DOD[k].che)); if (!co.length) return; const p = pick(l), k = !mua && this.toi_() && co.includes('vong') && Math.random() < 0.5 ? 'vong' : pick(co); this.moi(p, k);
  },
  moi(p, k, goi) { // k: món đồ; goi: bạn vừa bấm gọi
    const D = DOD[k], i = D.ngam ? -1 : this.choNgoi(k)[0]; if (i === undefined) return false; p.stay = null; p.interrupt(); p.lastTouch = goi ? T : p.lastTouch;
    const v = { p, k, i, at: 0, gen: null, ngoi: false, cancel: () => { this.dung = this.dung.filter((q) => q !== v); if (p.script === v) p.script = null; p.goal = null; p.nghieng = 0; p.nhinThang = false; if (p.treo) { p.x += Math.sin(p.treo.g) * DOD.xichdu.du * this.S; p.treo = null; } p.nang = 0; p.nhaNghi = T + rand(90, 260); if (k === 'xichdu' && this.o.xichdu) this.o.xichdu.day_ = false; if ((v.ngoi || p.state === 'dua') && !BUSY.includes(p.state)) { p.y = FLOOR(); p.set('idle', 1.5); } }, step: () => { if (!pets.includes(p) || p.script !== v || !this.o[k] || !['idle', 'walk', 'happy', 'dua', 'dance', ...(D.ngoi.map((q) => q[2]))].includes(p.state)) { v.cancel(); return; } if (v.moi_) v.moi_(); if (T < v.at) return; const n = v.gen.next(); if (n.done) { v.cancel(); if (!BUSY.includes(p.state)) p.set('idle', rand(1, 3)); } else v.at = T + n.value; } };
    this.dung.push(v); p.set('idle'); p.script = v; v.gen = D.ngam ? this.gNgam(v) : this.gNgoi(v, goi); return true;
  },
  *gNgoi(v, goi) {
    const { p, k, i } = v, D = DOD[k], [dx, cao, dang, ng] = D.ngoi[i], S = this.S, X = () => this.x(k) + dx * S; const [lo, hi] = p.range(); p.walkTo(clampTo(X(), lo, hi), !!goi || (sky.on && Math.abs(p.x - X()) > p.H)); while (p.state === 'walk') yield 0.05;
    if (k === 'xichdu') while (this.o.xichdu && this.o.xichdu.goc) yield 0.05; const x0 = p.x, t0 = T; v.ngoi = true; v.moi_ = () => { const e = Math.min(1, (T - t0) / 0.32), h = e * e * (3 - 2 * e); p.x = x0 + (X() - x0) * h; p.nang = cao * S * h + Math.sin(e * Math.PI) * p.H * 0.08; }; yield 0.34; if (k === 'xichdu') { const o = this.o.xichdu; o.day_ = true; if (!o.vg) o.vg = 0.3; v.moi_ = () => { p.x = X(); p.nang = cao * S; p.treo = { g: o.goc, P: D.du * S, k: clampTo(o.vg / 1.2 * p.dir, -1, 1) }; }; }
    else v.moi_ = () => { p.x = X(); p.nang = cao * S; p.nghieng = ng; }; p.dir = k === 'vong' ? 1 : k === 'ghebang' ? (i ? -1 : 1) : Math.random() < 0.5 ? 1 : -1; p.nhinThang = !D.ngu && k !== 'xichdu'; p.set(dang); emit('dust', 2, p.x, FLOOR() - 4, 12); if (k === 'dem') p.set('sit');
    p.say(sky.on === 'mua' && D.che ? 'nhalieu' : 'nha' + k, {}, false); const het = T + (goi ? rand(40, 80) : rand(35, 100)); while (T < het || (D.che && (sky.on === 'mua' || sky.on === 'tuyet'))) { yield 1; if (D.ngu && Math.random() < 0.45) emit('z', 1, p.x - p.H * 0.18, p.y - p.H * 0.55, 6); if (k === 'xichdu' && Math.random() < 0.2) emit('note', 1, p.x, p.y - p.H, 12); }
    if (k === 'xichdu') { const o = this.o.xichdu; o.day_ = false; const cho = T + 5; while (T < cho && Math.abs(o.goc) + Math.abs(o.vg) > 0.12) yield 0.05; p.treo = null; } // đợi xích đu chậm lại rồi mới xuống
    const t1 = T, xa = p.x, na = p.nang; p.nghieng = 0; p.set('idle'); v.moi_ = () => { const e = Math.min(1, (T - t1) / 0.3); p.nang = na * (1 - e * e) + Math.sin(e * Math.PI) * p.H * 0.06; p.x = xa; }; yield 0.32; v.moi_ = null; p.nang = 0;
  },
  *gNgam(v) { const { p, k } = v, S = this.S, w = DOD[k].khung[0] * S, s = p.x < this.x(k) ? -1 : 1, [lo, hi] = p.range(); let x = this.x(k) + s * (w + p.H * 0.22); if (x < lo || x > hi) x = this.x(k) - s * (w + p.H * 0.22); p.walkTo(clampTo(x, lo, hi)); while (p.state === 'walk') yield 0.05; p.dir = this.x(k) > p.x ? 1 : -1; p.say('nha' + k, {}, false); p.set('dua'); for (let n = 0; n < 6; n++) { p.handA = 58; yield 0.35; p.handA = 96; yield 0.12; for (let q = 0; q < 3; q++) this.vun(p, this.x(k) + rand(-0.62, 0.62) * w, FLOOR() - rand(23, 33) * S, q * 0.07); yield 0.75; } p.set('happy'); yield 1.4; },
  vun(p, x1, y1, tre) { // một vụn bánh bay vòng từ tay ra mặt nước, chạm nước thì loang sóng và bắn vài giọt lên
    const S = this.S, x0 = p.x + p.dir * p.H * 0.33, y0 = p.y - p.H * 0.38, r = 7 * S, F = []; for (let i = 0; i <= 8; i++) { const k = i / 8; F.push({ transform: `translate(${x0 + (x1 - x0) * k - r / 2}px, ${y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * p.H * 0.12 - r / 2}px)`, opacity: 1 }); }
    setTimeout(() => { if (vangMat || !this.on) return; flyEl(`<svg viewBox="-5 -5 10 10" width="${r}" height="${r}" style="display:block"><circle r="4" fill="#c98a4a" stroke="#33304a" stroke-width="1.600"/></svg>`, 'left:0;top:0;z-index:5', F, 480); setTimeout(() => { if (vangMat || !this.on) return; const e = document.createElement('div'); e.className = 'gon'; e.style.left = x1 + 'px'; e.style.top = y1 + 'px'; document.body.append(e); setTimeout(() => e.remove(), 520); for (let i = 0; i < 2; i++) { const a = rand(-9, 9) * S, h = rand(12, 20) * S, z = 5 * S; flyEl(`<svg viewBox="-5 -6 10 12" width="${z}" height="${z}" style="display:block"><path d="M0 -5 Q5 1 0 5 Q-5 1 0 -5Z" fill="#bfe8ff" stroke="#3c86bf" stroke-width="1.200"/></svg>`, 'left:0;top:0;z-index:5', [0, 0.5, 1].map((q) => ({ transform: `translate(${x1 + a * q - z / 2}px, ${y1 - Math.sin(Math.PI * q) * h - z / 2}px)`, opacity: q < 1 ? 1 : 0 })), 380); } }, 480); }, tre * 1000);
  },
  xong() { for (const v of [...this.dung]) v.cancel(); },

  /* ---- Nấu ăn ---- */
  them(c) { if (!this.d) return; this.d.kho[c] = Math.min(DODAT.KHO, (this.d.kho[c] || 0) + 1); this.luu(); if (this.bang) this.veBang(); },
  du(m) { return Object.entries(MON[m].can).every(([c, n]) => (this.d.kho[c] || 0) >= n); },
  nau(m) {
    if (this.bepNau || !this.dat('bep') || !this.du(m)) return; for (const c in MON[m].can) this.d.kho[c] -= MON[m].can[c]; this.luu(); this.dong(); const b = this.bepNau = { m, k: 0, t: T, p: null, v: null, tay: 0 };
    const p = pets.filter((q) => !q.art.isImage && !q.perch && (this.ranh(q) || (!q.script && choi.duoc(q)))).sort((q, r) => Math.abs(q.x - this.x('bep')) - Math.abs(r.x - this.x('bep')))[0]; if (!p) return; p.stay = null; p.interrupt(); const vat = []; b.p = p;
    const v = b.v = { k: 'bep', i: 9, p, at: 0, cancel: () => { this.dung = this.dung.filter((q) => q !== v); for (const e of vat) e.remove(); if (p.script === v) p.script = null; p.goal = null; if (this.bepNau === b) b.p = null; if (['dua', 'walk', 'idle'].includes(p.state)) p.set('idle', 1); }, step: () => { if (!pets.includes(p) || p.script !== v || !['dua', 'walk', 'idle', 'happy'].includes(p.state)) { v.cancel(); return; } if (T < v.at) return; const n = v.gen.next(); if (n.done) v.cancel(); else v.at = T + n.value; } }; this.dung.push(v); p.set('idle'); p.script = v;
    v.gen = (function* () { const S = nha.S, s = p.x < nha.x('bep') ? -1 : 1, [lo, hi] = p.range(); let x = nha.x('bep') + s * p.H * 0.44; if (x < lo || x > hi) x = nha.x('bep') - s * p.H * 0.44; p.walkTo(x, Math.abs(x - p.x) > p.H * 2); while (p.state === 'walk') yield 0.05; p.dir = nha.x('bep') > p.x ? 1 : -1; p.set('dua'); p.say('nauan', { mon: MON[m].ten.toLowerCase() }, false); const e = document.createElement('div'); e.className = 'food'; e.style.width = p.H * 0.09 + 'px'; e.innerHTML = '<svg viewBox="0 0 20 80" width="100%" stroke="#33304a" stroke-width="4" stroke-linejoin="round"><path d="M7 2 H13 V52 H7Z" fill="#c98549"/><ellipse cx="10" cy="64" rx="8" ry="12" fill="#d99a5b"/></svg>'; document.body.append(e); vat.push(e); while (nha.bepNau === b) { const a = T * 4; p.handA = 84 + Math.sin(a) * 7; e.style.transform = `translate(${nha.x('bep') - p.dir * 14 * S + Math.cos(a) * 9 * S}px, ${FLOOR() - 98 * S}px) translate(-50%, -78%) rotate(${Math.cos(a) * 9 - p.dir * 12}deg)`; yield 0.03; } vat.pop().remove(); p.set('happy'); yield 1.6; })();
  },
  stepNau() { // NPC đứng khuấy thì mau chín hơn; bạn bấm vào nồi cũng khuấy giúp được
    const b = this.bepNau, dt = Math.min(0.2, T - b.t); b.t = T; b.k += dt / (b.p && b.p.state === 'dua' ? 11 : 20); const x = this.x('bep'), y = FLOOR() - 104 * this.S; if (this.on && Math.random() < dt * 5) emit('puff', 1, x, y, 20 * this.S); if (this.on && Math.random() < dt * 2) emit('moon', 1, x, y, 26 * this.S); if (b.k < 1) return;
    this.bepNau = null; const m = b.m, moi = !this.d.nau[m]; this.d.nau[m] = (this.d.nau[m] || 0) + 1; this.d.mon[m] = Math.min(20, (this.d.mon[m] || 0) + 1); this.luu(); chibi.task('nau', 1); if (moi) wallet(10); if (choi.el) { choi.xep(); choi.ve(); }
    if (this.on) { const z = 74 * this.S; flyEl(`<svg viewBox="0 0 48 48" width="${z}" height="${z}"><g ${VK}>${MON[m].ve}</g></svg>`, 'left:0;top:0;z-index:8', [[0, 0.3, 0], [-40, 1.25, 1], [-52, 1.1, 1], [-56, 1.1, 1], [-90, 0.8, 0]].map(([h, s, o]) => ({ transform: `translate(${x - z / 2}px, ${y - z + h * this.S}px) scale(${s})`, opacity: o })), 2600); emit('star', moi ? 16 : 8, x, y - 60 * this.S, 40 * this.S); emit('text', 1, x, y - 130 * this.S, 4, `${MON[m].ten}${moi ? ', món mới! +10 ★' : ''}`); gunSound('go'); if (b.p) b.p.say('nauxong', { mon: MON[m].ten.toLowerCase() }, false); }
  },

  /* ---- Bấm và kéo ---- */
  khung(k) { const [w, h] = DOD[k].khung, S = this.S, x = this.x(k), y = FLOOR(); if (k === 'xichdu') return [[x - 40 * S, y - 350 * S, x + 50 * S, y - 250 * S], [x - 44 * S, y - 80 * S, x + 44 * S, y - 40 * S], [x - 134 * S, y - 110 * S, x - 80 * S, y], [x + 80 * S, y - 110 * S, x + 148 * S, y]]; if (k === 'vong') return [[x - 146 * S, y - 140 * S, x + 146 * S, y - 18 * S], [x - 210 * S, y - 230 * S, x - 176 * S, y], [x + 176 * S, y - 230 * S, x + 210 * S, y]]; if (k === 'leu') return [[x - w * S, y - h * 0.45 * S, x + w * S, y], [x - w * 0.5 * S, y - h * S, x + w * 0.5 * S, y - h * 0.45 * S]]; return [[x - w * S, y - h * S, x + w * S, y]]; },
  boxes(sau) { if (!sau) return this.bang ? [elBox(this.bang.el)] : []; return this.on ? Object.keys(this.o).flatMap((k) => this.khung(k)) : []; },
  at(x, y) { return this.on ? Object.keys(this.o).reverse().find((k) => this.khung(k).some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3])) : null; },
  down(x, y, sau) {
    if (!sau) { const b = this.bang; if (!b || !inEl(b.el, x, y)) return false; if (inEl(b.el.querySelector('.x'), x, y, 4)) { this.dong(); return true; } const tb = [...b.el.querySelectorAll('[data-t]')].find((q) => inEl(q, x, y)); if (tb) { if (tb.dataset.t !== b.loai) { b.loai = tb.dataset.t; b.nhac = ''; gunSound('tick'); const h = b.el.offsetHeight; this.veBang(); this.noi.y += h - b.el.offsetHeight; this.datBang(); } return true; } const c = [...b.el.querySelectorAll('[data-k]')].find((q) => inEl(q, x, y)); if (c) this.bam(c.dataset.k, [...c.querySelectorAll('[data-v]')].find((q) => inEl(q, x, y, 2))); else grab = { nha: true, bang: true, dx: this.noi.x - x, dy: this.noi.y - y }; return true; }
    const k = this.at(x, y); if (!k) return false; grab = { nha: true, k, sx: x, dx: this.x(k) - x, moved: false }; return true;
  },
  drag(x, y) { const g = grab; if (g.bang) { this.noi = { x: x + g.dx, y: y + g.dy }; this.datBang(); return; } if (!this.o[g.k]) return; if (!g.moved && Math.abs(x - g.sx) > 5) g.moved = true; if (g.moved) this.datX(g.k, x + g.dx); },
  up(g) { if (g.bang || !this.o[g.k]) return; const k = g.k; if (g.moved) { this.d.do[k].x = this.x(k) / innerWidth; this.luu(); return; } gunSound('tick');
    if (k === 'den') { const q = this.d.do.den; q.den = !this.o.den.sang; this.den(); this.luu(); return; } if (k === 'bep') { if (this.bepNau) { this.bepNau.k += 0.05; emit('star', 3, this.x(k), FLOOR() - 100 * this.S, 24 * this.S); } else this.mo('bep'); return; }
    const l = pets.filter((p) => !p.art.isImage && !p.perch && choi.duoc(p) && !this.dung.some((v) => v.p === p)).sort((a, b) => Math.abs(a.x - this.x(k)) - Math.abs(b.x - this.x(k))); if (l.length) this.moi(l[0], k, true); },

  /* ---- Bảng mua đồ và bảng bếp ---- */
  async bat() { if (this.bang && this.bang.loai !== 'bep') { this.dong(); return; } if (this.d.an) { this.d.an = false; this.luu(); } this.mo('do'); },
  async mo(loai) { const sao = await chibi.vuonSao(); if (vangMat || !this.d) return; if (playing() || focus.on) stopGames(); this.dong(); const e = document.createElement('div'); e.className = 'tui nha ' + loai; document.body.append(e); this.bang = { el: e, loai, sao }; this.veBang(); const w = e.offsetWidth, h = e.offsetHeight, p = pets[0], cx = loai === 'bep' ? this.x('bep') : p ? p.x : innerWidth / 2; if (!this.noi || loai === 'bep') this.noi = { x: cx - w / 2, y: FLOOR() - cfg.chieuCao * (loai === 'bep' ? 0.62 : 1.2) - h }; this.datBang(); },
  datBang() { const e = this.bang.el, w = e.offsetWidth, h = e.offsetHeight; this.noi.x = clampTo(this.noi.x, 6, Math.max(6, innerWidth - w - 6)); this.noi.y = clampTo(this.noi.y, 6, Math.max(6, FLOOR() - h - 6)); e.style.transform = `translate(${this.noi.x}px, ${this.noi.y}px)`; },
  dong() { if (this.bang) this.bang.el.remove(); this.bang = null; },
  veBang() {
    const b = this.bang, d = this.d, the = `<b class="tab ${b.loai === 'do' ? 'on' : ''}" data-t="do">Đồ đặt</b><b class="tab ${b.loai === 'thu' ? 'on' : ''}" data-t="thu">Thú cưng</b>`, dau = (t, r) => `<header>${t ? `<b>${t}</b>` : the}<em>${r}</em><span class="x">✕</span></header>`;
    if (b.loai === 'do') b.el.innerHTML = dau('', `${b.sao} ★`) + `<div class="ds">${Object.entries(DOD).map(([k, q]) => { const co = d.do[k]; return `<div data-k="${k}" class="${!co && b.sao < q.gia ? 'het' : ''}${co && !co.an ? ' bay' : ''}">${DODAT.hinh(k)}<i>${q.ten}</i><u>${co ? (co.an ? 'Bày ra' : 'Cất đi') : `${q.gia} ★`}</u></div>`; }).join('')}</div><p>Kéo món đồ để dời chỗ. Bấm vào đồ thì NPC tới dùng, bấm vào đèn để bật tắt, bấm vào bếp để nấu.</p>`;
    else if (b.loai === 'thu') b.el.innerHTML = dau('', `${b.sao} ★`) + `<div class="ds thu3">${Object.entries(THU).map(([k, q]) => { const co = d.thu[k]; return `<div data-k="${k}" class="${!co && b.sao < q.gia ? 'het' : ''}${co && !co.an ? ' bay' : ''}">${VETHU.hinh(k)}<i>${q.ten}</i><u>${co ? (co.an ? 'Thả ra' : 'Cho về') : `${q.gia} ★`}</u></div>`; }).join('')}</div><p>${b.nhac || 'Thả ra tối đa 3 con, mỗi con theo chân một NPC. Bấm hoặc rê chuột để vuốt ve, kéo đồ ăn trong Túi đồ để cho ăn.'}</p>`;
    else { const kho = Object.entries(d.kho).filter(([, n]) => n > 0); b.el.innerHTML = dau('Nấu món gì?', `Đã nấu ${Object.keys(d.nau).length}/${Object.keys(MON).length} món`) + `<div class="ds mon">${Object.entries(MON).map(([k, q]) => `<div data-k="${k}" class="${this.du(k) ? 'bay' : 'het'}"><svg viewBox="0 0 48 48" width="40" height="40"><g ${VK}>${q.ve}</g></svg><i>${q.ten}</i><s>${Object.entries(q.can).map(([c, n]) => `<span class="${(d.kho[c] || 0) >= n ? '' : 'thieu'}">${VUON.CAY[c].ten} ${d.kho[c] || 0}/${n}</span>`).join('')}</s></div>`).join('')}</div><p>${kho.length ? 'Món nấu xong nằm trong Túi đồ, kéo cho NPC ăn.' : 'Kho đang trống. Thu hoạch cây trong vườn: vẫn nhận sao như cũ và chừa lại một phần để nấu.'}</p>`; }
  },
  async bam(k) {
    const b = this.bang; if (b.loai === 'bep') { if (this.du(k)) this.nau(k); return; } if (b.loai === 'thu') { thucung.mua(k); return; } const co = this.d.do[k]; gunSound('tick');
    if (!co) { const r = await chibi.nhaMua(k); if (!r || !r.ok || this.d.do[k]) return; this.d.do[k] = { x: this.choTrong(k) / innerWidth }; b.sao = r.sao; gunSound('go'); } else { co.an = !co.an; if (!co.an) co.x = this.choTrong(k) / innerWidth; }
    if (this.d.do[k].an) for (const v of [...this.dung]) if (v.k === k) v.cancel(); const g = this.o.xichdu && [this.o.xichdu.goc, this.o.xichdu.vg, this.o.xichdu.day_]; this.dungHinh(); if (g && this.o.xichdu) [this.o.xichdu.goc, this.o.xichdu.vg, this.o.xichdu.day_] = g; if (!this.d.do[k].an) emit('star', 8, this.x(k), FLOOR() - 60 * this.S, 40); this.luu(); if (this.bang === b) this.veBang();
  }
};
