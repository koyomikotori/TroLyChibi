// Vườn cây ở đáy màn hình: mua ô, chọn hạt, cây lớn khi ứng dụng đang mở. NPC tưới, nhổ cỏ, tìm phân; bón cây nào là do bạn.
const { CAY, PHAN, O_GIA } = VUON;
const phutGiay = (s) => { s = Math.max(0, Math.ceil(s)); return s >= 3600 ? `${Math.floor(s / 3600)} giờ ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')} phút` : s >= 60 ? `${Math.ceil(s / 60)} phút` : `${s} giây`; };
const BINH = '<svg viewBox="0 0 64 48" width="100%" stroke="#33304a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M22 16 Q30 2 42 14" fill="none"/><path d="M18 16 H44 L46 40 H16Z" fill="#6bb7e6"/><path d="M46 30 L58 18" stroke-width="8"/><path d="M46 30 L58 18" stroke="#6bb7e6" stroke-width="3.500"/><path d="M54 13 L63 21" stroke-width="5"/><path d="M16 22 Q4 22 6 32 Q8 37 16 36" fill="none"/><path d="M22 22 v10" stroke="#d6efff" stroke-width="3"/></svg>';
const GIOT = '<svg viewBox="0 0 24 24" width="20" height="20" stroke="#33304a" stroke-width="2.2" stroke-linejoin="round"><path d="M12 2 Q4 11 4 15 a8 7.500 0 0 0 16 0 Q20 11 12 2Z" fill="#6bc0f2"/><path d="M8 15 q0 4 4 4.500" stroke="#fff" fill="none"/></svg>';
const COVE = '<g transform="translate(0 -9) scale(1.15)" stroke="#33304a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" fill="#c2b23e"><path d="M-27 3 Q-32 -8 -36 -13 Q-26 -12 -25 0 Q-26 -14 -22 -19 Q-18 -10 -21 3Z"/><path d="M23 4 Q18 -6 14 -9 Q23 -9 25 1 Q26 -10 32 -14 Q33 -4 28 4Z"/></g>';

