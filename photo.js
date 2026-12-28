// Phòng chụp ảnh: kéo thả nhân vật và hình dán trên phông, rồi xuất ra ảnh PNG
const W = 1240, V = 640, LINE = '#33304a', SCALE = 2.5; // SCALE: ảnh xuất ra lớn gấp mấy lần khung
const RATIO = [['ngang', 'Ngang', 1138], ['vuong', 'Vuông', 640], ['doc', 'Dọc', 512]], EDGE = 24, STRIP = 74; // viền và phần chữ của khung ảnh lấy liền
// tên, tư thế, tham số cho khung xương
const DANG = [
  ['dung', 'Đứng', 'idle'], ['vui', 'Vẫy tay', 'happy'], ['mua', 'Nhảy múa', 'dance'], ['dap', 'Đập tay', 'hifive', { side: true }], ['quy', 'Ngồi quỳ', 'kneel'], ['ngoi', 'Ngồi bệt', 'sit'], ['tra', 'Uống trà', 'tea', { side: true, mode: 'idle', hold: 'cup' }],
  ['quat', 'Múa quạt', 'muaquat', { npc: 'linhnhi', u: 1 }], ['phung', 'Phụng phịu', 'phung'], ['cuoi', 'Cười lăn', 'culet'], ['banh', 'Tung bánh', 'tungbanh', { npc: 'mai', u: 4.4 }], ['bay', 'Bay lượn', 'glide', { npc: 'lunette', side: true }], ['doc', 'Đọc sách', 'read'], ['ngon', 'Ăn ngon', 'yum'], ['qua', 'Đưa tay mời', 'offer'], ['om', 'Ôm', 'hug', { side: true }], ['di', 'Đi dạo', 'walk', { side: true }], ['ngu', 'Ngủ', 'sleep'], ['vuon', 'Vươn vai', 'stretch', { u: 1.2 }],
  ['sung', 'Giơ súng', 'aimgun', { side: true, hold: 'gun' }], ['hang', 'Vẫy cờ trắng', 'giveup', { hold: 'flag' }], ['doi', 'Quay lưng', 'watch', { back: true }]
];
const star5 = (r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.48 : r; return `${i ? 'L' : 'M'}${(Math.cos(a) * k).toFixed(1)} ${(Math.sin(a) * k).toFixed(1)}`; }).join('') + 'Z';
const DAN = { // hình dán, tâm ở (0, 0), nằm trong ô 100 x 100
  tim: '<path d="M0 38 Q-46 6 -38 -20 Q-24 -46 0 -20 Q24 -46 38 -20 Q46 6 0 38Z" fill="#ff5f7e"/><path d="M-26 -14 q4 -12 14 -10" stroke="#fff"/>', sao: `<path d="${star5(44)}" fill="#ffd34d"/>`,
  hoa: `${[0, 72, 144, 216, 288].map((k) => `<path d="M0 -4 Q-22 -26 -8 -42 L0 -36 L8 -42 Q22 -26 0 -4Z" fill="#ffaec4" transform="rotate(${k})"/>`).join('')}<circle r="8" fill="#ffd34d"/>`,
  lap: '<path d="M0 -44 Q5 -5 44 0 Q5 5 0 44 Q-5 5 -44 0 Q-5 -5 0 -44Z" fill="#fff6c2"/>', nhac: '<path d="M-14 24 V-32 L30 -42 V14" stroke-width="7"/><ellipse cx="-25" cy="26" rx="14" ry="10" fill="#6f7fe0"/><ellipse cx="19" cy="16" rx="14" ry="10" fill="#6f7fe0"/>',
  no: '<path d="M0 0 Q-46 -36 -44 0 Q-46 36 0 0Z M0 0 Q46 -36 44 0 Q46 36 0 0Z" fill="#ff8fa8"/><path d="M-4 6 L-18 40 M4 6 L18 40" stroke-width="6"/><circle r="10" fill="#ff5f7e"/>', may: '<path d="M-28 22 Q-48 20 -44 2 Q-36 -14 -20 -8 Q-10 -34 14 -24 Q30 -22 30 -6 Q48 -4 44 12 Q40 24 28 22Z" fill="#fff"/>',
  den: '<path d="M0 -42 V-28 M-12 -27 H12 M-12 22 H12 M0 22 V42"/><path d="M-13 -26 Q-34 -2 -13 21 H13 Q34 -2 13 -26Z" fill="#e5483f"/><path d="M-5 -25 Q-14 -2 -5 20 M5 -25 Q14 -2 5 20" stroke="#8c2230" stroke-width="2.600"/>', bong: '<path d="M0 26 Q-34 8 -32 -14 Q-28 -44 0 -44 Q28 -44 32 -14 Q34 8 0 26Z" fill="#7fc6ee"/><path d="M-5 27 H5 L0 21Z" fill="#7fc6ee"/><path d="M0 28 q-9 8 0 18 M-17 -26 q4 -8 11 -9" stroke-width="3"/>',
  buom: '<path d="M0 -4 Q-44 -46 -42 -10 Q-40 6 0 6 Q-36 10 -26 32 Q-10 40 0 8 Q10 40 26 32 Q36 10 0 6 Q40 6 42 -10 Q44 -46 0 -4Z" fill="#a9bfe0"/><path d="M0 -8 V24 M0 -8 q-6 -14 -14 -16 M0 -8 q6 -14 14 -16"/>', giay: '<path d="M-34 34 L-14 -20 L18 12Z" fill="#ffd34d"/><path d="M-26 14 L-4 24 M-8 -20 q4 -16 -6 -22 M8 -8 q8 -20 24 -22 M18 4 q14 -4 24 8" /><circle cx="20" cy="-34" r="4" fill="#ff5f7e"/><circle cx="38" cy="-6" r="4" fill="#7fc6ee"/><circle cx="2" cy="-38" r="3.500" fill="#8fce8a"/>', noi: ''
};
const esc = (s) => String(s).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
function wrapText(s, n = 17) { const out = ['']; for (const w of String(s).trim().split(/\s+/)) { const l = out[out.length - 1]; if (l && (l + ' ' + w).length > n) out.push(w); else out[out.length - 1] = l ? l + ' ' + w : w; } return out.slice(0, 4); }
function talkArt(s) { const l = wrapText(s || '...'), w = Math.max(76, Math.max(...l.map((k) => k.length)) * 12.4 + 34), h = l.length * 26 + 24, x = -w / 2, y = -h / 2 - 8; return { w, h: h + 24, svg: `<path d="M${x + 16} ${y} H${x + w - 16} Q${x + w} ${y} ${x + w} ${y + 16} V${y + h - 16} Q${x + w} ${y + h} ${x + w - 16} ${y + h} H8 L-10 ${y + h + 20} L-14 ${y + h} H${x + 16} Q${x} ${y + h} ${x} ${y + h - 16} V${y + 16} Q${x} ${y} ${x + 16} ${y}Z" fill="#fff"/><g font-family="Segoe UI, sans-serif" font-size="20" font-weight="700" fill="#3b2c33" stroke="none" text-anchor="middle">${l.map((k, i) => `<text y="${y + 33 + i * 26}">${esc(k)}</text>`).join('')}</g>` }; }
const wrapSvg = (body, vb, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" stroke="${LINE}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none">${body}</svg>`;
const el = (tag, attrs = {}, body = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) if (k === 'on') e.addEventListener(...v); else if (v !== false && v !== undefined) e.setAttribute(k, v); if (body) e.textContent = body; return e; };
const S = { bg: 'dao', ratio: 'ngang', frame: true, hold: false, note: '', noteSet: false, objs: [], sel: null, all: [], have: [], k: 1, last: null };
const sceneOf = () => SCENES.find((s) => s.id === S.bg), widthOf = () => RATIO.find((r) => r[0] === S.ratio)[2], cropX = () => (W - widthOf()) / 2, today = () => { const d = new Date(); return [d.getDate(), d.getMonth() + 1, d.getFullYear()].map((n) => String(n).padStart(2, '0')).join('/'); };

