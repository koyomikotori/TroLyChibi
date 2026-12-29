// Túi đồ chơi: kéo đồ thả tận tay NPC, ném bóng qua lại, chải tóc, lau mặt; NPC cũng biết hỏi rủ bạn chơi
const VK = 'stroke="#33304a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const DOCHOI = {
  hoa: ['Bông hoa', `<path d="M24 24 Q22 36 25 46" fill="none" stroke-width="5.500"/><path d="M24 24 Q22 36 25 46" fill="none" stroke="#5fae4c" stroke-width="2.400"/><path d="M24 38 Q13 38 11 30 Q22 29 24 38Z" fill="#7ccb63" stroke-width="2.200"/><g fill="#ff9fb8">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="24" cy="8.500" rx="5.500" ry="7.500" transform="rotate(${a} 24 17)" stroke-width="2.400"/>`).join('')}</g><circle cx="24" cy="17" r="5.200" fill="#ffd34d" stroke-width="2.400"/>`],
  bong: ['Quả bóng', '<circle cx="24" cy="24" r="19" fill="#fff"/><path d="M24 5 A19 19 0 0 1 41 16 Q30 20 24 24 Q22 14 24 5Z" fill="#ff7a6b" stroke-width="2.200"/><path d="M42.500 28 A19 19 0 0 1 28 42.500 Q24 33 24 24 Q33 23 42.500 28Z" fill="#5fb2e6" stroke-width="2.200"/><path d="M15 41 A19 19 0 0 1 5.500 20 Q15 20 24 24 Q21 34 15 41Z" fill="#ffd34d" stroke-width="2.200"/><path d="M12 15 Q15 11 19 10" fill="none" stroke="#fff" stroke-width="3"/>'],
  luoc: ['Lược', '<path d="M6 13 Q24 4 42 13 L41 24 H7Z" fill="#f0a05a"/><path d="M9 24 V38 M15 24 V40 M21 24 V41 M27 24 V41 M33 24 V40 M39 24 V38" stroke-width="6"/><path d="M9 24 V38 M15 24 V40 M21 24 V41 M27 24 V41 M33 24 V40 M39 24 V38" stroke="#f0a05a" stroke-width="2.200"/><path d="M12 15 Q24 10 36 15" fill="none" stroke="#ffe0ad" stroke-width="2.600"/>'],
  khan: ['Khăn ướt', '<path d="M8 12 Q24 6 40 11 L43 36 Q34 43 25 38 Q15 34 6 39Z" fill="#bfe6fa"/><path d="M9 18 Q24 12 41 17 M7 33 Q18 28 27 33 Q35 37 42 31" fill="none" stroke="#5fb2e6" stroke-width="2.600"/><path d="M18 21 q5 -3 9 0" fill="none" stroke="#fff" stroke-width="3"/>']
};
const ruKieu = {
  bong: { nut: 'Ném bóng', lam: (p) => { choi.mo(); choi.lay('bong', p.x + p.dir * p.H * 0.7, p.y - p.H * 1.6); } },
  duoi: { nut: 'Chơi luôn', lam: () => onAct('tag') }, hung: { nut: 'Chơi luôn', lam: () => onAct('stars') }, the: { nut: 'Lật thẻ', lam: () => onAct('cards', 'tb') }, cau: { nut: 'Đi câu', lam: () => onAct('cau') }, an: { nut: 'Cho ăn', lam: () => onAct('food') },
  chai: { nut: 'Để mình giúp', lam: () => choi.mo() }
};
const doVe = (k, z) => `<svg viewBox="0 0 48 48" width="${z}" height="${z}" style="display:block"><g ${VK}>${(DOCHOI[k] || FOODS[k])[1]}</g></svg>`;

const THE = [['tui', 'Túi đồ'], ['do', 'Đồ đặt'], ['thu', 'Thú cưng']], theDau = (on, r) => `<header>${THE.map(([k, t]) => `<b class="tab ${k === on ? 'on' : ''}" data-t="${k}">${t}</b>`).join('')}<em>${r}</em><span class="x">✕</span></header>`; // một bảng, ba thẻ

const choi = {
  el: null, o: [], cam: null, bong: null, ky: 0, rot: null, ru: null, ruAt: 900, ruHoan: 1, noi: null,
  get R() { return clampTo(cfg.chieuCao * 0.13, 20, 40); },
  bat() { if (nha.bang && nha.bang.loai !== 'bep') { nha.dong(); this.catBong(); } else if (this.el) this.dong(); else { nha.dong(); this.mo(); } },
  async sangThe(k) { // đổi thẻ: bảng giữ nguyên chỗ, canh theo mép dưới
    const e = this.el || (nha.bang && nha.bang.el); if (!e) return; const r = e.getBoundingClientRect(); gunSound('tick'); if (k === 'tui') { nha.dong(); this.noi = { x: r.left, y: r.bottom }; this.mo(); if (this.el) { this.noi.y = r.bottom - this.el.offsetHeight; this.dat(); } return; }
    if (nha.bang) nha.dong(); await nha.mo(k, { x: r.left, day: r.bottom }); if (this.el && nha.bang) { this.el.remove(); this.el = null; }
  },
  mo() {
    if (this.el || vangMat) return; if (playing() || focus.on) stopGames(); const e = this.el = document.createElement('div'); e.className = 'tui'; document.body.append(e); const l = [...GOOD].sort(() => Math.random() - 0.5).slice(0, 3); this.o = [...l, pick(['ot', 'khoqua', 'hanh']), 'hoa', 'bong', 'luoc', 'khan']; this.xep(); this.ve();
    const p = pets[0], w = e.offsetWidth, h = e.offsetHeight; if (!this.noi) this.noi = { x: p ? p.x - w / 2 : innerWidth / 2, y: FLOOR() - cfg.chieuCao * 1.5 - h }; this.dat();
  },
  dat() { const e = this.el, w = e.offsetWidth, h = e.offsetHeight; this.noi.x = clampTo(this.noi.x, 6, Math.max(6, innerWidth - w - 6)); this.noi.y = clampTo(this.noi.y, 6, Math.max(6, FLOOR() - h - 6)); e.style.transform = `translate(${this.noi.x}px, ${this.noi.y}px)`; },
  ve() { this.el.innerHTML = theDau('tui', this.ky ? `Bóng: ${this.ky}` : '') + `<div class="ds">${this.o.map((k, i) => `<div data-i="${i}" class="${k === 'bong' && this.bong ? 'het' : ''}">${doVe(k, 40)}<i>${DOCHOI[k] ? DOCHOI[k][0] : FOODS[k][0]}</i>${k.startsWith('m_') ? `<b class="so">${nha.d.mon[k.slice(2)]}</b>` : ''}</div>`).join('')}</div><p>Kéo đồ thả vào tay các bạn. Lược, khăn thì chà qua lại trên đầu.</p>`; },
  xep() { const l = nha.d ? Object.keys(nha.d.mon).filter((k) => nha.d.mon[k] > 0 && MON[k]) : []; this.o = [...this.o.filter((k) => !k.startsWith('m_')), ...l.slice(0, 8).map((k) => 'm_' + k)]; }, // món đã nấu xếp dưới cùng
  dong() { if (this.el) { this.el.remove(); this.el = null; } if (this.cam) this.buong(true); this.catBong(); if (grab && grab.choi) grab = null; },

  /* ---- Chuột ---- */
  boxes() { const l = []; if (this.ru) l.push(elBox(this.ru.el, 2)); if (this.cam) l.push([mouse.x - 30, mouse.y - 30, mouse.x + 30, mouse.y + 30]); const b = this.bong; if (b && !b.npc && !this.cam) { const r = this.R * 1.5; l.push([b.x - r, b.y - r, b.x + r, b.y + r]); } if (this.el) l.push(elBox(this.el)); return l; },
  at(x, y) { const b = this.bong; if (this.ru && inEl(this.ru.el, x, y, 2)) return 'ru'; if (b && !b.npc && Math.hypot(x - b.x, y - b.y) < this.R * 1.5) return 'bong'; return this.el && inEl(this.el, x, y) ? 'tui' : null; },
  down(x, y) {
    const k = this.at(x, y); if (!k) return false; if (k === 'ru') { const b = [...this.ru.el.querySelectorAll('[data-r]')].find((q) => inEl(q, x, y, 2)); if (b) this.dap(b.dataset.r === 'co'); return true; }
    if (k === 'bong') { this.chop(); return true; } if (inEl(this.el.querySelector('.x'), x, y, 4)) { this.dong(); return true; }
    const tb = [...this.el.querySelectorAll('[data-t]')].find((q) => inEl(q, x, y)); if (tb) { if (tb.dataset.t !== 'tui') this.sangThe(tb.dataset.t); return true; }
    const c = [...this.el.querySelectorAll('[data-i]')].find((q) => inEl(q, x, y)); if (!c) { grab = { choi: true, dx: this.noi.x - x, dy: this.noi.y - y }; return true; }
    const i = +c.dataset.i, id = this.o[i]; gunSound('tick'); if (id === 'bong') { if (this.bong) { this.catBong(); this.ve(); return true; } this.lay('bong', x, y); this.chop(); return true; }
    const e = document.createElement('div'), z = this.H0 * (DOCHOI[id] && id !== 'hoa' ? 0.4 : 0.3); e.className = 'food'; e.style.zIndex = 9; e.innerHTML = doVe(id, z); document.body.append(e); this.cam = { id, i, el: e, z, x, y }; grab = { choi: true, cam: true }; this.theo(); return true;
  },
  get H0() { return clampTo(cfg.chieuCao, 130, 320); },
  drag(x, y) { if (grab.dx !== undefined) { this.noi = { x: x + grab.dx, y: y + grab.dy }; this.dat(); } },
  up(g, vx, vy) { if (g.bong) this.nem(vx, vy); else if (g.cam && this.cam) this.buong(); },
  theo() { const c = this.cam; c.el.style.transform = `translate(${mouse.x}px, ${mouse.y}px) translate(-50%, -50%) rotate(${c.id === 'luoc' ? clampTo(mouse.vx / 60, -22, 22) : 0}deg)`; },

  /* ---- Mượn NPC: ai kéo hay ra lệnh khác thì trả lại ngay ---- */
  duoc: (p) => pets.includes(p) && p.greeted && !BUSY.includes(p.state) && !['stroll', 'present', 'reach', 'chew', 'yum', 'yuck', 'spicy', 'gather', 'read'].includes(p.state) && !p.trip && p.lie < 0.3 && !(ban.now && ban.now.p === p) && !(duo.now && p.script === duo.now),
  muon(p, het) { p.stay = null; p.interrupt(); p.lastTouch = T; const m = { p, cancel: () => { if (p.script === m) p.script = null; p.vui = false; p.goal = null; het(); } }; p.script = m; return m; },
  tra(p, m, st = 'idle', s = 2) { if (!m || p.script !== m) return; p.script = null; p.goal = null; p.vui = false; if (!BUSY.includes(p.state)) p.set(st, s); },
  huong(p, x, y) { if (Math.abs(x - p.x) > p.H * 0.08) p.dir = x > p.x ? 1 : -1; p.handA = clampTo(Math.atan2((x - p.x) * p.dir - p.H * 0.07, y - (p.y - p.H * 0.37)) * 180 / Math.PI, 20, 150); },

  /* ---- Đưa đồ tận tay ---- */
  stepCam(dt) {
    const c = this.cam; if (!c) return; if (!(grab && grab.cam)) { this.buong(true); return; } const d = Math.hypot(mouse.x - c.x, mouse.y - c.y); c.x = mouse.x; c.y = mouse.y; this.theo();
    if (c.id === 'luoc' || c.id === 'khan') { this.cha(c, d, dt); return; }
    if (c.p && (c.p.script !== c.m || !pets.includes(c.p))) c.p = c.m = null; const xa = (p) => Math.hypot(p.x - c.x, p.y - p.H * 0.5 - c.y) / p.H; if (c.p && xa(c.p) > 1.7) { this.tra(c.p, c.m); c.p = c.m = null; }
    const g = pets.filter((p) => p === c.p || this.duoc(p)).sort((a, b) => xa(a) - xa(b))[0]; if (g && g !== c.p && xa(g) < 1.25 && (!c.p || xa(c.p) > xa(g) + 0.25)) { if (c.p) this.tra(c.p, c.m); c.p = g; c.m = this.muon(g, () => { if (this.cam && this.cam.m === c.m) this.cam.p = this.cam.m = null; }); g.set('dua'); }
    if (c.p) { if (c.p.state !== 'dua') c.p.set('dua'); c.p.vui = xa(c.p) < 0.7; this.huong(c.p, c.x, c.y); }
  },
  buong(bo) { // thả tay ra
    const c = this.cam; this.cam = null; if (!c) return; const con = !bo && !DOCHOI[c.id] && thucung.at(c.x, c.y, 16); if (con && con.st !== 'an') { if (c.p && c.p.script === c.m) this.tra(c.p, c.m); if (c.id.startsWith('m_')) { const k = c.id.slice(2); if (!(nha.d.mon[k] > 0)) { c.el.remove(); return; } nha.d.mon[k]--; nha.luu(); this.xep(); if (this.el) { this.ve(); this.dat(); } } con.an(c.id, c.el); return; } const p = c.p, dung = p && p.script === c.m && pets.includes(p); if (dung && !bo && Math.hypot(p.x - c.x, p.y - p.H * 0.5 - c.y) < p.H * 0.75) { this.nhan(c, p); return; } if (dung) this.tra(p, c.m);
    if (this.el) { const r = this.el.querySelector(`[data-i="${c.i}"]`).getBoundingClientRect(), a = c.el.animate([{ transform: c.el.style.transform, opacity: 1 }, { transform: `translate(${(r.left + r.right) / 2}px, ${(r.top + r.bottom) / 2}px) translate(-50%, -50%) scale(.6)`, opacity: 0.3 }], 260); a.onfinish = () => c.el.remove(); } else c.el.remove();
  },
  nhan(c, p) {
    const H = p.H, e = c.el, m = c.m, het = () => e.remove(), ok = () => p.script === m && pets.includes(p), bay = (x, y, k, ms) => { const a = e.animate([{ transform: e.style.transform }, { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${k})` }], { duration: ms, easing: 'ease-in-out' }); e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${k})`; return a; }; m.cancel = () => { if (p.script === m) p.script = null; p.vui = false; het(); };
    const mon = c.id.startsWith('m_') ? c.id.slice(2) : ''; if (mon) { if (!(nha.d.mon[mon] > 0)) { het(); this.tra(p, m); return; } }
    if (this.el) { if (!DOCHOI[c.id] && !mon) { const con = [...GOOD, 'ot', 'khoqua', 'hanh'].filter((k) => !this.o.includes(k)); this.o[c.i] = pick(con); } this.ve(); }
    if (c.id === 'hoa') { bay(p.x + p.dir * H * 0.34, p.y - H * 0.42, 0.9, 200); p.handA = 88; p.vui = true; p.say('nhanhoa'); emit('heart', 6, p.x, p.y - H * 0.9, H * 0.3); this.thuong(p, 'hoa', 2); setTimeout(() => { if (!ok()) return; het(); this.tra(p, m, 'happy', 2); emit('petal', 6, p.x + p.dir * H * 0.3, p.y - H * 0.45, 14); }, 2600); return; }
    p.no = (p.no || []).filter((t) => T - t < 240); if (p.no.length >= 5) { p.say('noroi'); p.set('idle', 2); bay(p.x + p.dir * H * 0.55, p.y - H * 0.2, 0.7, 300); setTimeout(het, 320); this.tra(p, m); return; } p.no.push(T); if (mon) { nha.d.mon[mon]--; nha.luu(); this.xep(); if (this.el) { this.ve(); this.dat(); } }
    bay(p.x + p.dir * H * 0.33, p.y - H * 0.42, 0.95, 160); setTimeout(() => { if (!ok()) return; const q = p.mouth(); p.handA = 140; bay(q.x + p.dir * H * 0.03, q.y, 0.35, 340); setTimeout(() => { if (!ok()) return; het(); p.set('chew'); emit('crumb', 5, q.x, q.y, 8); setTimeout(() => { if (!ok()) return; p.script = null; if (mon) { p.set('yum', 2.6); p.say('monngon', { mon: FOODS[c.id][0] }); emit('heart', 9, p.x, p.y - p.ph * 0.9, p.H * 0.4); p.gain(MON[mon].tim); chibi.task('ngon', 1); return; } react(p, c.id, false); if (GOOD.includes(c.id)) { const t = TASTE[p.id] || TASTE.linhnhi; this.thuong(p, 'an', t.love.includes(c.id) ? 2 : 1); } }, 950); }, 350); }, 420);
  },
  thuong(p, k, n) { p.duocThuong = p.duocThuong || {}; if (T - (p.duocThuong[k] || -99) < 60) return; p.duocThuong[k] = T; p.gain(n); },

  /* ---- Chải tóc, lau mặt ---- */
  cha(c, d, dt) {
    const tren = (q) => (q === c.p || this.duoc(q) || q.state === 'pat') && Math.abs(c.x - q.x) < q.H * 0.36 && c.y > q.y - q.ph * 1.12 && c.y < q.y - q.ph * (q.low ? 0.3 : 0.4), p = c.p && pets.includes(c.p) && tren(c.p) ? c.p : [...pets].reverse().filter(tren).sort((x, y) => Math.abs(x.x - c.x) - Math.abs(y.x - c.x))[0]; if (!p) return; // đang chải ai thì chải tiếp bạn đó if (!d) return;
    if (c.p !== p) { c.p = p; c.n = 0; } if (p.state !== 'pat') { p.kneelPat = p.state === 'kneel'; p.stay = null; p.interrupt(); p.lastTouch = T; p.set('pat'); if (!c.noi) { c.noi = true; p.say(c.id === 'luoc' ? 'chaitoc' : 'laumat'); } } p.pat.last = T; c.n += Math.min(d, p.H * 0.2) / p.H;
    if (p.every('cha', dt, 0.12)) emit(c.id === 'luoc' ? 'moon' : 'giot', 1, c.x, c.y, 10); if (c.n < 3.5) return; c.n = -5; const k = c.id === 'luoc' ? 'roi' : 'lem', ban = p.xau && p.xau[k]; this.xau(p, k, 0); gunSound('go'); emit('star', ban ? 12 : 5, p.x, p.y - p.H * 0.8, p.H * 0.4); p.say(c.id === 'luoc' ? 'chaixong' : 'lauxong'); this.thuong(p, k, ban ? 3 : 1); chibi.task('cham', 1);
  },
  xau(p, k, v) { if (!p.art.xau) return; p.xau = p.xau || { roi: 0, lem: 0 }; if (p.xau[k] === v) return; p.xau[k] = v; if (v) p.xauAt = T; p.art.xau(p.xau.roi, p.xau.lem); },
  soi() { // té, bị ném, ngủ dậy thì tóc rối; ăn nhiều, làm vườn thì lem mặt; để lâu tự gọn lại
    for (const p of pets) { const st = p.state, cu = p.stCu; if (st !== cu) { p.stCu = st; if (cu === 'splat' || (cu === 'fly' && Math.random() < 0.5) || (cu === 'sleep' && T - (p.stTu || T) > 40 && Math.random() < 0.6)) { this.xau(p, 'roi', 1); if (cu === 'sleep') { p.say('tocroi', {}, false); } } if (cu === 'chew' && (p.anN = (p.anN || 0) + 1) >= 3) { p.anN = 0; this.xau(p, 'lem', 1); } if (cu === 'bo' && p.boAct === 'nantuyet' && Math.random() < 0.5) this.xau(p, 'lem', 1); p.stTu = T; } if (p.xau && (p.xau.roi || p.xau.lem) && T - p.xauAt > 900) { this.xau(p, 'roi', 0); this.xau(p, 'lem', 0); } }
  },

  /* ---- Ném bóng ---- */
  lay(k, x, y) { this.catBong(); const e = document.createElement('div'); e.className = 'food'; e.innerHTML = doVe('bong', this.R * 2.4); document.body.append(e); this.bong = { el: e, x, y, vx: 0, vy: 0, rot: 0, vr: 0, n: 0, dat: true, datT: T, giu: false, npc: null, m: null, tu: null, tuT: 0, cho: T }; if (this.el) this.ve(); this.veBong(); },
  catBong() { const b = this.bong; if (!b) return; this.bong = null; b.el.remove(); if (b.ai) this.tra(b.ai, b.m); if (grab && grab.bong) grab = null; emit('puff', 5, b.x, b.y, 12); if (this.el) this.ve(); },
  veBong() { const b = this.bong; b.el.style.transform = `translate(${b.x}px, ${b.y}px) translate(-50%, -50%) rotate(${b.rot}deg)`; },
  dem(x, y) { const b = this.bong; if (b.dat) { b.n = 0; b.dat = false; return; } b.n++; emit('text', 1, x, y - 30, 4, b.n % 10 === 0 ? `${b.n} lần! Giỏi quá!` : `${b.n}`); if (b.n % 5 === 0) emit('star', 8, x, y, 24); chibi.stat('bong_dem', b.n); chibi.task('bong', b.n); },
  chop() { const b = this.bong; b.giu = true; b.npc = null; b.vx = b.vy = 0; b.cho = T; grab = { choi: true, bong: true }; gunSound('pop'); if (b.tu && b.tu !== 'ban') this.dem(b.x, b.y); b.tu = 'ban'; b.nham = null; },
  nem(vx, vy) { const b = this.bong; if (!b) return; b.giu = false; const v = Math.hypot(vx, vy), k = v > 2100 ? 2100 / v : 1; b.vx = vx * k; b.vy = vy * k; b.vr = b.vx * 0.5; b.tu = 'ban'; b.tuT = b.cho = T; b.datT = T; if (v > 250) { b.dat = false; gunSound('nem'); } else b.dat = true; b.nham = null; },
  rot_() { // chạm đất: hết chuỗi
    const b = this.bong; if (b.dat) return; b.dat = true; b.datT = T; const n = b.n; b.n = 0; if (n < 3) return; const moi = n > this.ky; if (moi) this.ky = n; const s = Math.min(8, Math.floor(n / 5)); emit('text', 1, b.x, b.y - 40, 4, `Rớt rồi! ${n} lần${moi ? ', kỷ lục mới!' : ''}${s ? `  +${s} ★` : ''}`); if (s) wallet(s); if (n >= 5) chibi.task('van', 'bong'); if (b.ai && b.ai.script === b.m) b.ai.say(moi && n >= 5 ? 'bongky' : 'bongrot', {}, false); if (this.el) this.ve();
  },
  doan() { // bóng sẽ rơi tới đâu, tính ở tầm tay
    const b = this.bong, r = this.R, y1 = FLOOR() - cfg.chieuCao * 0.6; let { x, y, vx, vy } = b; for (let i = 0; i < 90; i++) { vy += 1500 / 30; x += vx / 30; y += vy / 30; if (x < r || x > innerWidth - r) { vx *= -0.7; x = clampTo(x, r, innerWidth - r); } if (vy > 0 && y > y1) break; } return x;
  },
  stepBong(dt) {
    const b = this.bong; if (!b) return; const r = this.R, san = FLOOR() - r; if (b.ai && (b.ai.script !== b.m || !pets.includes(b.ai))) { if (b.npc === b.ai) { b.npc = null; b.tuT = T; } b.ai = b.m = null; }
    if (b.giu) { if (!(grab && grab.bong)) { this.nem(0, 0); return; } b.rot += (mouse.x - b.x) * 1.5; b.x = mouse.x; b.y = Math.min(mouse.y, san); b.cho = T; }
    else if (b.npc) { const p = b.npc; b.x = p.x + p.dir * p.H * (0.12 + 0.24 * Math.sin(Math.min(150, p.handA) * Math.PI / 180)); b.y = p.y - p.H * (0.37 - 0.2 * Math.cos(p.handA * Math.PI / 180)) - r * 0.4; }
    else {
      b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; if (b.x < r || b.x > innerWidth - r) { b.x = clampTo(b.x, r, innerWidth - r); b.vx *= -0.7; b.vr *= -1; gunSound('tick'); }
      if (b.y > san) { b.y = san; if (b.vy > 130) { gunSound('tick'); emit('dust', 2, b.x, FLOOR() - 3, 8); } this.rot_(); b.vy = b.vy > 130 ? -b.vy * 0.62 : 0; b.vx *= b.vy ? 0.86 : Math.exp(-1.6 * dt); b.vr = b.vx / r * 57; }
    }
    this.veBong(); if (T - b.cho > 60) { this.catBong(); return; } this.nguoi(b, dt);
  },
  nguoi(b, dt) { // NPC đuổi bóng, chụp rồi ném lại
    const l = pets.filter((p) => p !== b.tu && !p.perch && (p === b.ai || this.duoc(p))), H = cfg.chieuCao, choBan = b.nham === 'ban' && !(b.dat && T - b.datT > 1.6); // bóng đang bay về phía bạn thì để bạn chụp
    if (!b.npc && !b.giu && !choBan) { const p = b.nham && b.nham !== 'ban' && l.includes(b.nham) ? b.nham : l.includes(b.ai) && T - (b.doiT || 0) < 2.5 ? b.ai : [...l].sort((x, y) => Math.abs(x.x - b.x) + (x.stay ? 900 : 0) - Math.abs(y.x - b.x) - (y.stay ? 900 : 0))[0] || (b.dat && T - b.datT > 1 ? pets.find((q) => !q.perch && (q === b.ai || this.duoc(q))) : null); if (p && p !== b.ai) this.thay(p); }
    const p = b.ai; if (!p) { if (!b.giu && !b.npc && !pets.some((q) => !q.perch) && b.dat && T - b.datT > 12) this.catBong(); return; } const st = p.state;
    if (b.npc === p) { // đang cầm: ngắm rồi ném
      const u = T - b.camT; p.handA = u < 0.5 ? 70 : u < b.lau ? 70 - 40 * Math.min(1, (u - 0.5) / 0.3) : 140; if (u < b.lau) { const x = b.den === 'ban' ? mouse.x : b.den.x; if (Math.abs(x - p.x) > H * 0.2) p.dir = x > p.x ? 1 : -1; } else if (u > b.lau + 0.09) this.nemLai(p); return;
    }
    if (st === 'jump' || st === 'fall' || st === 'crouch') { this.chup(p, b); return; }
    if (b.giu || choBan) { if (st !== 'dua') p.set('dua'); this.huong(p, b.x, b.y); p.vui = false; return; }
    if (this.chup(p, b)) return; const x = b.dat && Math.abs(b.vy) < 200 ? b.x + b.vx * 0.2 : this.doan(), dx = x - p.x;
    if (Math.abs(dx) > H * 0.16) { if (p.every('duoibong', dt, 0.1) || st !== 'walk') { const [lo, hi] = p.range(); if (Math.abs(clampTo(x, lo, hi) - p.x) > 4) p.walkTo(x, true); else if (st !== 'dua') p.set('dua'); } } else if (st !== 'dua') p.set('dua'); if (p.state === 'dua') this.huong(p, b.x, b.y);
    const cao = (p.y - b.y) / H; if (!b.dat && Math.abs(b.x + b.vx * 0.18 - p.x) < H * 0.3 && cao > 1.15 && cao < 1.75 && b.vy > -200) p.hop(0.2);
  },
  thay(p) { const b = this.bong; if (b.ai) this.tra(b.ai, b.m); b.ai = p; b.doiT = T; b.m = this.muon(p, () => {}); if (!b.chao) { b.chao = true; p.say('bongvo', {}, false); } p.set('dua'); },
  chup(p, b) { const H = p.H, cao = (p.y - b.y) / H, lan = b.dat && cao < 0.35; if ((b.tu === p && T - b.tuT < 0.6) || Math.abs(b.x - p.x) > H * 0.36 || cao > 1.2 || (!lan && cao < 0.12)) return false;
    b.npc = p; b.camT = T; b.vx = b.vy = 0; p.vx = 0; if (!BUSY.includes(p.state)) p.set('dua'); p.vui = true; gunSound('pop'); emit('star', 2, b.x, b.y, 10); this.dem(p.x, p.y - H); b.tu = p; const ban = pets.filter((q) => q !== p && !q.perch && this.duoc(q)), vang = T - mouse.moved > 20; b.den = ban.length && (vang || Math.random() < 0.28) ? pick(ban) : 'ban'; b.lau = rand(0.9, 1.3) + (vang ? 1.5 : 0); if (b.n && b.n % 4 === 0) p.say('bongbat', {}, false); return true; },
  nemLai(p) {
    const b = this.bong; if (BUSY.includes(p.state)) return; const toi = b.den, x = toi === 'ban' ? clampTo(mouse.x, this.R * 2, innerWidth - this.R * 2) : toi.x, y = toi === 'ban' ? clampTo(mouse.y, innerHeight * 0.12, FLOOR() - p.H * 0.5) : toi.y - p.H * 0.6, d = Math.hypot(x - b.x, y - b.y), t = clampTo(0.85 + d / 1500, 0.9, 1.55);
    b.npc = null; b.vx = (x - b.x) / t; b.vy = (y - b.y - 750 * t * t) / t; b.vr = b.vx * 0.5; b.tu = p; b.tuT = T; b.nham = toi; p.vui = false; gunSound('nem'); if (toi !== 'ban' && pets.includes(toi) && this.duoc(toi)) this.thay(toi);
  },

  /* ---- NPC hỏi rủ, bạn chọn có hay để sau ---- */
  hoi(kieu, p) {
    if (this.ru) this.xoaRu(); const m = this.muon(p, () => { if (this.ru && this.ru.m === m) this.xoaRu(); }), e = document.createElement('div'); e.className = 'ruchoi'; e.innerHTML = `<span data-r="co">${ruKieu[kieu].nut}</span><span data-r="thoi">Để sau</span>`; document.body.append(e); this.ru = { kieu, p, m, el: e, till: T + 25 }; p.dir = mouse.x > p.x ? 1 : -1; p.set('dua'); p.handA = 80; p.say(kieu === 'chai' ? (p.xau.roi ? 'ruchai' : 'rulau') : 'ru' + kieu); p.hideBubble(24500); this.datRu();
  },
  datRu() { const q = this.ru, e = q.el, w = e.offsetWidth, h = e.offsetHeight; e.style.transform = `translate(${clampTo(q.p.x - w / 2, 6, innerWidth - w - 6)}px, ${Math.min(q.p.y - h - 5, innerHeight - h - 5)}px)`; },
  xoaRu() { const q = this.ru; if (!q) return; this.ru = null; q.el.remove(); q.p.hideBubble(300); },
  dap(co) { const q = this.ru, p = q.p; this.xoaRu(); this.tra(p, q.m, 'happy', 1.4); gunSound('click'); if (co) { this.ruHoan = 1; this.ruAt = T + rand(1500, 2400); p.gain(1); ruKieu[q.kieu].lam(p); } else { this.ruHoan = Math.min(4, this.ruHoan * 1.6); this.ruAt = T + rand(1500, 2400) * this.ruHoan; p.say('rusau'); } },
  stepRu() {
    const q = this.ru; if (q) { if (q.p.script !== q.m || q.p.state !== 'dua' || !pets.includes(q.p) || playing() || focus.on || world.full) { const m = q.m; this.xoaRu(); this.tra(q.p, m); return; } q.p.handA = 82 + Math.sin(T * 5) * 9; this.datRu(); if (T > q.till) { this.xoaRu(); this.tra(q.p, q.m, 'idle', 2); this.ruAt = T + rand(1500, 2400); } return; }
    if (T < this.ruAt) return; this.ruAt = T + 20; if (cfg.quanTam === false || cfg.dungYen || T - mouse.moved > 15 || world.busy || world.full || playing() || focus.on || fest.on || sky.on || juke.playing || nho.now || guide.on || duo.now || ban.now || this.el || this.bong || vuon.hop) return; const h = new Date().getHours(); if (h < 6) return;
    const l = pets.filter((p) => !p.perch && !p.stay && duo.free(p)); if (!l.length) return; const xau = l.find((p) => p.xau && (p.xau.roi || p.xau.lem)); ban.next = Math.max(ban.next, T + 400); if (xau) this.hoi('chai', xau); else this.hoi(pick(['bong', 'bong', 'duoi', 'hung', 'the', 'cau', 'an']), pick(l));
  },
  step(dt) { if (vangMat || playing() || focus.on || world.full) { if (this.el || this.bong) this.dong(); } this.stepCam(dt); this.stepBong(dt); this.soi(); this.stepRu(); }
};
