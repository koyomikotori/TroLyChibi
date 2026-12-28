// Game nhịp: NPC hát một đoạn, bạn đáp một đoạn. Nốt do taonot.js nghe nhạc rồi xếp.
const $ = (id) => document.getElementById(id), clampTo = (v, a, b) => Math.max(a, Math.min(b, v));
const MUC = { de: { ten: 'Dễ', nhin: 1.9, rong: 1.3 }, tb: { ten: 'Thường', nhin: 1.65, rong: 1.1 }, kho: { ten: 'Khó', nhin: 1.2, rong: 1 } };
const PHIM = { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3, KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 }, MAU = ['#f0707a', '#4fc3b0', '#ffc94d', '#9b8cf0'], QUAY = [180, 90, -90, 0];
const HAN = [[0.045, 'Tuyệt!', 350, 1.2, '#ffd34d'], [0.09, 'Tốt', 200, 0.7, '#7fe0b0'], [0.135, 'Tạm', 80, 0, '#b8c4e8']];
let D = null, bai = null, muc = 'tb', ctx = null, buf = null, src = null, vol = null, G = null, lop = null, npcId = '', tre = 0;
const cv = $('c'), g = cv.getContext('2d');

/* ---- Đồng hồ: theo tiếng đang thật sự phát ra loa, làm mượt bằng đồng hồ máy ---- */
const giay = { k: null, now(p = performance.now()) { return p / 1000 + this.k; },
  raw() { const o = ctx.getOutputTimestamp ? ctx.getOutputTimestamp() : null; const v = o && o.performanceTime > 0 ? o.contextTime - o.performanceTime / 1000 : ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) - performance.now() / 1000; return v - G.t0; },
  step(dt) { const r = this.raw(); if (this.k === null || Math.abs(r - this.k) > 0.08) this.k = r; else this.k += (r - this.k) * (1 - Math.exp(-dt * 1.2)); } };
const luc = (p) => giay.now(p) - tre / 1000; // vị trí trong bài mà tai đang nghe

async function nghe(b) { // tải, giải mã, tạo nốt
  if (buf && buf.id === b.id) return buf; $('tin').textContent = 'Đang nghe bài này…'; const r = await fetch('nhac://bai/' + b.id.split('/').map(encodeURIComponent).join('/')); if (!r.ok) throw new Error('Không mở được file'); const au = await ctx.decodeAudioData(await r.arrayBuffer());
  if (au.duration > 900) throw new Error('Bài dài quá 15 phút'); const oc = new OfflineAudioContext(1, Math.ceil(au.duration * TAONOT.SR), TAONOT.SR), s = oc.createBufferSource(); s.buffer = au; s.connect(oc.destination); s.start(); const x = (await oc.startRendering()).getChannelData(0); let seed = 7; for (const ch of b.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const nn = await new Promise((ok, no) => { let w; try { w = new Worker('taonot.js'); } catch { ok(TAONOT.make(x, seed)); return; } w.onmessage = (e) => { w.terminate(); if (e.data.ok) ok(e.data.ok); else no(new Error(e.data.loi)); }; w.onerror = () => { w.terminate(); try { ok(TAONOT.make(x, seed)); } catch (e) { no(e); } }; w.postMessage({ x, seed }); });
  if (!nn.doan.length || nn.not.tb.length < 10) throw new Error('Bài này không nghe ra nhịp'); buf = { id: b.id, au, nn }; return buf;
}
function phat(at) { dung(); src = ctx.createBufferSource(); src.buffer = buf.au; src.connect(vol); src.connect(an); const s = ctx.currentTime + 0.08; G.t0 = s - at; src.start(at < 0 ? s - at : s, Math.max(0, at)); giay.k = null; }
function dung() { if (src) { try { src.stop(); } catch {} src.disconnect(); src = null; } }

function loa() { vol = ctx.createGain(); vol.connect(ctx.destination); an = ctx.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = 0.72; bins = new Uint8Array(an.frequencyBinCount); }
async function vao() {
  if (!bai || $('ds').inert) return; $('vao').disabled = $('ds').inert = $('muc').inert = true;
  try { ctx = ctx || new AudioContext({ latencyHint: 'interactive' }); await ctx.resume(); if (!vol) { loa(); } vol.gain.value = D.cfg.amNhac; await nghe(bai); $('tin').textContent = ''; }
  catch (e) { $('tin').textContent = /decode/i.test(e.message) ? 'File này hỏng hoặc không phải nhạc.' : String(e.message || e); $('vao').disabled = $('ds').inert = $('muc').inert = false; return; }
  $('vao').disabled = $('ds').inert = $('muc').inert = false; if (!$('chon').hidden) bat();
}
function bat() {
  for (const k of ['chon', 'tam', 'xong']) $(k).hidden = true; const not = buf.nn.not[muc].map((n) => ({ ...n, st: 0, h: 0 })); // st: 0 chờ, 1 trúng, 2 trượt, 3 đang giữ
  G = { t0: 0, not, ban: not.filter((n) => n.ai !== 'npc'), npc: not.filter((n) => n.ai !== 'ban'), keo: 50, diem: 0, combo: 0, max: 0, dem: [0, 0, 0, 0], lech: [], nhan: [0, 0, 0, 0], sang: [0, 0, 0, 0], nsang: [0, 0, 0, 0], giu: [null, null, null, null], chu: null, hat: null, ai: '', run: true, het: buf.nn.dai, chay: true };
  phat(-3); last = performance.now();
}
function nghi() { if (!G || !G.chay || !G.run) return; G.run = false; G.tai = luc() + tre / 1000; dung(); $('tam').hidden = false; $('tam').querySelector('button').focus(); }
function tiep() { $('tam').hidden = true; G.run = true; G.nhan.fill(0); phat(Math.max(-3, G.tai - 1.5)); G.bo = G.tai - 0.05; last = performance.now(); }
function ve() { dung(); G = null; for (const k of ['tam', 'xong', 'dot']) $(k).hidden = true; $('chon').hidden = false; }

/* ---- Chấm ---- */
function trung(n, e) {
  const R = MUC[muc].rong, i = HAN.findIndex((h) => Math.abs(e) <= h[0] * R), h = HAN[i]; G.dem[i]++; G.combo++; G.max = Math.max(G.max, G.combo); G.diem += Math.round(h[2] * (1 + Math.min(1, G.combo / 100))); G.keo = clampTo(G.keo + h[3], 0, 100); G.lech.push(e); G.chu = { s: h[1], c: h[4], t: performance.now(), e }; G.sang[n.l] = performance.now(); if (n.d) { n.st = 3; G.giu[n.l] = n; } else n.st = 1; phao({ n, e });
}
function truot(n) { n.st = 2; G.dem[3]++; G.combo0 = G.combo; G.combo = 0; G.keo = clampTo(G.keo - (muc === 'kho' ? 3.6 : 3), 0, 100); if (G.combo0 > 9) G.ngac = performance.now() + 700; G.chu = { s: 'Trượt', c: '#ff8a8a', t: performance.now() }; }
function nhan(l, p) {
  G.nhan[l] = p; if (!G.run) return; const t = luc(p), W = HAN[2][0] * MUC[muc].rong; let b = null; for (const n of G.ban) { if (n.t > t + W) break; if (n.st === 0 && n.l === l && Math.abs(n.t - t) <= W && (!b || n.t < b.t)) b = n; } if (b) trung(b, t - b.t);
}
function tha(l, p) { G.nhan[l] = 0; const n = G.giu[l]; if (!n) return; G.giu[l] = null; if (luc(p) < n.t + n.d - 0.16) { n.st = 2; n.rot = true; G.combo = 0; G.keo = clampTo(G.keo - 1.5, 0, 100); G.chu = { s: 'Buông sớm', c: '#ff8a8a', t: performance.now() }; } else n.st = 1; }
addEventListener('keydown', (e) => {
  if (!$('dot').hidden) { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); goDo(e.timeStamp); } else if (e.code === 'Escape') thoiDo(); return; }
  if (e.code === 'Escape') { if (!$('chon').hidden) window.close(); else if (!$('xong').hidden) ve(); else if (G && G.run) nghi(); else if (G) tiep(); return; }
  if (G && G.chay && G.run && e.code in PHIM) { e.preventDefault(); if (!e.repeat) nhan(PHIM[e.code], e.timeStamp); }
  else if (!$('chon').hidden && document.activeElement !== $('tre') && (e.code === 'ArrowDown' || e.code === 'ArrowUp') && D && D.songs.length && !$('ds').inert) { e.preventDefault(); const i = D.songs.indexOf(bai); bai = D.songs[clampTo(i + (e.code === 'ArrowDown' ? 1 : -1), 0, D.songs.length - 1)]; list(); }
});
addEventListener('keyup', (e) => { if (G && G.chay && e.code in PHIM) tha(PHIM[e.code], e.timeStamp); }); addEventListener('blur', nghi);