/* ---------- Vật trên khung ---------- */
async function addChar(id) {
  const c = await chibi.char(id); if (S.objs.some((o) => o.id === id)) return;
  const art = id === 'lunette' ? createLunette() : id === 'mai' ? createMai() : id === 'linhnhi' || !c.images.length ? createLinhNhi() : await createImageArt(c.images) || createLinhNhi(); if (S.objs.some((o) => o.id === id)) return;
  const n = S.objs.filter((o) => o.kind === 'npc').length, x = W / 2 + [-90, 90, -260, 260, 0][n % 5] + (n > 4 ? rand(-60, 60) : 0), e = el('div', { class: 'obj' }); art.setHeight(300);
  Object.assign(art.el.style, art.isImage ? { left: '0px', top: '0px' } : { left: '-130px', top: '-290px', marginBottom: '0' }); e.append(art.el); $('objs').append(e);
  const o = { kind: 'npc', id, label: c.label, art, el: e, x, y: n > 2 ? 540 : 580, s: 1, rot: 0, dir: x > W / 2 ? -1 : 1, dang: 'dung', side: false, wear: { ...c.wear }, t: rand(0, 5), dist: 0 };
  if (art.wear) art.wear(o.wear); if (art.gun) art.gun(`<g transform="scale(1.4)">${gunOf({ id })}</g>`); S.objs.push(o); S.sel = o; autoNote(); ui();
}
function addSticker(id) {
  const e = el('div', { class: 'obj' }), o = { kind: 'dan', id, el: e, x: W / 2 + rand(-160, 160), y: id === 'noi' ? 190 : rand(110, 260), s: id === 'noi' ? 1 : 0.8, rot: 0, dir: 1, text: id === 'noi' ? 'Cười lên nào!' : '' }; $('objs').append(e); S.objs.push(o); S.sel = o; paintSticker(o); ui();
}
function paintSticker(o) { const t = o.id === 'noi' ? talkArt(o.text) : { w: 104, h: 104, svg: DAN[o.id] }; o.w = t.w + 8; o.h = t.h + 8; o.svg = wrapSvg(t.svg, `${-o.w / 2} ${-o.h / 2} ${o.w} ${o.h}`, o.w, o.h); o.el.innerHTML = o.svg; Object.assign(o.el.firstChild.style, { left: -o.w / 2 + 'px', top: -o.h / 2 + 'px' }); }
function removeObj(o) { o.el.remove(); S.objs = S.objs.filter((k) => k !== o); if (S.sel === o) S.sel = null; autoNote(); ui(); }
function autoNote() { if (S.noteSet) return; const l = S.objs.filter((o) => o.kind === 'npc').map((o) => o.label); S.note = l.join(', ').replace(/, ([^,]*)$/, ' và $1').slice(0, 46); $('note').value = S.note; }
const order = () => [...S.objs].sort((a, b) => (a.kind === 'dan') - (b.kind === 'dan') || (a.kind === 'npc' ? a.y - b.y : 0)); // ai đứng thấp hơn thì ở phía trước
function bounds(o) { if (o.kind === 'dan') return [-o.w / 2, -o.h / 2, o.w / 2, o.h / 2]; if (o.art.isImage) { const q = o.art.size(); return [-q.w / 2, -q.h, q.w / 2, 4]; } return [-88, ['kneel', 'sit', 'sleep', 'tea', 'read'].includes(poseOf(o)[2]) ? -262 : -292, 88, 6]; }
const local = (o, x, y) => { const a = -o.rot * Math.PI / 180, dx = x - o.x, dy = y - o.y; return [(dx * Math.cos(a) - dy * Math.sin(a)) / o.s, (dx * Math.sin(a) + dy * Math.cos(a)) / o.s]; };
const poseOf = (o) => DANG.find((d) => d[0] === o.dang) || DANG[0];
function stepObj(o, dt) {
  if (o.kind === 'npc') {
    const [, , st, c = {}] = poseOf(o); if (!S.hold) { o.t += dt; if (st === 'walk') o.dist += 70 * dt; }
    if (!S.hold || !o.drawn) { o.art.pose(st, o.t, false, { u: o.t, dist: o.dist, vy: 0, swing: 0, lookX: 0, lookY: 0, env: { x: o.x * o.dir, y: o.y, rot: 0 }, back: false, ...c, side: c.back ? false : o.side, belt: st === 'aimgun', move: st === 'walk' }); o.hop = st === 'happy' || st === 'yum' ? Math.abs(Math.sin(o.t * 7)) * 15 : 0; o.drawn = true; }
  }
  o.el.style.transform = tf(o);
}
const mirror = (o) => o.dir * (o.kind === 'npc' && o.art.isImage && cfg.anhNhinSangTrai ? -1 : 1);
const tf = (o) => `translate(${o.x}px, ${o.y - (o.hop || 0) * o.s}px) rotate(${o.rot}deg) scale(${o.s * mirror(o)}, ${o.s})`;