const vuon = {
  d: null, el: null, o: [], hop: null, viec: null, next: 20, tim: 0, xem: 0, luu: 0, wall: 0, keo: null, dirty: false,
  get W() { return Math.round(clampTo(cfg.chieuCao * 0.4, 66, 104)); }, // bề ngang một ô
  get hien() { return !!this.d && this.d.hien && !world.full && !playing() && !vangMat; },
  nap(d) { this.d = d; this.wall = Date.now(); this.tim = T + rand(200, 380); this.dung(); },
  luuNgay() { this.dirty = false; this.luu = Date.now() + 20000; if (this.d) chibi.vuon(this.d); },
  loai(q) { return CAY[q.c]; },
  tong(q) { return CAY[q.c].phut * 60; },
  khat: (q) => q.n < 0.2,
  chin(q) { return q.g >= this.tong(q); },
  nhip(q) { return (q.p.nhanh || q.p.hiem ? 1.5 : 1) * (this.khat(q) || q.co ? 0.5 : 1); }, // thiếu nước hoặc có cỏ thì chậm một nửa
  gd(q) { const k = q.g / this.tong(q); return k >= 1 ? 2 : k > 0.3 ? 1 : 0; },
  co_(q) { return CAY[q.c].co * q.k * (q.p.to || q.p.hiem ? 1.35 : 1) * (1 + 0.02 * Math.min(5, q.tay || 0)) * (q.dac === 'to' ? 1.8 : 1); }, // kích thước khi chín
  ban(q) { return Math.max(1, Math.round(CAY[q.c].ban * (0.5 + 0.5 * this.co_(q) / CAY[q.c].co) * (q.p.gia || q.p.hiem ? 1.6 : 1) * (q.dac === 'vang' ? 5 : 1))); },
  so(v) { return v >= 100 ? Math.round(v) : Math.round(v * 10) / 10; },

  /* ---- Dựng hình ---- */
  dung() {
    if (this.el) this.el.remove(); this.dong(); this.o = []; const e = this.el = document.createElement('div'); e.className = 'vuon'; document.body.append(e); if (!this.d) return; const W = this.W; e.style.setProperty('--w', W + 'px');
    if (this.d.gon) { e.classList.add('gon'); e.innerHTML = `<div class="chau"><svg viewBox="-34 -64 68 84" width="${W * 0.72}" stroke="#33304a" stroke-width="3.500" stroke-linejoin="round">${VUON.ve('huongduong', 1).replace('<g ', '<g transform="translate(0 -4) scale(.95)" ')}<path d="M-22 -4 H22 L17 18 H-17Z" fill="#d9825a"/><path d="M-25 -8 H25 V0 H-25Z" fill="#e89a70"/></svg><b></b></div>`; this.dat(); return; }
    const n = this.d.o.length, mua = n < O_GIA.length; e.innerHTML = `<div class="bien" title="Kéo để dời vườn, bấm để thu gọn"><svg viewBox="0 0 44 60" width="${W * 0.46}" stroke="#33304a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M22 28 V58" stroke-width="9"/><path d="M22 28 V58" stroke="#a8733a" stroke-width="4"/><path d="M3 8 H41 V31 H3Z" fill="#d9a35c"/><path d="M8 14 H20 M8 25 H16" stroke="#a8733a" stroke-width="2"/><path d="M29 26 V18 M29 21 q-6 0 -7 -6 q6 0 7 6 q0 -6 7 -7 q0 7 -7 7" fill="#7ccb63" stroke-width="2.200"/></svg></div>` + this.d.o.map((_, i) => `<div class="o" data-i="${i}"><div class="cay"><svg viewBox="-50 -130 100 150" width="${W * 1.12}"><g class="than"></g><g class="cove"></g></svg></div><div class="dat"><svg viewBox="0 0 100 34" width="${W}" preserveAspectRatio="none" stroke="#33304a" stroke-width="3.500" stroke-linejoin="round"><path class="m" d="M4 32 V18 Q14 5 28 9 Q40 2 52 8 Q66 2 78 9 Q90 6 96 18 V32Z"/><path d="M22 18 h7 M46 20 h9 M70 17 h7 M34 26 h5 M60 27 h6" stroke-width="2.500" stroke-linecap="round" opacity=".45"/></svg></div><i class="dau"></i><i class="phan"></i></div>`).join('') + (mua ? `<div class="them"><span>+</span><b>${O_GIA[n]} ★</b></div>` : '');
    this.o = [...e.querySelectorAll('.o')].map((k) => ({ el: k, than: k.querySelector('.than'), cove: k.querySelector('.cove'), cay: k.querySelector('.cay'), m: k.querySelector('.m'), dau: k.querySelector('.dau'), phan: k.querySelector('.phan'), key: '' })); this.dat(); this.ve(true);
  },
  dat() { const w = this.el.offsetWidth, x = clampTo((this.d.x === undefined ? 0.06 : this.d.x) * innerWidth, 4, Math.max(4, innerWidth - w - 4)); this.x0 = x; this.el.style.transform = `translate(${x}px, 0)`; },
  tam(i) { return this.x0 + this.W * (0.46 + 0.04 + i + 0.5) + 2; }, // giữa ô thứ i trên màn hình
  ve(all) {
    if (this.d.gon) { const n = this.d.o.filter((q) => q && this.chin(q)).length, b = this.el.querySelector('b'); if (b) { b.textContent = n || ''; b.style.display = n ? '' : 'none'; } return; }
    this.d.o.forEach((q, i) => { const h = this.o[i]; if (!h) return; const gd = q ? this.gd(q) : -1, khat = q && gd < 2 && this.khat(q), key = q ? [q.c, gd, q.co, khat, q.dac && gd > 1, Object.keys(q.p)].join() : 'x';
      if (q) { const k = q.g / this.tong(q), u = gd === 0 ? 0.55 + k / 0.3 * 0.45 : gd === 1 ? 0.62 + (k - 0.3) / 0.7 * 0.5 : 0.92 + (q.p.to || q.p.hiem ? 0.1 : 0) + (q.k - 1) * 0.25 + (q.dac === 'to' ? 0.42 : 0); h.cay.style.transform = `translateX(-50%) scale(${u.toFixed(3)})`; }
      if (key === h.key && !all) return; if (h.key && q && h.gd !== undefined && gd > h.gd && gd > 0) { emit('star', gd > 1 ? 9 : 5, this.tam(i), FLOOR() - this.W * 0.6, this.W * 0.4); }
      h.key = key; h.gd = gd; h.than.innerHTML = q ? VUON.ve(q.c, gd) : ''; h.cove.innerHTML = q && q.co ? COVE : ''; h.el.classList.toggle('trong', !q); h.el.classList.toggle('chin', gd > 1); h.el.classList.toggle('vang', gd > 1 && q.dac === 'vang'); h.m.setAttribute('fill', !q ? '#a8785a' : khat ? '#b98a64' : '#7d543f'); h.dau.innerHTML = khat ? GIOT : ''; h.phan.innerHTML = q ? Object.keys(q.p).map((k) => `<u style="background:${PHAN[k].c}"></u>`).join('') : '';
    });
  },

  /* ---- Lớn lên: tính theo đồng hồ thật, chỉ khi ứng dụng đang chạy ---- */
  lon() {
    const now = Date.now(), dt = clampTo((now - this.wall) / 1000, 0, 5); this.wall = now; if (!this.d || dt <= 0) return; let moi = false;
    this.d.o.forEach((q, i) => { if (!q || this.chin(q)) return; q.g += dt * this.nhip(q); if (sky.on === 'mua' && !this.d.gon && Math.abs(this.tam(i) - sky.x) < sky.W * 0.5) q.n = 1; else q.n = Math.max(0, q.n - dt / VUON.KHAT); if (!q.co) { q.cd = (q.cd === undefined ? rand(500, 1500) : q.cd) - dt; if (q.cd <= 0) { q.co = 1; q.coT = now; q.cd = rand(900, 2200); } } if (this.khat(q) && !q.khT) q.khT = now; if (!this.khat(q)) q.khT = 0; if (this.chin(q)) { q.co = 0; const r = Math.random(); q.dac = r < 0.025 ? 'vang' : r < 0.06 ? 'to' : ''; moi = true; } });
    this.dirty = true; if (moi) { this.luuNgay(); this.baoChin = T + 2; }
  },
  step(dt) {
    if (T > this.xem || vangMat) { this.xem = T + 0.5; this.lon(); if (this.d && this.el && this.hien) this.ve(); if (this.dirty && Date.now() > this.luu) this.luuNgay(); } if (!this.d || vangMat) return;
    const on = this.hien; if (on !== this.on) { this.on = on; this.el.style.display = on ? '' : 'none'; if (on) { this.dat(); this.ve(true); } else this.dong(); } if (this.wCu !== this.W + '|' + innerWidth) { this.wCu = this.W + '|' + innerWidth; this.dung(); this.on = undefined; return; }
    if (!on) { if (this.viec) this.viec.cancel(); return; } if (this.hop) this.veHop(); if (this.viec) this.viec.step();
    if (this.baoChin && T > this.baoChin) { this.baoChin = 0; const p = pets.find((k) => this.ranh(k)); if (p) p.say('vuonchin', {}, false); } if (T > this.next && !this.viec) { this.next = T + 5; this.nghiViec(); }
  },

  /* ---- NPC chăm vườn ---- */
  ranh: (p) => !p.stay && [...CALM, 'watch', 'nhac'].includes(p.state) && !p.goal && !p.script && p.greeted && !p.perch && !p.trip,
  nghiViec() {
    if (cfg.dungYen || focus.on || fest.on || ban.now || duo.now || guide.on || this.d.gon) return; const l = pets.filter((p) => this.ranh(p)); if (!l.length) return; const now = Date.now(), gan = (x) => l.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0], o = this.d.o;
    let i = o.findIndex((q) => q && !this.chin(q) && this.khat(q) && now - (q.khT || now) > 15000); if (i >= 0) { const them = o.map((q, k) => k).filter((k) => o[k] && !this.chin(o[k]) && o[k].n < 0.55); this.lam(gan(this.tam(i)), 'tuoi', them.length ? them : [i]); return; }
    i = o.findIndex((q) => q && q.co && now - (q.coT || 0) > 25000); if (i >= 0) { this.lam(gan(this.tam(i)), 'co', [i]); return; }
    const co = Object.keys(PHAN).filter((k) => this.d.phan[k] > 0), tong = co.reduce((a, k) => a + this.d.phan[k], 0); if (tong >= VUON.TOI) { const kg = co.sort((a, b) => this.d.phan[b] - this.d.phan[a]); for (const k of kg) { i = o.findIndex((q) => q && !this.chin(q) && this.nhan(q, k)); if (i >= 0) { this.lam(gan(this.tam(i)), 'bon', [i], k); return; } } }
    if (T > this.tim && tong < 24 && o.some((q) => q && !this.chin(q))) { this.tim = T + rand(330, 640); this.lam(pick(l), 'tim', []); }
  },
  nhan: (q, k) => !q.p.hiem && !q.p[k] && !(k === 'hiem' && Object.keys(q.p).length > 1), // mỗi loại bón một lần; đã có phân thần kỳ thì thôi
  lam(p, kieu, l, k) {
    p.interrupt(); const vat = []; const v = this.viec = { p, at: 0, gen: null, cancel: () => { if (this.viec !== v) return; this.viec = null; for (const e of vat) e.remove(); if (p.script === v) p.script = null; p.goal = null; p.vui = false; if (['bo', 'dua', 'walk', 'idle', 'happy'].includes(p.state)) p.set('idle', rand(1, 2)); }, step: () => { if (!pets.includes(p) || p.script !== v || !['bo', 'dua', 'walk', 'idle', 'happy'].includes(p.state)) { v.cancel(); return; } if (T < v.at) return; const n = v.gen.next(); if (n.done) { v.cancel(); this.next = T + 8; } else v.at = T + n.value; } };
    p.set('idle'); p.script = v; v.gen = this['v_' + kieu](p, l, vat, k); return v;
  },
  *toi(p, i) { const x = this.tam(i), s = p.x < x ? -1 : 1, H = p.H, [lo, hi] = p.range(); let g = x + s * H * 0.42; if (g < lo || g > hi) g = x - s * H * 0.42; if (Math.abs(g - p.x) > 6) { p.walkTo(g, Math.abs(g - p.x) > H * 4); while (p.state === 'walk') yield 0.05; } p.dir = x > p.x ? 1 : -1; },
  cam(p, vat, html, z) { const e = document.createElement('div'); e.className = 'food'; e.style.width = z + 'px'; e.innerHTML = html; document.body.append(e); vat.push(e); const go = (q = 0) => { e.style.transform = `translate(${p.x + p.dir * p.H * 0.33}px, ${p.y - p.H * 0.36}px) translate(-50%, -50%) scaleX(${p.dir}) rotate(${q}deg)`; }; go(); return go; },
  *v_tuoi(p, l, vat) { l.sort((a, b) => (this.tam(a) - this.tam(b)) * (p.x < this.tam(l[0]) ? 1 : -1)); let noi = false; for (const i of l) { if (!this.d.o[i]) continue; yield* this.toi(p, i); const q = this.d.o[i]; if (!q) continue; p.set('dua'); p.handA = 74; const go = this.cam(p, vat, BINH, p.H * 0.3); if (!noi) { noi = true; p.say('vuontuoi', {}, false); } for (let k = 0; k < 16; k++) { go(Math.min(24, k * 6)); if (k > 3) emit('giot', 2, p.x + p.dir * p.H * 0.46, p.y - p.H * 0.32, 5); yield 0.1; } if (this.d.o[i] === q) q.n = 1; vat.pop().remove(); this.ve(); } p.set('happy'); yield 1; },
  *v_co(p, [i], vat) { yield* this.toi(p, i); const q = this.d.o[i]; if (!q || !q.co) return; p.say('vuonco', {}, false); p.boAct = 'nantuyet'; p.boPose = ''; p.boDone = 99; p.set('bo'); for (let k = 0; k < 4; k++) { yield 0.45; emit('dust', 3, this.tam(i), p.y - 6, 14); } if (this.d.o[i] === q) { q.co = 0; q.cd = rand(900, 2200); emit('leaf', 6, this.tam(i), p.y - 14, 18); this.ve(); } p.set('happy'); yield 1; },
  *v_bon(p, [i], vat, k) { yield* this.toi(p, i); const q = this.d.o[i]; if (!q || !this.d.phan[k] || !this.nhan(q, k)) return; p.say('vuonbon', { cay: CAY[q.c].ten.toLowerCase() }, false); p.set('dua'); p.handA = 70; const go = this.cam(p, vat, VUON.tui(k, p.H * 0.24), p.H * 0.24); for (let n = 0; n < 9; n++) { go(n * 9); if (n > 3) emit('moon', 2, p.x + p.dir * p.H * 0.42, p.y - p.H * 0.28, 8); yield 0.12; } if (this.d.o[i] === q) this.bon(i, k); vat.pop().remove(); p.set('happy'); yield 1.1; },
  *v_tim(p, l, vat) { // đi ra chỗ khác bới tìm phân bón
    const [lo, hi] = p.range(), giua = this.x0 + this.el.offsetWidth / 2, x = giua < innerWidth / 2 ? rand(Math.max(lo, giua + this.el.offsetWidth / 2 + 80), hi) : rand(lo, Math.min(hi, giua - this.el.offsetWidth / 2 - 80)); p.walkTo(clampTo(x, lo, hi), false); while (p.state === 'walk') yield 0.05; p.say('vuontim', {}, false); p.boAct = 'nantuyet'; p.boPose = ''; p.boDone = 99; p.set('bo'); for (let n = 0; n < 6; n++) { yield 0.5; emit('dust', 3, p.x + p.dir * p.H * 0.25, p.y - 5, 16); }
    let r = Math.random() * 100, k = 'nhanh'; for (const j in PHAN) { r -= PHAN[j].tl; if (r <= 0) { k = j; break; } } if (this.d.phan[k] >= VUON.TUI) k = Object.keys(PHAN).find((j) => j !== 'hiem' && this.d.phan[j] < VUON.TUI) || k; this.d.phan[k] = Math.min(VUON.TUI, this.d.phan[k] + 1); this.luuNgay(); p.set('dua'); p.handA = 110; p.vui = true; this.cam(p, vat, VUON.tui(k, p.H * 0.24), p.H * 0.24)(); p.say('vuonphan', { phan: PHAN[k].ten.toLowerCase() }, false); emit('text', 1, p.x, p.y - p.ph - 30, 4, `+1 ${PHAN[k].ten}`); emit(k === 'hiem' ? 'star' : 'leaf', k === 'hiem' ? 12 : 5, p.x + p.dir * p.H * 0.3, p.y - p.H * 0.45, 20); yield 1.8; },
  bon(i, k) { const q = this.d.o[i]; if (!q || !this.d.phan[k] || !this.nhan(q, k)) return false; this.d.phan[k]--; q.p[k] = 1; emit('star', 6, this.tam(i), FLOOR() - this.W * 0.5, this.W * 0.4); gunSound('go'); this.luuNgay(); this.ve(); return true; },

  /* ---- Bấm chuột ---- */
  at(x, y) { // trúng gì: hộp chọn, biển gỗ, ô đất, thân cây, nút mua
    if (!this.hien || !this.el || !this.on) return null; if (this.hop && inEl(this.hop.el, x, y)) return { hop: true }; if (this.d.gon) return inEl(this.el.firstChild, x, y) ? { bien: true } : null; for (const e of [this.el.querySelector('.bien'), this.el.querySelector('.them')]) if (e && inEl(e, x, y)) return e.className === 'bien' ? { bien: true } : { them: true };
    for (const [i, h] of this.o.entries()) if (inEl(h.el.querySelector('.dat'), x, y)) return { i }; for (const [i, h] of this.o.entries()) if (this.d.o[i]) { const b = this.than_(i); if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return { i, than: true }; } return null;
  },
  than_(i) { const q = this.d.o[i], gd = this.gd(q), W = this.W, cao = W * [0.4, 0.7, 1.2][gd] * (q.dac === 'to' && gd > 1 ? 1.4 : 1), x = this.tam(i); return [x - W * [0.2, 0.3, 0.4][gd], FLOOR() - W * 0.3 - cao, x + W * [0.2, 0.3, 0.4][gd], FLOOR() - W * 0.25]; },
  boxes(sau) { // sau: phần thân cây, xếp sau NPC để không giành cú bấm vào NPC
    if (!this.hien || !this.el || !this.on) return []; if (sau) return this.d.gon ? [] : this.d.o.map((q, i) => q && this.than_(i)).filter(Boolean); const l = this.hop ? [elBox(this.hop.el)] : []; if (this.d.gon) return [...l, elBox(this.el.firstChild)]; for (const e of this.el.querySelectorAll('.bien, .them, .dat')) l.push(elBox(e)); return l;
  },
  down(x, y, sau) {
    const k = this.at(x, y); if (!k || (!!k.than !== !!sau)) { if (!sau && this.hop && !(k && k.i === this.hop.i)) this.dong(); return false; } if (k.hop) { this.bamHop(x, y); return true; } if (k.bien) { this.dong(); grab = { vuon: true, sx: x, dx: this.x0 - x, moved: false }; return true; }
    if (k.them) { this.mo(-1); return true; } const i = k.i, q = this.d.o[i]; if (this.hop && this.hop.i === i) { this.dong(); return true; } this.dong(); if (!q) { this.mo(i); return true; } if (this.chin(q)) { this.hai(i); return true; }
    if (q.co) { q.co = 0; q.cd = rand(900, 2200); q.tay = (q.tay || 0) + 1; emit('leaf', 7, this.tam(i), FLOOR() - 12, 20); gunSound('tick'); this.ve(); this.luuNgay(); return true; } if (this.khat(q)) { this.tuoiTay(i); return true; } this.mo(i); return true;
  },
  tuoiTay(i) { const q = this.d.o[i]; if (q.n < 0.6) q.tay = (q.tay || 0) + 1; q.n = 1; const x = this.tam(i), y = FLOOR() - this.W * 1.5, z = this.W * 0.62; flyEl(BINH, `left:0;top:0;width:${z}px`, [0, 14, 26, 26, 0].map((r, n) => ({ transform: `translate(${x - z * 1.05}px, ${y}px) rotate(${r}deg)`, opacity: n === 4 ? 0 : 1 })), 1300); for (let n = 0; n < 7; n++) setTimeout(() => emit('giot', 3, x, y + z * 0.45, 8), 260 + n * 90); gunSound('splash'); this.ve(); this.luuNgay(); },
  drag(x) { if (!grab.moved && Math.abs(x - grab.sx) > 5) grab.moved = true; if (grab.moved) { this.x0 = clampTo(x + grab.dx, 4, Math.max(4, innerWidth - this.el.offsetWidth - 4)); this.el.style.transform = `translate(${this.x0}px, 0)`; } },
  up(g) { if (g.moved) { this.d.x = this.x0 / innerWidth; if (this.viec) this.viec.cancel(); } else { this.d.gon = !this.d.gon; if (this.viec) this.viec.cancel(); this.dung(); } this.luuNgay(); },
  async bat() { if (!this.d) { const r = await chibi.vuonMua('moi'); if (!r || !r.d) return; this.nap(r.d); this.on = undefined; const p = pets.find((k) => this.ranh(k)); if (p) p.say('vuonmoi'); return; } this.d.hien = !this.d.hien; this.d.gon = false; if (this.viec) this.viec.cancel(); this.dung(); this.on = undefined; this.luuNgay(); },
  hai(i) {
    const q = this.d.o[i], c = this.loai(q), cm = this.so(this.co_(q)), n = this.ban(q), s = this.d.so[q.c] || [0, 0, 0], moi = cm > s[1]; this.d.so[q.c] = [s[0] + 1, Math.max(s[1], cm), s[2] + (q.dac === 'vang' ? 1 : 0)]; this.d.o[i] = null; const x = this.tam(i), y = FLOOR() - this.W * 0.9;
    flyEl(`<svg viewBox="-50 -130 100 150" width="${this.W * 1.12}">${VUON.ve(q.c, 2)}</svg>`, 'left:0;top:0', [{ transform: `translate(${x - this.W * 0.56}px, ${y - this.W * 0.6}px) scale(1)`, opacity: 1 }, { transform: `translate(${x - this.W * 0.56}px, ${y - this.W * 1.5}px) scale(1.15) rotate(6deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(${x - this.W * 0.56}px, ${y - this.W * 1.9}px) scale(.4) rotate(20deg)`, opacity: 0 }], 1100);
    wallet(n); chibi.task('hai', 1); gunSound('go'); emit('star', q.dac ? 18 : 8, x, y, this.W * 0.5); emit('text', 1, x, y - 34, 4, `${c.ten} ${c.don} ${cm} cm${q.dac === 'vang' ? ', cây vàng!' : q.dac === 'to' ? ', khổng lồ!' : ''}`); emit('text', 1, x, y - 6, 4, `+${n} ★${moi && s[0] ? '  Kỷ lục mới!' : ''}`);
    const p = pets.find((k) => !BUSY.includes(k.state) && !k.script); if (p) p.say(q.dac === 'vang' ? 'vuonvang' : q.dac === 'to' ? 'vuonto' : 'vuonhai', { cay: c.ten.toLowerCase(), cm }, !!q.dac); this.luuNgay(); this.ve();
  },

  /* ---- Hộp nhỏ: chọn hạt, xem cây, mua ô ---- */
  dong() { if (this.hop) this.hop.el.remove(); this.hop = null; },
  async mo(i) {
    const sao = await chibi.vuonSao(); if (!this.hien) return; this.dong(); const e = document.createElement('div'), q = i >= 0 ? this.d.o[i] : null; e.className = 'hopvuon'; document.body.append(e); this.hop = { el: e, i, q, sao };
    if (i < 0) { const g = O_GIA[this.d.o.length]; e.innerHTML = `<h4>Mua thêm một ô đất?</h4><p>Bạn có ${sao} ★</p><div class="nut"><span data-b="mua" class="${sao < g ? 'mo' : 'do'}">Mua, ${g} ★</span><span data-b="dong">Thôi</span></div>`; }
    else if (!q) e.innerHTML = `<h4>Trồng cây gì? <small>Bạn có ${sao} ★</small></h4><div class="hat">${Object.entries(CAY).map(([k, c]) => `<div data-b="hat" data-c="${k}" class="${sao < c.gia ? 'mo' : ''}"><svg viewBox="-50 -122 100 136">${VUON.ve(k, 2)}</svg><b>${c.ten}</b><i>${c.gia} ★ · ${c.phut < 60 ? c.phut + ' phút' : (c.phut / 60).toString().replace('.', ',') + ' giờ'}</i></div>`).join('')}</div>`;
    else e.innerHTML = `<h4>${CAY[q.c].ten} <small class="gd"></small></h4><p class="con"></p><div class="thanh"><i></i></div><p>Bón phân</p><div class="tuip">${Object.entries(PHAN).map(([k, f]) => `<div data-b="bon" data-c="${k}">${VUON.tui(k, 34)}<b></b><i>${f.y}</i></div>`).join('')}</div><div class="nut"><span data-b="tuoi">Tưới nước</span><span data-b="nho">Nhổ bỏ</span></div>`;
    this.veHop();
  },
  veHop() {
    const h = this.hop, e = h.el; if (h.i >= 0 && this.d.o[h.i] !== h.q) { this.dong(); return; } const q = h.q; if (q) { if (this.chin(q)) { this.dong(); return; } const con = (this.tong(q) - q.g) / this.nhip(q), s = `${phutGiay(con)}|${this.nhip(q)}|${Object.values(this.d.phan)}|${Object.keys(q.p)}`; if (s !== h.s) { h.s = s; e.querySelector('.gd').textContent = ['Mầm non', 'Cây non'][this.gd(q)] || ''; e.querySelector('.con').textContent = `Còn ${phutGiay(con)}${this.khat(q) ? ', đang khát nên lớn chậm' : q.co ? ', có cỏ nên lớn chậm' : ''}`; e.querySelector('.thanh i').style.width = q.g / this.tong(q) * 100 + '%'; for (const b of e.querySelectorAll('[data-b=bon]')) { const k = b.dataset.c; b.querySelector('b').textContent = q.p[k] ? 'Đã bón' : `× ${this.d.phan[k]}`; b.className = this.d.phan[k] && this.nhan(q, k) ? '' : 'mo'; } } }
    const w = e.offsetWidth, hh = e.offsetHeight, x = h.i < 0 ? this.x0 + this.el.offsetWidth - this.W / 2 : this.tam(h.i); e.style.transform = `translate(${clampTo(x - w / 2, 6, innerWidth - w - 6)}px, ${Math.max(6, FLOOR() - this.W * (q ? 0.42 + [0.45, 0.8, 1.3][this.gd(q)] : 0.42) - hh)}px)`;
  },
  async bamHop(x, y) {
    const h = this.hop, b = [...h.el.querySelectorAll('[data-b]')].find((k) => inEl(k, x, y)); if (!b || b.classList.contains('mo')) return; const k = b.dataset.b;
    if (k === 'dong') this.dong(); else if (k === 'mua') { this.dong(); const r = await chibi.vuonMua('o'); if (r && r.ok) { this.d.o.push(null); this.dung(); this.on = undefined; gunSound('go'); this.luuNgay(); } }
    else if (k === 'hat') { const i = h.i, c = b.dataset.c; this.dong(); const r = await chibi.vuonMua('hat', c); if (r && r.ok && !this.d.o[i]) { this.d.o[i] = { c, g: 0, n: 1, co: 0, p: {}, k: Math.round((0.75 + (Math.random() + Math.random()) * 0.25) * 1000) / 1000, tay: 0, dac: '' }; emit('dust', 6, this.tam(i), FLOOR() - 10, 18); gunSound('load'); const p = pets.find((q) => this.ranh(q)); if (p) p.say('vuontrong', { cay: CAY[c].ten.toLowerCase() }, false); this.luuNgay(); this.ve(); } }
    else if (k === 'bon') this.bon(h.i, b.dataset.c); else if (k === 'tuoi') this.tuoiTay(h.i); else if (k === 'nho') { if (!b.classList.contains('chac')) { b.classList.add('chac'); b.textContent = 'Nhổ thật chứ?'; return; } this.d.o[h.i] = null; emit('dust', 8, this.tam(h.i), FLOOR() - 10, 22); this.dong(); this.luuNgay(); this.ve(); }
  }
};