/* ---- Hình vẽ sẵn: nốt, ô bấm, phông nền chỉ vẽ một lần cho nhẹ máy ---- */
const W = 1100, V = 640, LW = 74, YN = 96, XN = 50, XB = W - 50 - LW * 4, SAN = V - 62;
let last = 0, khungGiay = 1 / 60, nenSan = null, tl = 1, an = null, bins = null;
const HINH = {}, ngau = (a, b) => a + Math.random() * (b - a), giua = (a, b, k) => a + (b - a) * k, nay = (k) => (k < 1 ? 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 : 1);
const tinh = (w, h, k, f) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const q = c.getContext('2d'); q.scale(k, k); f(q); return c; };
const NHAT = ['#ffb9bd', '#aef2e4', '#fff0b8', '#d8d0ff'], DAM = ['#c23a52', '#1f8f80', '#e08a1e', '#6350c9'];
function duongMui(q, r) { q.beginPath(); q.moveTo(r, 0); q.quadraticCurveTo(r * 0.4, -r * 0.42, r * 0.12, -r * 0.95); q.quadraticCurveTo(-r * 0.16, -r * 0.7, -r * 0.1, -r * 0.38); q.lineTo(-r * 0.7, -r * 0.38); q.quadraticCurveTo(-r * 1.02, 0, -r * 0.7, r * 0.38); q.lineTo(-r * 0.1, r * 0.38); q.quadraticCurveTo(-r * 0.16, r * 0.7, r * 0.12, r * 0.95); q.quadraticCurveTo(r * 0.4, r * 0.42, r, 0); q.closePath(); }
function veSan(k) { // dựng lại khi đổi cỡ cửa sổ
  for (let l = 0; l < 4; l++) {
    HINH['n' + l] = tinh(110, 110, k, (q) => { q.translate(55, 55); q.rotate(QUAY[l] * Math.PI / 180); q.lineJoin = 'round'; duongMui(q, 30); q.shadowColor = MAU[l]; q.shadowBlur = 16 * k; q.fillStyle = MAU[l]; q.fill(); q.shadowBlur = 0; q.lineWidth = 7; q.strokeStyle = '#241a3a'; q.stroke(); q.lineWidth = 3; q.strokeStyle = '#fff'; q.stroke(); q.save(); duongMui(q, 28); q.clip(); q.rotate(-QUAY[l] * Math.PI / 180); const g2 = q.createLinearGradient(0, -30, 0, 30); g2.addColorStop(0, NHAT[l]); g2.addColorStop(0.45, MAU[l]); g2.addColorStop(1, DAM[l]); q.fillStyle = g2; q.fillRect(-40, -40, 80, 80); q.fillStyle = '#ffffff55'; q.beginPath(); q.ellipse(-3, -17, 20, 8, -0.2, 0, 7); q.fill(); q.restore(); });
    for (const on of [0, 1]) HINH['o' + on + l] = tinh(110, 110, k, (q) => { q.translate(55, 55); q.rotate(QUAY[l] * Math.PI / 180); q.lineJoin = 'round'; duongMui(q, 30); q.fillStyle = on ? MAU[l] + 'aa' : '#1d1533cc'; if (on) { q.shadowColor = MAU[l]; q.shadowBlur = 20 * k; } q.fill(); q.shadowBlur = 0; q.lineWidth = 4; q.strokeStyle = on ? '#fff' : '#a294d6'; q.stroke(); });
    HINH['c' + l] = tinh(LW, 360, k, (q) => { const a = q.createLinearGradient(0, 0, 0, 360); a.addColorStop(0, MAU[l] + 'b0'); a.addColorStop(1, MAU[l] + '00'); q.fillStyle = a; q.fillRect(3, 0, LW - 6, 360); });
  }
  HINH.long = tinh(70, 100, k, (q) => { q.lineJoin = 'round'; q.strokeStyle = '#3a1c33'; q.lineWidth = 3; q.shadowColor = '#ff9a4a'; q.shadowBlur = 18 * k; const a = q.createRadialGradient(35, 42, 4, 35, 42, 30); a.addColorStop(0, '#fff0b0'); a.addColorStop(0.5, '#ff9a4e'); a.addColorStop(1, '#d6403f'); q.fillStyle = a; q.beginPath(); q.ellipse(35, 42, 24, 21, 0, 0, 7); q.fill(); q.shadowBlur = 0; q.stroke(); q.globalAlpha = 0.45; q.lineWidth = 2; for (const e of [9, 18]) { q.beginPath(); q.ellipse(35, 42, e, 21, 0, 0, 7); q.stroke(); } q.globalAlpha = 1; q.lineWidth = 3; q.fillStyle = '#f2bf4b'; for (const y of [17, 61]) { q.beginPath(); q.roundRect(25, y, 20, 7, 3); q.fill(); q.stroke(); } q.strokeStyle = '#f2bf4b'; q.beginPath(); q.moveTo(35, 69); q.lineTo(35, 90); q.moveTo(30, 69); q.lineTo(29, 84); q.moveTo(40, 69); q.lineTo(41, 84); q.stroke(); });
  HINH.den = tinh(260, 620, k, (q) => { const a = q.createLinearGradient(0, 0, 0, 620); a.addColorStop(0, '#ffffff66'); a.addColorStop(1, '#ffffff00'); q.fillStyle = a; q.beginPath(); q.moveTo(120, 0); q.lineTo(140, 0); q.lineTo(250, 620); q.lineTo(10, 620); q.fill(); });
  HINH.sao = tinh(40, 40, k, (q) => { q.translate(20, 20); q.fillStyle = '#fff'; q.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 4 : 17, a = i * Math.PI / 4; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } q.fill(); });
  const RONG = 1100, BU = 700; let sd = 5; const rd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  nenSan = tinh(RONG + BU * 2, V, k, (q) => { // trời đêm hội đèn, mái đình, sân gỗ; vẽ rộng hơn để lấp hai bên khi cửa sổ dài
    q.translate(BU, 0); const X0 = -BU, X1 = RONG + BU, a = q.createLinearGradient(0, 0, 0, SAN); a.addColorStop(0, '#171033'); a.addColorStop(0.45, '#3a2262'); a.addColorStop(0.8, '#8a3f72'); a.addColorStop(1, '#e07a62'); q.fillStyle = a; q.fillRect(X0, 0, X1 - X0, V);
    for (let i = 0; i < 230; i++) { q.globalAlpha = 0.25 + rd() * 0.7; q.fillStyle = '#fff'; const r = rd() < 0.1 ? 1.9 : 1; q.beginPath(); q.arc(X0 + rd() * (X1 - X0), rd() * 330, r, 0, 7); q.fill(); } q.globalAlpha = 1;
    const nui = (y, h, c, st) => { q.fillStyle = c; q.beginPath(); q.moveTo(X0, SAN); for (let x = X0; x <= X1; x += st) q.quadraticCurveTo(x + st / 2, y - h * (0.4 + rd()), x + st, y - h * rd() * 0.4); q.lineTo(X1, SAN); q.fill(); }; nui(470, 110, '#5a2f6b', 260); nui(520, 80, '#432457', 190);
    const nha = (x, y, w, c, cua) => { q.fillStyle = c; q.fillRect(x - w * 0.38, y, w * 0.76, SAN - y); for (const [yy, ww] of [[y, w], [y - w * 0.2, w * 0.66]]) { q.beginPath(); q.moveTo(x - ww * 0.62, yy - ww * 0.06); q.quadraticCurveTo(x - ww * 0.4, yy + 2, x - ww * 0.22, yy - ww * 0.2); q.lineTo(x + ww * 0.22, yy - ww * 0.2); q.quadraticCurveTo(x + ww * 0.4, yy + 2, x + ww * 0.62, yy - ww * 0.06); q.lineTo(x + ww * 0.5, yy + ww * 0.06); q.lineTo(x - ww * 0.5, yy + ww * 0.06); q.fill(); } q.fillStyle = cua; for (let i = -1; i < 2; i++) { q.beginPath(); q.roundRect(x + i * w * 0.22 - w * 0.06, y + w * 0.13, w * 0.12, w * 0.17, 3); q.fill(); } };
    for (let x = X0 + 60; x < X1; x += 150 + rd() * 90) nha(x, 478 + rd() * 34, 110 + rd() * 50, '#2f1a45', '#ffcf7a');
    const s = q.createLinearGradient(0, SAN - 12, 0, V); s.addColorStop(0, '#8a4a4f'); s.addColorStop(1, '#3a1d3a'); q.fillStyle = s; q.fillRect(X0, SAN - 12, X1 - X0, V); q.fillStyle = '#d98a5e'; q.fillRect(X0, SAN - 14, X1 - X0, 4); q.strokeStyle = '#2a143266'; q.lineWidth = 2; for (let x = X0; x < X1; x += 62) { q.beginPath(); q.moveTo(x, SAN - 10); q.lineTo(550 + (x - 550) * 1.35, V); q.stroke(); }
  });
  nenSan.bu = BU;
}
/* ---- Hạt ---- */
const hat = []; function no(x, y, n, mau, o = {}) { for (let i = 0; i < n; i++) { const a = ngau(0, 6.28), v = ngau(0.35, 1) * (o.v || 240); hat.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.len || 0), t: 0, z: ngau(0.35, 0.75) * (o.z || 1), r: ngau(0.35, 1) * (o.r || 0.5), c: mau, g: o.g === undefined ? 420 : o.g, sao: Math.random() < (o.sao === undefined ? 0.4 : o.sao) }); } if (hat.length > 420) hat.splice(0, hat.length - 420); }
const song_ = []; // vòng tròn lan ra
function phao(e) { // nốt trúng: e là độ lệch
  const n = e.n, x = XB + LW * (n.l + 0.5), d = Math.abs(e.e) < 0.05; no(x, YN, d ? 16 : 9, d ? '#ffe9a8' : MAU[n.l], { v: d ? 330 : 230, sao: d ? 0.7 : 0.2 }); no(x, YN, 7, MAU[n.l], { v: 200 }); song_.push({ x, y: YN, t: 0, c: MAU[n.l], R: d ? 62 : 46 }); if (G.combo && G.combo % 25 === 0) { G.moc = { n: G.combo, t: performance.now() }; song_.push({ x: W / 2, y: 150, t: 0, c: '#ffd34d', R: 190 }); no(W / 2, 150, 40, '#ffe08a', { v: 420, sao: 0.8, z: 1.4 }); G.mung = performance.now() + 1300; }
}
function veHat(dt) {
  g.globalCompositeOperation = 'lighter'; for (let i = hat.length - 1; i >= 0; i--) { const h = hat[i]; h.t += dt; if (h.t > h.z) { hat.splice(i, 1); continue; } h.vy += h.g * dt; h.vx *= 1 - dt * 1.6; h.x += h.vx * dt; h.y += h.vy * dt; const k = 1 - h.t / h.z; g.globalAlpha = k; if (h.sao) { const z = 26 * h.r * (0.5 + k); g.drawImage(HINH.sao, h.x - z / 2, h.y - z / 2, z, z); } else { g.fillStyle = h.c; g.beginPath(); g.arc(h.x, h.y, 7 * h.r * k + 0.6, 0, 7); g.fill(); } }
  for (let i = song_.length - 1; i >= 0; i--) { const s = song_[i]; s.t += dt / 0.34; if (s.t > 1) { song_.splice(i, 1); continue; } const k = 1 - (1 - s.t) ** 3; g.globalAlpha = (1 - s.t) * 0.95; g.strokeStyle = s.c; g.lineWidth = 9 * (1 - s.t) + 1; g.beginPath(); g.arc(s.x, s.y, 24 + (s.R - 24) * k, 0, 7); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function chu(s, x, y, z, mau, k = 1, a = 1) { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha = a; g.font = `800 ${z}px "Segoe UI", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = z * 0.26; g.strokeStyle = '#241a3a'; g.strokeText(s, 0, 0); g.fillStyle = mau; g.fillText(s, 0, 0); g.restore(); }

/* ---- Phông ---- */
let ambi = 0; const canh = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), v: ngau(0.02, 0.05), a: ngau(0, 6), r: ngau(2, 4.5) })), day_ = [[-330, 40, 250, 96], [250, 96, 850, 96], [850, 96, 1430, 40]];
function phong(T, dt, ph, en, x0, x1) {
  const dap = Math.max(0, 1 - (ph % 1) * 2.6) * en, bar = Math.floor(ph / 4); g.drawImage(nenSan, -nenSan.bu, 0, 1100 + nenSan.bu * 2, V); ambi += ((G && G.ai === 'chung' ? 1 : 0) - ambi) * Math.min(1, dt * 3);
  if (ambi > 0.01) { g.globalCompositeOperation = 'lighter'; const a = g.createRadialGradient(550, 300, 40, 550, 300, 760); a.addColorStop(0, '#ff8a5a'); a.addColorStop(1, '#5a1c50'); g.globalAlpha = 0.34 * ambi; g.fillStyle = a; g.fillRect(x0, 0, x1 - x0, SAN - 12); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  // trăng và vòng sóng nhạc
  const mx = 550, my = 262, R = 118 + dap * 7; g.globalCompositeOperation = 'lighter'; const h = g.createRadialGradient(mx, my, R * 0.6, mx, my, R * 2.3); h.addColorStop(0, '#ffdf9a66'); h.addColorStop(1, '#ffdf9a00'); g.fillStyle = h; g.fillRect(mx - 300, my - 300, 600, 600); g.globalCompositeOperation = 'source-over';
  if (an && G && G.run) an.getByteFrequencyData(bins); g.lineCap = 'round'; g.lineWidth = 6; for (let i = 0; i < 64; i++) { const j = i < 32 ? i : 63 - i, v = an && G ? bins[2 + Math.floor(j ** 1.35 * 1.6)] / 255 : 0.12 + 0.06 * Math.sin(T * 2 + i), a = i / 64 * Math.PI * 2 - Math.PI / 2 + Math.PI / 64, r0 = R + 10, r1 = r0 + 3 + v * v * 62; g.strokeStyle = `hsl(${giua(345, 400, j / 32) % 360} 95% 72% / ${0.35 + v * 0.6})`; g.beginPath(); g.moveTo(mx + Math.cos(a) * r0, my + Math.sin(a) * r0); g.lineTo(mx + Math.cos(a) * r1, my + Math.sin(a) * r1); g.stroke(); }
  const m = g.createRadialGradient(mx - 34, my - 38, 10, mx, my, R); m.addColorStop(0, '#fffbe6'); m.addColorStop(0.75, '#ffe6a6'); m.addColorStop(1, '#ffcf85'); g.fillStyle = m; g.beginPath(); g.arc(mx, my, R, 0, 7); g.fill(); g.fillStyle = '#f2c98055'; for (const [x, y, r] of [[-46, 22, 20], [30, -50, 14], [52, 34, 25], [-12, 66, 12]]) { g.beginPath(); g.arc(mx + x, my + y, r, 0, 7); g.fill(); }
  // đèn rọi
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = [120, 400, 700, 980][i], q = Math.sin(T * 0.7 + i * 1.7) * 0.32 + (bar % 2 ? 0.12 : -0.12) * (i % 2 ? 1 : -1); g.save(); g.translate(x, -14); g.rotate(q); g.globalAlpha = (0.13 + 0.2 * ambi + dap * 0.16) * (G ? 1 : 0.6); g.drawImage(HINH.den, -130, 0, 260, 620); g.restore(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // dây đèn lồng đung đưa
  g.strokeStyle = '#2a1636'; g.lineWidth = 3; for (const [ax, ay, bx, by] of day_) { const n = Math.round((bx - ax) / 100), f = (k) => [giua(ax, bx, k), giua(ay, by, k) * 0.2 - 8 + Math.sin(k * Math.PI) * 26]; g.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = f(i / 20); g[i ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); for (let i = 0; i < n; i++) { const [x, y] = f((i + 0.5) / n); g.save(); g.translate(x, y); g.rotate(Math.sin(T * 1.6 + i * 1.3 + ax) * 0.09 + (Math.floor(ph) % 2 ? 1 : -1) * dap * 0.05); g.globalAlpha = 0.55; g.drawImage(HINH.long, -20, -2, 40, 57); g.restore(); } }
  for (const c of canh) { c.y += c.v * dt * (1 + en); c.a += dt * 1.5; if (c.y > 1) { c.y = -0.03; c.x = Math.random(); } const x = giua(x0, x1, c.x) + Math.sin(c.a) * 16; g.save(); g.translate(x, c.y * SAN); g.rotate(c.a); g.globalAlpha = 0.75; g.fillStyle = '#ffc2d3'; g.beginPath(); g.ellipse(0, 0, c.r * 1.5, c.r * 0.8, 0, 0, 7); g.fill(); g.restore(); }
  // vệt sáng sân khấu dưới chân
  g.globalCompositeOperation = 'lighter'; const s = g.createRadialGradient(550, SAN + 6, 10, 550, SAN + 6, 250); s.addColorStop(0, `rgb(255 214 150 / ${0.4 + dap * 0.3})`); s.addColorStop(1, 'rgb(255 214 150 / 0)'); g.save(); g.translate(0, SAN * 0.86); g.scale(1, 0.14); g.fillStyle = s; g.translate(0, 0); g.beginPath(); g.arc(550, SAN + 6, 250, 0, 7); g.fill(); g.restore(); g.globalCompositeOperation = 'source-over';
}
/* ---- Đường nốt ---- */
function lan(list, x0, t, sang, minh, now, on, ph) {
  const nh = MUC[muc].nhin, S = (V - YN + 40) / nh, w = LW * 4, dap = Math.max(0, 1 - (ph % 1) * 3);
  const a = g.createLinearGradient(0, 0, 0, V); a.addColorStop(0, `rgb(22 14 44 / ${giua(0.45, 0.78, on)})`); a.addColorStop(1, `rgb(22 14 44 / ${giua(0.2, 0.5, on)})`); g.fillStyle = a; g.beginPath(); g.roundRect(x0 - 8, -20, w + 16, V + 40, 18); g.fill(); g.lineWidth = 3; g.strokeStyle = minh ? `rgb(127 224 200 / ${0.15 + on * 0.6})` : `rgb(255 150 160 / ${0.15 + on * 0.6})`; g.stroke();
  g.strokeStyle = '#ffffff12'; g.lineWidth = 2; for (let l = 1; l < 4; l++) { g.beginPath(); g.moveTo(x0 + LW * l, 0); g.lineTo(x0 + LW * l, V); g.stroke(); }
  if (buf && G) for (const p of buf.nn.phach) { if (p < t - 0.1) continue; if (p > t + nh) break; const y = YN + (p - t) * S; g.fillStyle = (Math.round((p - buf.nn.phach[0]) / (60 / buf.nn.bpm)) - buf.nn.o0) % 4 === 0 ? '#ffffff26' : '#ffffff0e'; g.fillRect(x0, y - 1, w, 2); }
  g.globalAlpha = giua(0.55, 1, on);
  for (let l = 0; l < 4; l++) { const x = x0 + LW * (l + 0.5), u = (now - sang[l]) / 220, nh2 = minh && G && G.nhan[l], z = 104 * (nh2 ? 0.88 : 1 + dap * 0.045 * on + (u < 1 ? 0.16 * (1 - u) : 0)); if (u < 1) { g.globalAlpha = (1 - u) * 0.9; g.drawImage(HINH['c' + l], x0 + LW * l, YN, LW, 360); g.globalAlpha = giua(0.55, 1, on); } g.drawImage(HINH['o' + (nh2 || u < 0.5 ? 1 : 0) + l], x - z / 2, YN - z / 2, z, z); }
  for (const n of list) { if (n.t > t + nh + 0.05) break; const x = x0 + LW * (n.l + 0.5), y = YN + (n.t - t) * S, giu = n.st === 3 || (!minh && n.d && n.st === 1 && t < n.t + n.d), mo = n.st === 2 ? 0.28 : 1;
    if (n.d) { const y1 = YN + (n.t + n.d - t) * S, y0 = giu ? YN : y; if (y1 > -30 && (n.st !== 1 || giu)) { const b = Math.max(y0, y1), L = (c, d) => { g.strokeStyle = c; g.lineWidth = d; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, b); g.stroke(); }; g.lineCap = 'round'; g.globalAlpha = mo * 0.95; L('#241a3a', giu ? 31 : 27); L(DAM[n.l], giu ? 25 : 21); L(MAU[n.l], giu ? 17 : 14); g.setLineDash([7, 19]); g.lineDashOffset = now / (giu ? 14 : 40); L(giu ? '#fff' : NHAT[n.l], 5); g.setLineDash([]); if (giu && Math.random() < 0.5) no(x + ngau(-8, 8), YN, 1, Math.random() < 0.5 ? '#fff3c4' : MAU[n.l], { v: 190, len: 90, sao: 0.5 }); } }
    if (y < -60 || n.st === 1 || giu) continue; const z = 104 * (1 + dap * 0.03); g.globalAlpha = mo; g.drawImage(HINH['n' + n.l], x - z / 2, y - z / 2, z, z); }
  g.globalAlpha = 1;
}
let onN = 0, onB = 0, keoV = 50, diemV = 0;
function khung(p) {
  requestAnimationFrame(khung); const dt = Math.min(0.1, Math.max(0.001, (p - last) / 1000)); last = p; if (dt < 0.05) khungGiay += (dt - khungGiay) * 0.03; const R = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(R.width * dpr) || cv.height !== Math.round(R.height * dpr)) { cv.width = Math.round(R.width * dpr); cv.height = Math.round(R.height * dpr); }
  const k = Math.min(R.width / W, R.height / V), ox = (R.width - W * k) / 2, oy = (R.height - V * k) / 2; if (!nenSan || Math.abs(tl / (k * dpr) - 1) > 0.02) { tl = k * dpr; veSan(tl); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#171033'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#3a1d3a'; g.fillRect(0, (oy + V * k - 1) * dpr, cv.width, cv.height); g.setTransform(k * dpr, 0, 0, k * dpr, ox * dpr, oy * dpr); $('npc').style.transform = `translate(${ox + W / 2 * k}px, ${oy + SAN * k}px) scale(${k})`; const x0 = -ox / k, x1 = W + ox / k;
  if (!G) { phong(p / 1000, dt, p / 1000 * 1.6, 0.35, x0, x1); doiHat(p / 1000, dt, null, 0); return; }
  if (G.run && G.chay) giay.step(dt); const th = G.run && G.chay ? luc() : G.tai - tre / 1000, t = G.run && G.chay ? luc(p) + khungGiay * 1.5 : th, nn = buf.nn; // th: đúng tiếng đang nghe; t: lúc khung hình này hiện ra màn hình
  if (G.run && G.chay) {
    for (const n of G.npc) { if (n.t > th) break; if (!n.nst) { n.nst = 1; G.nsang[n.l] = p; const x = XN + LW * (n.l + 0.5); no(x, YN, 5, MAU[n.l], { v: 170 }); song_.push({ x, y: YN, t: 0, c: MAU[n.l], R: 40 }); G.hat = { l: n.l, z: n.t + Math.max(0.3, n.d) }; if (n.ai === 'npc') { n.st = 1; if (G.keo > 20) G.keo -= 0.45; } } }
    if (G.bo) { for (const n of G.ban) if (n.st === 0 && n.t < G.bo) n.st = 1; G.bo = 0; } const Z = HAN[2][0] * MUC[muc].rong; for (const n of G.ban) { if (n.t > th) break; if (n.st === 0 && th > n.t + Z) truot(n); } for (let l = 0; l < 4; l++) { const n = G.giu[l]; if (n) { G.sang[l] = p - 60; if (th >= n.t + n.d) { n.st = 1; G.giu[l] = null; G.diem += 100; no(XB + LW * (l + 0.5), YN, 10, MAU[l]); } } }
    if (th > G.het + 0.4) { ket(); }
  }
  const P = nn.phach; let ia = 0, iz = P.length - 1; while (ia < iz) { const m = (ia + iz + 1) >> 1; if (P[m] <= t) ia = m; else iz = m - 1; } const ph = t < P[0] ? 0.99 : ia + clampTo((t - P[ia]) / ((P[ia + 1] || P[ia] + 0.5) - P[ia]), 0, 0.999), d = nn.doan.find((q) => t >= q.a - 0.7 && t < q.z - 0.7) || (t < nn.doan[0].a ? nn.doan[0] : nn.doan[nn.doan.length - 1]);
  if (d.ai !== G.ai) { G.ai = d.ai; G.doi = p; } onN += ((d.ai !== 'ban' ? 1 : 0) - onN) * Math.min(1, dt * 7); onB += ((d.ai !== 'npc' ? 1 : 0) - onB) * Math.min(1, dt * 7);
  phong(p / 1000, dt, ph, G.run && G.chay && t > 0 ? 0.5 + 0.5 * Math.min(1, d.en) : 0.2, x0, x1); if (ambi > 0.6 && G.run && G.chay && Math.random() < dt * 1.3) no(ngau(380, 720), ngau(40, 190), 22, MAU[Math.floor(ngau(0, 4))], { v: 210, g: 130, z: 1.7, r: 0.45 });
  if (!G.npcV) G.npcV = G.npc.map((n) => (n.ai === 'chung' ? Object.create(n, { st: { get() { return this.nst || 0; } } }) : n)); lan(G.npcV, XN, t, G.nsang, false, p, onN, ph); lan(G.ban, XB, t, G.sang, true, p, onB, ph); veHat(dt);
  // thanh kéo co
  keoV += (G.keo - keoV) * Math.min(1, dt * 8); const X = 380, L = W - 760, yb = V - 25, m = L * keoV / 100; g.fillStyle = '#241a3a'; g.beginPath(); g.roundRect(X - 5, yb - 13, L + 10, 26, 13); g.fill(); g.save(); g.beginPath(); g.roundRect(X, yb - 8, L, 16, 8); g.clip(); g.fillStyle = '#f0707a'; g.fillRect(X, yb - 8, L, 16); g.fillStyle = '#4fc3b0'; g.fillRect(X + L - m, yb - 8, m, 16); g.fillStyle = '#ffffff40'; g.fillRect(X, yb - 7, L, 5); g.restore(); { const z = 46 + Math.max(0, 1 - (ph % 1) * 3) * 7; g.save(); g.translate(X + L - m, yb); g.rotate(p / 1600); g.drawImage(HINH.sao, -z / 2 - 3, -z / 2 - 3, z + 6, z + 6); g.restore(); g.fillStyle = keoV >= 50 ? '#4fc3b0' : '#f0707a'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(X + L - m, yb, 9, 0, 7); g.fill(); g.stroke(); }
  chu(D.npc.ten, X + 26, yb - 25, 14, '#ffc4c8'); chu('Bạn', X + L - 20, yb - 25, 14, '#b9f2e6');
  // chữ giữa màn hình
  diemV += (G.diem - diemV) * Math.min(1, dt * 12); chu(Math.round(diemV).toLocaleString('vi-VN'), W / 2, 92, 19, '#fff'); const v = G.doi ? (p - G.doi) / 1500 : 9, s = d.ai === 'npc' ? `${D.npc.ten} hát` : d.ai === 'ban' ? 'Tới lượt bạn!' : 'Cùng hát nào!', mc = d.ai === 'npc' ? '#ffb4ba' : d.ai === 'ban' ? '#8ff0dc' : '#ffd76a'; if (v < 1 && t > -3) chu(s, W / 2, 176, 34, mc, nay(Math.min(1, v * 4)), v > 0.8 ? (1 - v) * 5 : 1); chu(s, W / 2, 66, 15, mc);
  const u = G.chu && (p - G.chu.t) / 620; if (G.chu && u < 1 && !(v < 1)) { chu(G.chu.s, W / 2, 178 - u * 8, 32, G.chu.c, nay(Math.min(1, u * 6)), u > 0.7 ? (1 - u) / 0.3 : 1); if (G.chu.e !== undefined && Math.abs(G.chu.e) > 0.045) chu(G.chu.e < 0 ? 'hơi sớm' : 'hơi trễ', W / 2, 204 - u * 8, 14, '#fff', 1, 1 - u); }
  if (G.combo > 4) { const c = Math.min(1, u * 5 || 0); chu(G.combo, W / 2, 132, 38, G.combo >= 50 ? '#ffd34d' : '#fff', 1 + 0.2 * (1 - c)); } if (G.moc) { const c = (p - G.moc.t) / 1200; if (c < 1) chu(`${G.moc.n} combo!`, W / 2, 232 - c * 26, 40, '#ffd34d', nay(Math.min(1, c * 5)), c > 0.7 ? (1 - c) / 0.3 : 1); }
  g.fillStyle = '#00000040'; g.fillRect(x0, 0, x1 - x0, 5); g.fillStyle = '#ffc94d'; g.fillRect(x0, 0, (x1 - x0) * clampTo(t / G.het, 0, 1), 5); if (t < 0 && t > -3) { const q = Math.ceil(-t), f = q + t; chu(q, W / 2, 250, 96, '#fff', nay(Math.min(1, f * 4)), f > 0.8 ? (1 - f) * 5 : 1); }
  doiHat(p / 1000, dt, t, ph);
}
/* ---- Đội hát: nhân vật chính hát, các bạn khác nhảy phụ hoạ ---- */
function doiHat(T, dt, t, ph) {
  const vui = G && G.run, now = performance.now(), en = t === null ? 0.35 : 0.65; if (t === null || !vui) ph = T * 1.6;
  doi_.forEach((q, i) => { let act = 'nhac', o = {}, u = 1;
    if (i === 0) { if (vui && G.hat && t < G.hat.z && t > 0) { const l = G.hat.l; act = 'dua'; o = { hand: [92, 24, 146, 92][l], vui: true }; if (l === 0) q.dir = -1; if (l === 3) q.dir = 1; } else if (G && !G.chay && G.kq) act = G.kq === 'thua' ? 'happy' : G.kq === 'thang' ? 'tired' : 'nhac'; else if (G && G.ngac > now) { act = 'chocma'; u = 0.2; } else if (G && G.mung > now) act = 'happy'; }
    else { q.dir = i % 2 ? 1 : -1; if (G && G.mung > now) act = 'happy'; else if (G && !G.chay) act = 'happy'; }
    q.art.pose(act, T, act === 'dua' && !!(Math.floor(T * 9) % 3), { u, dist: 0, vy: 0, swing: 0, lookX: 0, lookY: 0, env: { x: 0, y: 0, rot: 0 }, gr: { ph, en }, style: (Math.floor(ph / 16) + i * 2) % 5, ...o }); const j = act === 'happy' ? -Math.abs(Math.sin(T * 7)) * 12 : 0; q.box.style.transform = `translate(${q.x}px, ${q.y + j}px) scale(${q.z}) scaleX(${q.dir})`; });
}
let doi_ = [];
async function ket() {
  G.chay = false; G.tai = G.het; dung(); const [a, b, c, d] = G.dem, tong = a + b + c + d || 1, ty = (a + b * 0.75 + c * 0.35) / tong * 100, hang = ty >= 97 && !d ? 'SS' : ty >= 92 ? 'S' : ty >= 82 ? 'A' : ty >= 68 ? 'B' : ty >= 45 ? 'C' : 'D', thang = G.keo >= 50; G.kq = thang ? 'thang' : 'thua'; $('hang').textContent = hang; $('xt').textContent = thang ? (G.keo > 88 ? 'Bạn thắng áp đảo!' : 'Bạn thắng!') : G.keo < 12 ? `${D.npc.ten} thắng áp đảo!` : `${D.npc.ten} thắng!`; $('xb').textContent = `${bai.name}, ${MUC[muc].ten}`; const G0 = G;
  $('kq').replaceChildren(...[['Điểm', G.diem.toLocaleString('vi-VN')], ['Chính xác', ty.toFixed(1) + '%'], ['Combo dài nhất', G.max], ['Tuyệt / Tốt / Tạm / Trượt', G.dem.join(' / ')]].flatMap(([x, y]) => { const s = document.createElement('span'), q = document.createElement('b'); s.textContent = x; q.textContent = y; return [s, q]; })); $('sao').textContent = '';
  const l = [...G.lech].sort((x, y) => x - y), m = l.length ? Math.round(l[l.length >> 1] * 1000) : 0, nen = l.length >= 20 && Math.abs(m) >= 12; $('xl').textContent = nen ? `Bạn bấm lệch trung bình ${m > 0 ? 'trễ' : 'sớm'} ${Math.abs(m)} ms.` : ''; if (nen) { const q = document.createElement('button'); q.className = 'phu'; q.style.cssText = 'padding:4px 10px;margin-left:8px'; q.textContent = 'Chỉnh giúp'; q.onclick = () => { datTre(tre + m); q.textContent = 'Đã chỉnh'; q.disabled = true; }; $('xl').append(q); }
  if (thang) for (let i = 0; i < 5; i++) setTimeout(() => { if (G === G0) no(ngau(300, 800), ngau(80, 260), 34, MAU[i % 4], { v: 320, g: 160, z: 1.9 }); }, i * 330);
  setTimeout(() => { if (G !== G0) return; $('xong').hidden = false; $('xong').querySelector('.to').focus(); }, 900); const r = await chibiNhip.xong({ id: bai.id, muc, diem: G.diem, ty, hang, max: G.max, not: tong, thang }); if (r && G === G0) { D.ky = r.ky; $('sao').textContent = [r.sao ? `+${r.sao} ★` : '', r.moi ? 'Kỷ lục mới!' : ''].filter(Boolean).join('   '); }
}

/* ---- Đo độ trễ ---- */
let doi = null; function doTre() { ctx = ctx || new AudioContext({ latencyHint: 'interactive' }); ctx.resume(); if (!vol) { loa(); } vol.gain.value = D.cfg.amNhac; $('dot').hidden = false; $('go').textContent = '0/16'; doi = { t0: ctx.currentTime + 0.8, l: [] }; for (let i = 0; i < 60; i++) { const o = ctx.createOscillator(), a = ctx.createGain(), t = doi.t0 + i * 0.6; o.frequency.value = i % 4 ? 900 : 1300; a.gain.setValueAtTime(0.4, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.connect(a).connect(vol); o.start(t); o.stop(t + 0.08); (doi.o = doi.o || []).push(o); } $('do').blur(); }
function goDo(p) { const o = ctx.getOutputTimestamp(), now = o && o.performanceTime > 0 ? o.contextTime + (p - o.performanceTime) / 1000 : ctx.currentTime - (ctx.outputLatency || 0) + (p - performance.now()) / 1000, q = (now - doi.t0) / 0.6; if (q < -0.4) return; doi.l.push((q - Math.round(q)) * 0.6); $('go').textContent = `${Math.min(16, doi.l.length)}/16`; $('go').classList.add('n'); setTimeout(() => $('go').classList.remove('n'), 90); if (doi.l.length >= 16) { const l = doi.l.slice(4).sort((a, b) => a - b), m = l[l.length >> 1]; datTre(Math.round(m * 1000)); thoiDo(); $('tin').textContent = `Đã đo: ${tre} ms`; } }
function thoiDo() { if (doi) for (const o of doi.o) { try { o.stop(); } catch {} } doi = null; $('dot').hidden = true; }
function datTre(v) { tre = clampTo(Math.round(v / 5) * 5, -150, 350); $('tre').value = tre; $('treo').textContent = tre + ' ms'; chibiNhip.tre(tre); }

/* ---- Bảng chọn ---- */
function list() { $('ds').replaceChildren(...(D.songs.length ? D.songs.map((s) => { const b = document.createElement('button'); const ky = D.ky && D.ky[s.id] && D.ky[s.id][muc]; b.append(Object.assign(document.createElement('span'), { textContent: s.name })); if (ky) b.append(Object.assign(document.createElement('i'), { textContent: `${ky.hang}  ${ky.ty.toFixed(1)}%` })); b.title = s.name; b.className = s === bai ? 'on' : ''; b.onclick = () => { bai = s; list(); }; b.ondblclick = vao; return b; }) : [Object.assign(document.createElement('p'), { textContent: 'Chưa có bài nào. Bỏ file mp3 vào thư mục nhac rồi mở lại cửa sổ này.' })])); $('vao').disabled = !bai; const o = $('ds').querySelector('.on'); if (o) o.scrollIntoView({ block: 'nearest' }); $('muc').replaceChildren(...Object.entries(MUC).map(([k, m]) => { const b = document.createElement('button'); b.textContent = m.ten; b.className = k === muc ? 'on' : ''; b.onclick = () => { muc = k; list(); }; return b; })); }
(async () => {
  D = await chibiNhip.load(); bai = D.songs[0] || null; tre = D.cfg.nhipTre || 0; $('tre').value = tre; $('treo').textContent = tre + ' ms'; list(); ITEMS.nap(D.tu || []); const n = D.doi.length; for (const [i, c] of D.doi.entries()) { const art = c.id === 'lunette' ? createLunette() : c.id === 'mai' ? createMai() : createLinhNhi(), box = document.createElement('div'); art.wear(c.wear || {}); art.setHeight(300); box.append(art.el); $('npc').prepend(box); doi_.push({ art, box, dir: 1, x: i ? (i % 2 ? -1 : 1) * 118 : 0, y: i ? -10 : 4, z: i ? 0.6 : 0.84 }); } if (n === 2) doi_[0].x = 34, doi_[1].x = -104;
  $('vao').onclick = vao; $('tre').oninput = () => datTre(+$('tre').value); $('do').onclick = doTre; $('dthoi').onclick = thoiDo; for (const b of document.querySelectorAll('[data-g]')) b.onclick = () => ({ tiep, lai: bat, ve }[b.dataset.g])(); requestAnimationFrame(khung);
})();