/* ---------- Khung xem ---------- */
function layout() {
  const r = $('room').getBoundingClientRect(), w = widthOf(), fw = S.frame ? EDGE * 2 : 0, fh = S.frame ? EDGE + STRIP : 0, k = S.k = Math.min((r.width - 36) / (w + fw), (r.height - 36) / (V + fh)), c = $('card'), s = $('shot'), e = S.frame ? EDGE * k : 0;
  c.classList.toggle('framed', S.frame); Object.assign(c.style, { width: (w + fw) * k + 'px', height: (V + fh) * k + 'px' }); Object.assign(s.style, { left: e + 'px', top: e + 'px', width: w * k + 'px', height: V * k + 'px' }); s.classList.toggle('clear', !sceneOf().art);
  $('world').style.transform = `scale(${k}) translate(${-cropX()}px, 0)`; for (const [id, side] of [['cap', 'left'], ['date', 'right']]) { const q = $(id); q.style.display = S.frame ? '' : 'none'; Object.assign(q.style, { [side]: e + 4 * k + 'px', top: (EDGE + V + 20) * k + 'px', fontSize: 25 * k + 'px', lineHeight: 34 * k + 'px' }); }
  $('cap').style.maxWidth = (w - 170) * k + 'px'; $('cap').textContent = S.note; $('date').textContent = today();
}
function setBg() { const e = $('bg'); e.innerHTML = sceneOf().art; layout(); }
function drawSel() { const o = S.sel, e = $('sel'); if (!o) { e.style.display = 'none'; return; } const b = bounds(o), p = 8 / o.s; Object.assign(e.style, { display: 'block', width: (b[2] - b[0] + p * 2) * o.s + 'px', height: (b[3] - b[1] + p * 2) * o.s + 'px', transformOrigin: '0 0', transform: `translate(${o.x}px, ${o.y}px) rotate(${o.rot}deg) translate(${(b[0] - p) * o.s}px, ${(b[1] - p) * o.s}px)` }); }

/* ---------- Bảng bên phải ---------- */
function ui() {
  $('who').replaceChildren(...S.all.map((c) => { const o = S.objs.find((k) => k.id === c.id && k.kind === 'npc'); return el('button', { class: o ? 'on' : false, 'aria-pressed': !!o, on: ['click', () => (o ? removeObj(o) : addChar(c.id))] }, c.label); }));
  for (const b of $('bgs').children) b.classList.toggle('on', b.dataset.id === S.bg); for (const b of $('ratio').children) b.classList.toggle('on', b.dataset.id === S.ratio);
  const o = S.sel, box = $('edit'); box.replaceChildren(); if (!o) { box.append(el('p', { class: 'tip', style: 'margin-top:12px' }, 'Bấm vào một NPC hay hình dán để chỉnh.')); layout(); return; }
  const slider = (name, min, max, step, val, fmt, fn) => { const r = el('div', { class: 'row' }), i = el('input', { type: 'range', min, max, step, 'aria-label': name }), t = el('output', {}, fmt(val)); i.value = val; i.oninput = () => { fn(+i.value); t.textContent = fmt(+i.value); }; r.append(el('span', {}, name), i, t); return r; };
  if (o.kind === 'npc') {
    const c = el('div', { class: 'chips' }); c.append(...DANG.filter((d) => (!(d[3] && d[3].npc) || (d[3].npc === o.id && S.bac[o.id] >= 2)) && !(o.art.isImage && ['doi', 'hang', 'sung', 'tra'].includes(d[0]))).map((d) => el('button', { class: d[0] === o.dang ? 'on' : false, on: ['click', () => { o.dang = d[0]; o.side = !!(d[3] && d[3].side); o.t = d[2] === 'stretch' ? 1.2 : 1; o.drawn = false; ui(); }] }, d[1]))); box.append(el('h2', {}, `Dáng của ${o.label}`), c);
  } else { box.append(el('h2', {}, o.id === 'noi' ? 'Bong bóng thoại' : 'Hình dán đang chọn')); if (o.id === 'noi') { const i = el('input', { type: 'text', maxlength: 60, 'aria-label': 'Lời thoại' }); i.value = o.text; i.oninput = () => { o.text = i.value; paintSticker(o); }; box.append(i); } }
  const t = el('div', { class: 'chips', style: 'margin-top:9px' }); if (o.id !== 'noi') t.append(el('button', { on: ['click', () => { o.dir *= -1; o.drawn = false; }] }, 'Lật hướng')); if (o.kind === 'npc' && !o.art.isImage && !(poseOf(o)[3] || {}).back) t.append(el('button', { class: o.side ? 'on' : false, on: ['click', () => { o.side = !o.side; o.drawn = false; ui(); }] }, 'Nhìn nghiêng')); t.append(el('button', { on: ['click', () => removeObj(o)] }, o.kind === 'npc' ? 'Cho ra ngoài' : 'Xoá')); box.append(t);
  box.append(S.size = slider('Cỡ', 0.4, 2, 0.02, o.s, (v) => Math.round(v * 100) + '%', (v) => { o.s = v; }), slider('Nghiêng', -45, 45, 1, o.rot, (v) => v + '°', (v) => { o.rot = v; }));
  if (o.kind === 'npc' && o.art.wear) { // đồ mặc chỉ trong ảnh, không đổi đồ đang mặc ngoài màn hình
    const f = el('div', { class: 'fit' }); for (const [slot, name] of Object.entries(ITEMS.SLOTS)) { const s = el('select', { 'aria-label': name }); s.append(el('option', { value: '' }, 'Không'), ...[...S.have, ...(S.own[o.id] || [])].filter((k) => ITEMS.WEAR[k] && ITEMS.WEAR[k].slot === slot).map((k) => el('option', { value: k }, ITEMS.WEAR[k].name))); s.value = o.wear[slot] || ''; s.onchange = () => { if (s.value) o.wear[slot] = s.value; else delete o.wear[slot]; o.art.wear(o.wear); o.drawn = false; }; f.append(el('span', {}, name), s); } box.append(el('h2', {}, 'Đồ mặc trong ảnh'), f);
  }
  layout();
}

/* ---------- Chuột ---------- */
let drag = null;
const at = (e) => { const r = $('shot').getBoundingClientRect(); return [(e.clientX - r.left) / S.k + cropX(), (e.clientY - r.top) / S.k]; };
const hitAt = (x, y) => order().reverse().find((o) => { const [a, b] = local(o, x, y), q = bounds(o), m = o.kind === 'npc' ? 14 : 0; return a > q[0] + m && a < q[2] - m && b > q[1] && b < q[3]; });
$('shot').addEventListener('pointerdown', (e) => { if (e.button) return; const [x, y] = at(e), o = hitAt(x, y); if (o !== S.sel) { S.sel = o || null; ui(); } if (o) { drag = { o, dx: o.x - x, dy: o.y - y }; $('shot').setPointerCapture(e.pointerId); $('shot').style.cursor = 'grabbing'; } if (document.activeElement) document.activeElement.blur(); });
$('shot').addEventListener('pointermove', (e) => { const [x, y] = at(e); if (!drag) { $('shot').style.cursor = hitAt(x, y) ? 'grab' : ''; return; } const o = drag.o, c = cropX(); o.x = clampTo(x + drag.dx, c - 40, W - c + 40); o.y = clampTo(y + drag.dy, 20, o.kind === 'npc' ? V + 260 : V); });
for (const n of ['pointerup', 'pointercancel']) $('shot').addEventListener(n, () => { drag = null; $('shot').style.cursor = ''; });
$('shot').addEventListener('wheel', (e) => { const o = hitAt(...at(e)) || S.sel; if (!o) return; e.preventDefault(); if (o !== S.sel) { S.sel = o; ui(); } o.s = clampTo(o.s * (e.deltaY < 0 ? 1.06 : 1 / 1.06), 0.4, 2); const i = S.size && S.size.querySelector('input'); if (i) { i.value = o.s; S.size.querySelector('output').textContent = Math.round(o.s * 100) + '%'; } }, { passive: false });
addEventListener('keydown', (e) => { if (/INPUT|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; const o = S.sel; if (!o) return; if (e.key === 'Delete') removeObj(o); else if (e.key === 'Escape') { S.sel = null; ui(); } });

/* ---------- Xuất ảnh ---------- */
const toImg = (s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Không dựng được hình')); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
async function layer(o) { // chụp lại đúng dáng đang thấy; trả về hàm vẽ
  const t = { x: o.x, y: o.y - (o.hop || 0) * o.s, rot: o.rot, s: o.s, m: mirror(o) }; let put;
  if (o.kind === 'dan') { const i = await toImg(o.svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${o.w * 4}" height="${o.h * 4}"`)); put = (g) => g.drawImage(i, -o.w / 2, -o.h / 2, o.w, o.h); }
  else if (o.art.isImage) { const e = [...o.art.el.children].find((k) => k.style.display !== 'none'), q = o.art.size(); put = (g) => g.drawImage(e, -q.w / 2, -q.h, q.w, q.h); }
  else { const c = o.art.el.cloneNode(true); c.removeAttribute('style'); c.setAttribute('viewBox', '-170 -170 600 500'); c.setAttribute('width', 2400); c.setAttribute('height', 2000); const i = await toImg(new XMLSerializer().serializeToString(c)); put = (g) => g.drawImage(i, -300, -460, 600, 500); }
  return (g) => { g.save(); g.translate(t.x, t.y); g.rotate(t.rot * Math.PI / 180); g.scale(t.s * t.m, t.s); put(g); g.restore(); };
}
async function render() {
  const list = order(), w = widthOf(), fr = S.frame, e = fr ? EDGE : 0, c = document.createElement('canvas'), art = sceneOf().art, note = S.note, was = S.hold; S.hold = true;
  try {
    const [bg, ...ls] = await Promise.all([art ? toImg(art.replace('width="1240" height="640"', `width="${W * SCALE}" height="${V * SCALE}"`)) : null, ...list.map(layer)]);
    c.width = Math.round((w + e * 2) * SCALE); c.height = Math.round((V + (fr ? EDGE + STRIP : 0)) * SCALE); const g = c.getContext('2d'); g.scale(SCALE, SCALE); g.imageSmoothingQuality = 'high';
    if (fr) { g.fillStyle = '#fffdf8'; g.fillRect(0, 0, w + e * 2, V + EDGE + STRIP); if (!art) g.clearRect(e, e, w, V); }
    g.save(); g.beginPath(); g.rect(e, e, w, V); g.clip(); g.translate(e - cropX(), e); if (bg) g.drawImage(bg, 0, 0, W, V); for (const f of ls) f(g); g.restore();
    if (fr) { g.fillStyle = '#4a3a40'; g.font = '600 25px "Segoe UI", system-ui, sans-serif'; g.textBaseline = 'middle'; const y = EDGE + V + 37; let s = note; while (s && g.measureText(s).width > w - 170) s = s.slice(0, -1); if (s !== note) s = s.slice(0, -1).trimEnd() + '…'; g.fillText(s, e + 4, y); g.textAlign = 'right'; g.fillText(today(), e + w - 4, y); }
    return new Uint8Array(await (await new Promise((ok) => c.toBlob(ok, 'image/png'))).arrayBuffer());
  } finally { S.hold = was; }
}
let toastTimer = 0;
function tell(s, more) { const t = $('toast'); t.firstElementChild.textContent = s; for (const id of ['dir', 'copy']) $(id).style.display = more ? '' : 'none'; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), more ? 7000 : 2500); }
$('snap').onclick = async () => {
  const b = $('snap'); if (b.disabled) return; b.disabled = true; const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); gunSound('load');
  try { const png = await render(), r = await chibiPhoto.save(png); if (r.error) tell(r.error); else { S.last = png; tell('Đã lưu ảnh', true); } } catch (e) { console.error(e); tell('Chụp chưa được, bạn thử lại nha'); } b.disabled = false;
};
$('dir').onclick = () => chibiPhoto.dir(); $('copy').onclick = async () => { if (S.last) tell(await chibiPhoto.copy(S.last) ? 'Đã chép, dán vào đâu cũng được' : 'Chép chưa được'); };

/* ---------- Khởi động ---------- */
(async () => {
  ITEMS.nap(await chibi.fits()); const d = await chibiPhoto.load(); cfg = d.cfg; S.all = d.all; S.have = d.have; S.own = d.own; S.bac = d.bac; chibi.onConfig((c) => { cfg = c; });
  $('bgs').append(...SCENES.map((s) => { const b = el('button', { title: s.name, 'aria-label': s.name, 'data-id': s.id, class: s.art ? false : 'none', on: ['click', () => { S.bg = s.id; setBg(); ui(); }] }); if (s.art) b.style.backgroundImage = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(s.art).replace(/'/g, '%27')}")`; return b; }));
  $('ratio').append(...RATIO.map(([id, name]) => el('button', { 'data-id': id, on: ['click', () => { const was = widthOf(); S.ratio = id; const w = widthOf(); for (const o of S.objs) o.x = W / 2 + clampTo((o.x - W / 2) * w / was, 80 - w / 2, w / 2 - 80); ui(); }] }, name)));
  $('stk').append(...Object.keys(DAN).map((id) => { const b = el('button', { title: id === 'noi' ? 'Bong bóng thoại' : 'Thêm hình dán', 'aria-label': id === 'noi' ? 'Bong bóng thoại' : 'Hình dán ' + id, on: ['click', () => addSticker(id)] }); const t = id === 'noi' ? talkArt('Abc') : { svg: DAN[id] }; b.innerHTML = wrapSvg(t.svg, '-52 -52 104 104', 34, 34); return b; }));
  $('frame').checked = S.frame; $('frame').onchange = () => { S.frame = $('frame').checked; layout(); }; $('hold').onchange = () => { S.hold = $('hold').checked; }; $('note').oninput = () => { S.note = $('note').value; S.noteSet = true; layout(); };
  addEventListener('resize', layout); setBg(); ui(); for (const id of d.cast) await addChar(id); S.sel = S.objs[0] || null; ui();
  let prev = performance.now(); const loop = (now) => { requestAnimationFrame(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; T += dt; order().forEach((o, i) => { stepObj(o, dt); o.el.style.zIndex = i; }); drawSel(); }; requestAnimationFrame(loop);
})();
