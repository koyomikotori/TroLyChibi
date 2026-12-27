// Đấu súng nút bần: leo hạng 8 trận từ dễ tới khó, ai trúng trước thắng luôn trận đó. Cứ 2 trận có một màn bắn chai.
// first: NPC bắn phát đầu sau bao lâu, gap: cách nhau giữa các phát, acc: tỉ lệ bắn trúng, size/ground: cỡ và chỗ đứng (đơn vị của phông), step: bước né sang bên
const GUN_LV = [
  { first: 2.3, gap: 1.3, acc: 0.5, size: 300, ground: 566, step: 0, stars: 3 },
  { first: 1.85, gap: 1.1, acc: 0.58, size: 285, ground: 558, step: 0, stars: 4 },
  { first: 1.5, gap: 0.95, acc: 0.66, size: 268, ground: 548, step: 50, stars: 6 },
  { first: 1.25, gap: 0.85, acc: 0.74, size: 252, ground: 538, step: 80, stars: 8 },
  { first: 1.05, gap: 0.75, acc: 0.82, size: 238, ground: 530, step: 110, stars: 10 },
  { first: 0.9, gap: 0.65, acc: 0.9, size: 224, ground: 522, step: 140, stars: 14 },
  { first: 0.78, gap: 0.55, acc: 0.94, size: 213, ground: 516, step: 170, stars: 18 },
  { first: 0.66, gap: 0.46, acc: 0.97, size: 203, ground: 511, step: 195, stars: 25 }
];
const GO = '#33304a', GUN_AMMO = 6;
// Súng: gốc toạ độ ở tay cầm, nòng hướng sang phải, miệng nòng ở khoảng (46, -10)
const grip = (c) => `<path d="M-7 14 L-2 -8 H12 L8 15 Q0 19 -7 14Z" fill="${c}"/><path d="M11 -5 q9 9 -1 10" fill="none" stroke-width="3"/>`, cork = '<path d="M42 -15 h6 q4 5 0 10 h-6z" fill="#d9a35c" stroke-width="2.800"/>';
const GUNS = {
  linhnhi: `<path d="M-6 13 q-7 6 -4 15 M-6 13 q0 8 3 14" fill="none" stroke-width="6"/><path d="M-6 13 q-7 6 -4 15 M-6 13 q0 8 3 14" fill="none" stroke="#f2bf4b" stroke-width="2.600"/>${grip('#7c4630')}<path d="M-6 -17 H42 V-4 H12 L-4 -5Z" fill="#c8373c"/><path d="M8 -17 v12 M28 -17 v12" stroke="#f2bf4b" stroke-width="4"/><path d="M14 -11 q4 -4 8 0" fill="none" stroke="#ffd9a0" stroke-width="2.400"/>${cork}<path d="M-3 -17 q-7 -3 -6 -9" fill="none" stroke-width="5"/>`,
  lunette: `${grip('#e9eef8')}<path d="M-6 -16 H40 L43 -13 V-7 L40 -5 H-4Z" fill="#8fb4ea"/><path d="M-2 -11 H38" stroke="#dcebff" stroke-width="2.600"/><path d="M6 -17 q3 -15 16 -14 q-4 7 -9 14z M20 -17 q5 -10 14 -8 q-3 5 -8 8z" fill="#f7efd8" stroke-width="2.800"/>${cork}<path d="M-4 -17 a7 7 0 1 1 -7 -9 a6 6 0 0 0 7 9z" fill="#f2bf4b" stroke-width="2.600"/>`,
  mai: `${grip('#8f2f38')}<path d="M-6 -18 H34 L42 -14 V-7 L34 -4 H-4Z" fill="#3f3843"/><path d="M0 -14 H30" stroke="#e2a83e" stroke-width="3"/><rect x="8" y="-11" width="10" height="6" rx="1.500" fill="#f2bf4b" stroke-width="2"/>${cork}<path d="M-3 -18 l-6 -7" stroke-width="5"/>`,
  ech: `${grip('#f2bf4b')}<path d="M-6 -17 H40 Q46 -10 40 -4 H-4Z" fill="#6fb56a"/><circle cx="2" cy="-20" r="5.500" fill="#fff" stroke-width="2.800"/><circle cx="3.500" cy="-20" r="1.800" fill="${GO}" stroke="none"/><path d="M14 -9 q8 5 18 0" fill="none" stroke-width="2.600"/>${cork}`,
  keo: `${grip('#fff3e6')}<path d="M-6 -17 H41 V-4 H-4Z" fill="#ff9db4"/><path d="M6 -16 l-4 11 M18 -16 l-4 11 M30 -16 l-4 11" stroke="#fff" stroke-width="4"/>${cork}<path d="M-3 -17 l-5 -7" stroke-width="5"/>`,
  dong: `${grip('#5b4a7a')}<path d="M-6 -16 H30 V-4 H-4Z" fill="#c98f3c"/><path d="M30 -19 Q36 -10 30 -1 L42 -5 V-15Z" fill="#e7b65a"/><circle cx="10" cy="-10" r="6" fill="#e7b65a" stroke-width="2.800"/>${cork}`,
  ban: `${grip('#a5603a')}<path d="M-6 -17 H40 V-4 H-4Z" fill="#8fa6bb"/><path d="M37 -20 h6 v18 h-6z" fill="#f2bf4b"/><path d="M0 -12 H32" stroke="#c7d5e2" stroke-width="2.600"/>${cork}<path d="M-3 -17 l-6 -7" stroke-width="5"/>`
};
const gunOf = (p) => GUNS[p.id] || GUNS[['ech', 'keo', 'dong'][[...p.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 3]];
const HAT = `<svg viewBox="${ITEMS.WEAR.mucaoboi.vb}" width="100%" stroke="${GO}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" fill="none">${ITEMS.WEAR.mucaoboi.f}</svg>`;
const SKYS = [ // trưa, hoàng hôn, đêm, đêm trăng đỏ
  { a: '#7cc8ea', b: '#c5e8ee', c: '#fdf1d2', sun: '#fff0a8', m1: '#dba586', m2: '#c67f5b', g: '#e8bd83', r: '#f5d7a3', w: '#6f8aa5', cl: '#ffffff', sh: 0, st: 0, mo: 0, sy: 0 },
  { a: '#6f5a9c', b: '#ee8a72', c: '#ffd585', sun: '#ffe08a', m1: '#b8687a', m2: '#96505f', g: '#d3935f', r: '#eab679', w: '#ffdf8a', cl: '#ffc7a6', sh: 0.14, st: 0.12, mo: 0, sy: 120 },
  { a: '#1f2552', b: '#454586', c: '#8a72a8', sun: '#fff6dc', m1: '#4d4a7c', m2: '#3a3866', g: '#7b6a80', r: '#988399', w: '#ffd970', cl: '#7a78ac', sh: 0.36, st: 1, mo: 1, sy: -40, mc: '#fff6dc', md: '#e8dab4' },
  { a: '#2a1030', b: '#6e2440', c: '#c4573f', sun: '#ff8a5c', m1: '#5a2440', m2: '#431b33', g: '#84505a', r: '#a56a66', w: '#ffc65c', cl: '#8c3f56', sh: 0.32, st: 0.9, mo: 1, sy: -40, mc: '#ff8d62', md: '#e06a48' }
];
const town = (() => {
  const v = (n) => `style="fill:var(--${n})" class="c"`, win = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" ${v('w')}/><path d="M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}" stroke-width="3"/>`;
  const planks = (x, y, w, h, n) => { let d = ''; for (let i = 1; i < n; i++) d += `M${x + 5} ${y + h * i / n} h${w - 10} `; return `<path d="${d}" stroke-width="2.200" opacity=".28"/>`; };
  const house = (x, w, top, col, trim, name, base = 462) => { // mặt tiền kiểu miền Tây: tường giả, biển hiệu, mái hiên
    const h = base - top, c = x + w / 2, porch = base - 104;
    return `<path d="M${x} ${base} V${top + 24} H${x + w * 0.14} V${top + 8} H${x + w * 0.32} Q${c} ${top - 26} ${x + w * 0.68} ${top + 8} H${x + w * 0.86} V${top + 24} H${x + w} V${base}Z" fill="${col}"/>${planks(x, top + 26, w, h - 26, 11)}
      <rect x="${x + w * 0.12}" y="${top + 30}" width="${w * 0.76}" height="42" rx="6" fill="${trim}"/><text x="${c}" y="${top + 60}" text-anchor="middle" font-family="Segoe UI, sans-serif" font-weight="800" font-size="${Math.min(27, w * 1.12 / name.length)}" fill="#fff3dc" stroke="none" letter-spacing="1.500">${name}</text>
      ${h > 230 ? win(x + w * 0.16, top + 86, w * 0.2, 44) + win(x + w * 0.64, top + 86, w * 0.2, 44) : ''}
      ${win(x + w * 0.1, porch + 26, w * 0.2, 42)}${win(x + w * 0.7, porch + 26, w * 0.2, 42)}<path d="M${c - w * 0.13} ${base} V${porch + 18} H${c + w * 0.13} V${base}Z" fill="#4a3340"/><path d="M${c - w * 0.12} ${porch + 38} h${w * 0.11} v44 h${-w * 0.11}z M${c + w * 0.01} ${porch + 38} h${w * 0.11} v44 h${-w * 0.11}z" fill="#b9743f" stroke-width="3"/>
      <path d="M${x - 14} ${porch + 12} L${x + 6} ${porch - 12} H${x + w - 6} L${x + w + 14} ${porch + 12}Z" fill="${trim}"/><path d="M${x + 2} ${porch + 12} V${base} M${x + w - 2} ${porch + 12} V${base}" stroke-width="10"/><path d="M${x + 2} ${porch + 14} V${base} M${x + w - 2} ${porch + 14} V${base}" stroke="#c98a58" stroke-width="4"/><path d="M${x - 16} ${base} h${w + 32} v10 h${-w - 32}z" fill="#a8704a"/>`;
  };
  const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 Q-16 -2 -14 -16 Q-6 -28 8 -22 Q18 -44 42 -36 Q62 -48 74 -28 Q94 -32 96 -12 Q98 0 84 0Z" ${v('cl')} stroke="none" opacity=".85"/>`;
  let stars = ''; for (let i = 0; i < 46; i++) stars += `<circle cx="${(i * 271) % 1240}" cy="${(i * 97) % 270 + 8}" r="${1.4 + i % 3 * 0.7}"/>`;
  return `<svg viewBox="0 0 1240 640" preserveAspectRatio="none" stroke="${GO}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none">
  <defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--a)"/><stop offset=".6" style="stop-color:var(--b)"/><stop offset="1" style="stop-color:var(--c)"/></linearGradient></defs>
  <rect width="1240" height="460" fill="url(#gsky)" stroke="none"/><g fill="#fff" stroke="none" style="opacity:var(--st);transition:opacity 1.2s">${stars}</g>
  <g style="transform:translateY(calc(var(--sy) * 1px));transition:transform 1.4s"><circle cx="655" cy="150" r="84" ${v('sun')} stroke="none" opacity=".28"/><circle cx="655" cy="150" r="58" ${v('sun')} stroke="none"/></g>
  <g data-t="cl">${cloud(420, 96, 1)}${cloud(860, 70, 1.25)}${cloud(1090, 150, 0.8)}${cloud(60, 60, 1.1)}</g>
  <path d="M-10 460 V330 H40 L62 288 H150 L176 340 H330 L352 300 L372 262 H452 L474 320 H560 L600 372 H760 L792 300 L806 250 H896 L916 296 H962 L990 350 H1100 L1124 306 H1210 L1250 340 V460Z" ${v('m1')} stroke="none"/>
  <path d="M-10 460 V392 H300 L360 372 L420 380 L470 340 H548 L566 392 L640 412 L730 398 L770 352 H838 L862 396 H1000 L1250 380 V460Z" ${v('m2')} stroke="none"/>
  <path d="M-10 452 Q300 440 620 446 T1250 450 V650 H-10Z" ${v('g')}/><path d="M588 448 Q600 520 210 650 H1130 Q760 520 690 448Z" ${v('r')} stroke="none"/><path d="M560 500 q26 -7 50 0 M690 540 q34 -8 70 0 M420 590 q40 -9 84 0 M820 606 q36 -8 74 0 M620 474 q14 -4 30 0" stroke-width="3" opacity=".22"/>
  <g transform="translate(-246 -34)"><path d="M770 446 L786 318 M850 446 L834 318 M778 392 H842 M774 418 L840 350 M846 418 L780 350" stroke-width="6"/><path d="M768 322 V252 Q810 236 852 252 V322 Q810 336 768 322Z" fill="#b57a50"/><path d="M768 270 Q810 284 852 270 M768 302 Q810 316 852 302" stroke-width="3"/><path d="M762 254 L810 214 L858 254 Q810 238 762 254Z" fill="#8a4f48"/></g>
  <g>${house(520, 92, 304, '#c9a07a', '#7d5a6e', 'BƯU ĐIỆN', 452)}</g>
  ${house(52, 262, 178, '#d98a63', '#8a3f45', 'TIỆM TRÀ')}${house(338, 166, 258, '#8fb0a6', '#4d6b70', 'TẠP HOÁ')}${house(918, 262, 196, '#e0b06c', '#4f5f8c', 'KHÁCH SẠN')}
  <path d="M322 470 v-34 M412 470 v-34 M316 446 H418" stroke-width="9"/><path d="M322 468 v-31 M412 468 v-31 M318 446 H416" stroke="#c98a58" stroke-width="3.500"/>
  <rect width="1240" height="640" fill="#1c1c4a" stroke="none" style="opacity:var(--sh);transition:opacity 1.2s;mix-blend-mode:multiply"/>
  <g style="opacity:var(--mo);transition:opacity 1.2s" stroke="none"><circle cx="655" cy="110" r="92" ${v('mc')} opacity=".18"/><circle cx="655" cy="110" r="58" ${v('mc')}/><g ${v('md')}><circle cx="636" cy="96" r="11"/><circle cx="674" cy="124" r="15"/><circle cx="668" cy="84" r="6"/></g></g>
  <g data-t="lamp" style="opacity:var(--st);transition:opacity 1.2s" stroke="none" fill="#ffd970"><circle cx="183" cy="400" r="70" opacity=".16"/><circle cx="1049" cy="400" r="70" opacity=".16"/><circle cx="421" cy="410" r="46" opacity=".14"/></g>
  <g data-t="weed"><path d="M-20 0 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M-14 -8 q14 12 28 -2 M-16 7 q18 -14 31 4 M-4 -18 q-6 18 6 36 M8 -16 q8 16 -6 34" stroke="#8f6134" stroke-width="3.500"/></g></svg>`;
})();
const PROPS = `<svg viewBox="0 0 1240 640" preserveAspectRatio="none" width="100%" height="100%" stroke="${GO}" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round" fill="none">
  <path d="M1130 652 V500 Q1130 474 1154 474 Q1178 474 1178 500 V652Z" fill="#5f9a62"/><path d="M1134 596 H1112 Q1092 596 1092 574 V548 Q1092 536 1103 536 Q1114 536 1114 548 V570 H1134 M1174 572 H1192 V538 Q1192 526 1203 526 Q1214 526 1214 538 V574 Q1214 596 1194 596 H1174" fill="#5f9a62"/><path d="M1146 494 V640 M1162 494 V640" stroke="#417048" stroke-width="3"/><path d="M1146 476 q-6 -16 8 -14 q14 -4 10 13z" fill="#ff8fa8"/>
  <path d="M994 650 Q980 604 994 560 H1066 Q1080 604 1066 650Z" fill="#b57a50"/><path d="M987 582 H1073 M987 626 H1073" stroke="#5e6b7d" stroke-width="7"/><path d="M1012 562 Q1004 604 1012 648 M1032 562 V648 M1050 562 Q1057 604 1049 648" stroke-width="2.600" opacity=".5"/><ellipse cx="1030" cy="560" rx="36" ry="9" fill="#8a5636"/></svg>`;
const HOLSTER = `<svg viewBox="0 0 150 150" width="100%" stroke="${GO}" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"><path d="M-10 58 Q70 78 160 54 V84 Q70 106 -10 88Z" fill="#8b5a3a"/><path d="M2 66 Q70 84 148 62 M2 82 Q70 98 148 78" fill="none" stroke="#c98a58" stroke-width="2.600" stroke-dasharray="7 7"/><g data-t="g" transform="translate(72 42) rotate(78) scale(1.55)">${GUNS.ban}</g><path d="M44 62 L104 56 L98 128 Q78 152 56 132Z" fill="#a97048"/><path d="M53 74 L95 70 M64 100 l5 10 l11 1 l-8 8 l2 11 l-10 -5 l-10 5 l2 -11" fill="none" stroke="#f2bf4b" stroke-width="3.500"/></svg>`;
const BOTTLES = ['#6fb58a', '#e07a52', '#7f9fe0', '#c98fd0'].map((c) => `<svg viewBox="0 0 40 80" width="100%" stroke="${GO}" stroke-width="4" stroke-linejoin="round"><path d="M14 4 h12 v18 q10 6 10 18 v30 q0 6 -6 6 h-20 q-6 0 -6 -6 v-30 q0 -12 10 -18z" fill="${c}"/><path d="M5 44 h30 v18 h-30z" fill="#fff3dc" stroke-width="3"/><path d="M12 32 v6" stroke="#fff" stroke-width="4"/></svg>`);

let gunAudio = null;
function gunSound(kind) { // tiếng động tự tạo, theo nút tắt tiếng và âm lượng chung
  if (cfg.giong === 'tat' || !cfg.amLuong) return; const c = gunAudio = gunAudio || new AudioContext(); if (c.state === 'suspended') c.resume(); const t = c.currentTime + 0.005, vol = cfg.amLuong;
  const tone = (f0, f1, d, g, type = 'sine', at = 0) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + d); a.gain.setValueAtTime(g * vol, t + at); a.gain.exponentialRampToValueAtTime(0.0008, t + at + d); o.connect(a).connect(c.destination); o.start(t + at); o.stop(t + at + d + 0.02); };
  const noise = (d, g, f) => { const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), q = c.createBiquadFilter(), a = c.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; a.gain.value = g * vol; s.connect(q).connect(a).connect(c.destination); s.start(t); };
  if (kind === 'splash') { noise(0.32, 0.2, 900); noise(0.18, 0.1, 2600); return; } if (kind === 'ro') { tone(1500, 1300, 0.018, 0.045, 'square'); return; } if (kind === 'reel') { for (let i = 0; i < 5; i++) tone(1400, 1200, 0.02, 0.05, 'square', i * 0.07); return; } if (kind === 'nem') { noise(0.28, 0.12, 1500); return; } if (kind === 'bite') { tone(880, 1320, 0.11, 0.2, 'triangle'); tone(1320, 1760, 0.1, 0.14, 'triangle', 0.1); return; } if (kind === 'snap') { tone(1800, 200, 0.09, 0.3, 'sawtooth'); noise(0.08, 0.3, 3000); return; }
  if (kind === 'pop') { tone(900, 170, 0.08, 0.3); noise(0.05, 0.35, 1800); } else if (kind === 'npc') { tone(620, 130, 0.1, 0.26); noise(0.06, 0.3, 1200); }
  else if (kind === 'hit') { tone(240, 90, 0.12, 0.35, 'triangle'); noise(0.05, 0.25, 700); } else if (kind === 'glass') { [2300, 3100, 4200].forEach((f, i) => tone(f, f * 0.9, 0.16, 0.08, 'sine', i * 0.025)); noise(0.1, 0.25, 5200); }
  else if (kind === 'boom') { tone(150, 45, 0.35, 0.22); noise(0.4, 0.14, 500); noise(0.25, 0.06, 4200); } else if (kind === 'tick') tone(520, 500, 0.09, 0.14, 'triangle'); else if (kind === 'go') { tone(1046, 1040, 0.45, 0.2, 'triangle'); tone(1568, 1560, 0.45, 0.1); } else if (kind === 'load') { tone(320, 480, 0.05, 0.16, 'square'); tone(480, 640, 0.05, 0.12, 'square', 0.08); } else if (kind === 'click') tone(180, 140, 0.04, 0.16, 'square');
}

const gun = {
  on: false, phase: '', rect: [0, 0, 0, 0], npc: null, round: 0, stars: 0, won: 0, shots: [],
  start() {
    if (this.on || !pets.length) return; stopGames();
    const W = Math.max(560, Math.min(innerWidth * 0.9, 1240, (innerHeight - 74 - cfg.chieuCao * 0.8) * 1240 / 640)), V = W * 640 / 1240, x = (innerWidth - W) / 2, y = 70;
    Object.assign(this, { on: true, k: W / 1240, rect: [x, y, x + W, y + V], round: 0, stars: 0, won: 0, shots: [], npc: null, saved: false, note: '', noteTill: 0, kick: 0, gone: 0 });
    const box = `left:${x}px;top:${y}px;width:${W}px;height:${V}px`; this.stage = document.createElement('div'); this.stage.className = 'stage'; this.stage.style.cssText = box; this.stage.innerHTML = town;
    const f = this.front = document.createElement('div'); f.className = 'front'; f.style.cssText = box; f.innerHTML = `<div style="width:100%;height:100%">${PROPS}</div><div data-t="ring" class="ring"></div><div data-t="hol">${HOLSTER}</div><div data-t="mine"><svg viewBox="-30 -30 90 70" stroke="${GO}" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round">${GUNS.ban}</svg></div><div data-t="us" class="plate"><b>Đạn</b><div data-t="ammo" class="ammo"></div></div><div data-t="them" class="plate" style="left:auto;right:16px;top:14px"><b data-t="who"></b></div>`;
    document.body.append(this.stage, f); this.el = {}; for (const r of [this.stage, f]) r.querySelectorAll('[data-t]').forEach((e) => { this.el[e.dataset.t] = e; });
    const u = this.k, hs = 150 * u; this.hol = { x: x + 100 * u, y: y + V - 92 * u, r: 66 * u }; this.pivot = { x: x + 262 * u, y: y + V + 4 * u };
    Object.assign(this.el.hol.style, { width: hs + 'px', transform: `translate(${25 * u}px, ${V - 160 * u}px)` }); Object.assign(this.el.ring.style, { width: 132 * u - 10 + 'px', height: 132 * u - 10 + 'px', left: 34 * u + 'px', top: V - 158 * u + 'px' });
    Object.assign(this.el.mine.style, { width: 90 * 2.9 * u + 'px', transformOrigin: `${30 * 2.9 * u}px ${30 * 2.9 * u}px` }); Object.assign(this.el.us.style, { left: '16px', top: '14px' });
    $('hud').classList.add('on', 'wide'); this.enter();
  },
  inside(x, y) { const b = this.rect; return x > b[0] && x < b[2] && y > b[1] && y < b[3]; },
  holstered() { return Math.hypot(mouse.x - this.hol.x, mouse.y - this.hol.y) < this.hol.r; },
  tell(s, sec = 2) { this.note = s; this.noteTill = T + sec; },
  sky(i) { for (const [k, v] of Object.entries(SKYS[i])) this.stage.style.setProperty('--' + k, v); },
  /* ---- NPC vào, ra ---- */
  seat(p, lv) {
    p.interrupt(); p.trip = null; p.chaseEnd = 0; p.perch = null; p.soft = false; p.after = null; p.vx = p.vy = p.rot = p.lie = 0; p.greeted = true; emit('dust', 6, p.x, p.y - p.H * 0.3, p.H * 0.2);
    p.duelH = lv.size * this.k; p.art.setHeight(p.H); p.hat = true; p.dress(); if (p.art.gun) p.art.gun(`<g transform="scale(1.4)">${gunOf(p)}</g>`); p.set('duel'); p.dir = -1; p.kick = 0;
    this.home = this.rect[0] + 800 * this.k; p.x = this.home + 210 * this.k; p.y = this.rect[1] + lv.ground * this.k; this.pose(p, 'walk');
    if (p.art.isImage) { const e = this.prop = document.createElement('div'); e.innerHTML = `<svg viewBox="-30 -30 90 70" width="100%" stroke="${GO}" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round">${gunOf(p)}</svg>`; e.style.width = p.H * 0.4 + 'px'; e.style.transformOrigin = '33% 43%'; this.put(e); const c = this.cap = document.createElement('div'); c.innerHTML = HAT; c.style.width = p.H * 0.52 + 'px'; this.put(c); }
  },
  pose(p, name, hold = '') { if (p.duelPose !== name) p.poseAt = T; p.duelPose = name; p.duelHold = hold; },
  release(p, then) { if (!p.duelH) return; p.duelH = 0; p.hat = false; p.dress(); p.art.setHeight(p.H); p.duelPose = p.duelHold = ''; p.kick = 0; this.release2(); if (p.state === 'duel') p.floatDown(then); },
  enter() {
    const lv = this.lv = GUN_LV[this.round], p = pets[this.round % pets.length]; if (this.npc && this.npc !== p) this.release(this.npc, 'happy'); else if (this.npc) this.release2(this.npc); this.npc = p;
    this.seat(p, lv); this.sky(this.round >> 1); Object.assign(this, { phase: 'intro', at: T + 1.4, ammo: GUN_AMMO, hatOn: true, cool: 0 }); this.load(); this.el.who.textContent = p.label; p.say('sungvao', {}, false); this.tell(`${p.label} thách đấu!`, 1.7);
  },
  release2() { for (const k of ['prop', 'cap']) if (this[k]) { this[k].remove(); this[k] = null; } },
  move(p, dt) {
    if (p !== this.npc) { this.release(p, 'idle'); return; } p.y = this.rect[1] + this.lv.ground * this.k; p.dir = -1; p.kick = approach(p.kick || 0, 0, 9, dt);
    const goal = this.goal === undefined || this.phase !== 'fight' ? this.home : this.goal, ox = p.x, sp = (this.phase === 'fight' ? 210 : 150) * this.k; p.x += clampTo(goal - p.x, -sp * dt, sp * dt); p.dist += Math.abs(p.x - ox); p.vx = 0;
    if (p.duelPose === 'walk' && Math.abs(goal - p.x) < 2) this.pose(p, 'duel');
    if (this.prop) { const up = p.duelPose === 'aimgun', o = this.rect, w = p.H * 0.4; this.prop.style.display = p.duelPose === 'giveup' ? 'none' : ''; this.prop.style.transform = `translate(${p.x - p.H * 0.26 - o[0] - w * 0.33}px, ${p.y - p.H * 0.42 - o[1] - w * 0.3}px) scaleX(-1) rotate(${up ? -(p.kick || 0) * 40 : 65}deg)`; this.cap.style.display = this.hatOn ? '' : 'none'; this.cap.style.transform = `translate(${p.x - o[0] - p.H * 0.26}px, ${p.y - p.ph * 1.06 - o[1]}px)`; }
  },
  load() { this.el.ammo.innerHTML = Array.from({ length: GUN_AMMO }, (_, i) => `<i class="${i < this.ammo ? '' : 'no'}"></i>`).join(''); },
  put(e) { e.style.transform = 'translate(-999px, -999px)'; this.front.append(e); return e; }, // giấu tới khi được đặt đúng chỗ
  shake() { for (const e of [this.stage, this.front]) { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); } },
  bang(s, x, y) { const e = document.createElement('div'); e.className = 'bang'; e.textContent = s; this.put(e); this.shots.push({ kind: 'bang', el: e, t: 0, life: 0.7, x: x - this.rect[0], y: y - this.rect[1] }); },
  corkFly(x0, y0, x1, y1, s0, s1, life, done) { const e = document.createElement('div'); e.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 4 H19 L17 20 H7Z" fill="#d9a35c" stroke="${GO}" stroke-width="2.600" stroke-linejoin="round"/><path d="M9 9 h2 M13 13 h2" stroke="#a8733a" stroke-width="2"/></svg>`; this.put(e); const o = this.rect; this.shots.push({ kind: 'cork', el: e, t: 0, life, x0: x0 - o[0], y0: y0 - o[1], x1: x1 - o[0], y1: y1 - o[1], s0, s1, done }); },
  muzzle() { const p = this.npc; return { x: p.x - p.H * 0.37, y: p.y - p.H * 0.44 }; },
  /* ---- Bạn bắn ---- */
  shoot(x, y) {
    if ((this.phase !== 'fight' && this.phase !== 'bonus') || T < this.cool || Math.hypot(x - this.hol.x, y - this.hol.y) < this.hol.r) return;
    if (this.ammo <= 0) { gunSound('click'); this.tell('Hết đạn! Đưa chuột về bao súng để nạp', 1.6); return; }
    this.cool = T + 0.17; this.ammo--; this.kick = 1; this.load(); gunSound('pop'); const a = Math.atan2(y - this.pivot.y, x - this.pivot.x), L = 130 * this.k; this.fired = (this.fired || 0) + 1;
    const hit = this.phase === 'bonus' ? this.hitBottle(x, y) : this.hitNpc(x, y); this.corkFly(this.pivot.x + Math.cos(a) * L, this.pivot.y + Math.sin(a) * L, x, y, 1.5 * this.k, 0.6 * this.k, 0.08, () => { if (hit) hit(); else emit('puff', 2, x, y, 6); });
    if (this.ammo === 0) this.tell('Hết đạn! Đưa chuột về bao súng để nạp', 2);
  },
  zone(x, y) { // trúng chỗ nào trên người NPC
    const p = this.npc, H = p.H, dx = Math.abs(x - p.x), up = (p.y - y) / H, fwd = (p.x - x) / H;
    if (up > 0.74 && up < 1.02 && dx < H * 0.31) return this.hatOn && !p.art.isImage || this.hatOn && up > 0.8 ? 'mu' : 'than'; if (p.duelPose === 'aimgun' && fwd > 0.14 && fwd < 0.42 && up > 0.34 && up < 0.53) return 'sung';
    if (up > 0.42 && up <= 0.74 && dx < H * 0.25) return 'than'; return up > 0.02 && up <= 0.42 && dx < H * 0.17 ? 'than' : null;
  },
  hitNpc(x, y) {
    const z = this.zone(x, y), p = this.npc; if (!z) return null;
    return () => {
      if (this.phase !== 'fight') return; gunSound('hit'); emit('star', 4, x, y, 14); this.bang(z === 'mu' ? 'Bay mũ!' : z === 'sung' ? 'Văng súng!' : 'Bốp!', x, y);
      if (z === 'mu') { this.hatOn = false; p.hat = false; p.dress(); this.flyHat(p); }
      this.end(true);
    };
  },
  flyHat(p) { const e = document.createElement('div'), w = p.H * 0.7; e.innerHTML = HAT; e.style.width = w + 'px'; this.put(e); this.shots.push({ kind: 'hat', el: e, t: 0, life: 1.6, x: p.x - this.rect[0] - w / 2, y: p.y - p.H * 1.02 - this.rect[1], vx: 190 * this.k, vy: -520 * this.k, rot: 0 }); },
  /* ---- NPC bắn ---- */
  fire() {
    const p = this.npc, m = this.muzzle(), good = Math.random() < this.lv.acc, o = this.rect, tx = good ? this.pivot.x + rand(-60, 60) * this.k : this.pivot.x + pick([-1, 1]) * rand(230, 330) * this.k, ty = good ? o[3] - 60 * this.k : o[3] - rand(20, 200) * this.k; p.kick = 1; gunSound('npc'); emit('puff', 2, m.x, m.y, 5);
    this.corkFly(m.x, m.y, tx, ty, 0.5 * this.k, 4.4 * this.k, 0.3, () => {
      if (this.phase !== 'fight') return; if (!good) { emit('puff', 3, tx, ty, 14); return; }
      gunSound('hit'); this.shake(); this.bang('BỐP!', tx, ty - 60 * this.k); this.end(false);
    });
  },
  end(win) {
    const p = this.npc; this.phase = win ? 'win' : 'lose'; this.at = T + (win ? 2.3 : 3.6); this.goal = undefined; this.armed = false;
    if (win) { this.won++; this.stars += this.lv.stars; chibi.task('sung', 1); this.pose(p, 'ouch'); p.say(this.hatOn ? 'sungthua' : 'sungmu'); emit('star', 8, p.x, p.y - p.H * 0.7, p.H * 0.4); emit('text', 1, p.x, p.y - p.H * 1.1, 4, `+${this.lv.stars} ★`); this.tell(`Thắng! Bạn bắn trúng sau ${(T - this.goAt).toFixed(2)} giây`, 2.3); }
    else { this.pose(p, 'dance'); p.say('sungthang'); this.tell(`${p.label} thắng! Bạn qua được ${this.won} trận`, 3.6); this.settle(true); }
  },
  /* ---- Bắn chai: NPC tung chai, bắn trúng được sao, trúng NPC thì mất sao ---- */
  bonus() { Object.assign(this, { phase: 'bonus', left: 13, toss: 1.1, thrown: 0, got: 0, ammo: GUN_AMMO }); this.load(); const p = this.npc; this.pose(p, 'offer'); p.hat = this.hatOn = true; p.dress(); this.tell('Bắn chai, đừng bắn trúng NPC!', 2.6); },
  throwBottle() {
    const p = this.npc, e = document.createElement('div'), w = 44 * this.k, hard = this.round > 2 ? 1 : 0, u = this.k; e.style.width = w + 'px'; e.innerHTML = pick(BOTTLES); this.put(e); this.thrown++; this.pose(p, 'hifive'); p.poseAt = T; this.tossAt = T + 0.3;
    this.shots.push({ kind: 'chai', el: e, t: 0, life: 6, w, x: p.x - p.H * 0.2 - this.rect[0], y: p.y - p.H * 0.7 - this.rect[1], vx: -rand(120, 330 + hard * 90) * u, vy: -rand(520, 660) * u, g: (720 + hard * 160) * u, rot: 0, vr: rand(-300, 300) });
  },
  hitBottle(x, y) {
    const o = this.rect, i = this.shots.find((s) => s.kind === 'chai' && !s.broken && Math.hypot(s.x + o[0] - x, s.y + o[1] - y) < 46 * this.k);
    if (i) { i.broken = true; return () => { i.life = 0; this.got++; this.stars++; gunSound('glass'); emit('star', 5, x, y, 16); emit('text', 1, x, y - 20, 4, '+1 ★'); }; }
    if (this.zone(x, y)) return () => { gunSound('hit'); this.stars = Math.max(0, this.stars - 2); emit('text', 1, x, y - 20, 4, '−2 ★'); this.pose(this.npc, 'ouch'); this.tossAt = T + 0.5; this.npc.say('sungtrung', {}, false); }; return null;
  },
  /* ---- Tính thưởng, dọn dẹp ---- */
  settle(full) { if (this.saved) return; this.saved = true; wallet(this.stars); if (this.won) { chibi.stat('sung_tran', this.won); chibi.stat('sung_thang', this.won); } if (full) { chibi.task('van', 'sung'); for (const p of pets) p.gain(3 + this.won); } },
  close(then) { this.on = false; const p = this.npc; this.npc = null; if (p) this.release(p, then); for (const e of [this.stage, this.front]) if (e) e.remove(); this.stage = this.front = null; this.shots = []; $('big').classList.remove('on'); $('hud').classList.remove('on', 'wide'); },
  stop() { if (!this.on) return; this.settle(false); this.close('idle'); },
  count(s) { const b = $('big'); b.textContent = s; b.classList.toggle('on', !!s); },
  step(dt) {
    if (!this.on) return; const p = this.npc; if (!pets.includes(p)) { this.stop(); return; }
    if (p.state !== 'duel') { this.seat(p, this.lv); if (this.phase === 'fight') this.phase = 'wait'; } // bị chuyện khác chen ngang thì vào lại
    this.stepShots(dt); const h = $('hud').children, f = this.phase, inn = this.holstered(); if (!this.on) return;
    if (inn && this.ammo < GUN_AMMO && (f === 'fight' || f === 'bonus')) { this.gone += dt; if (this.gone > 0.22) { this.ammo = GUN_AMMO; this.gone = 0; this.load(); gunSound('load'); this.tell('Đã nạp đủ đạn!', 0.8); } } else this.gone = 0;
    if (f === 'intro') { if (T > this.at && p.duelPose !== 'walk') { this.phase = 'wait'; this.goal = undefined; } }
    else if (f === 'wait') { this.count(''); this.pose(p, p.duelPose === 'walk' ? 'walk' : 'duel'); if (inn) { this.phase = 'count'; this.n = 3; this.at = T + 0.7; gunSound('tick'); } }
    else if (f === 'count') {
      this.count(this.n > 0 ? this.n : '...'); if (!inn) { this.count(''); this.phase = 'wait'; this.tell('Rút sớm rồi! Đếm lại nha', 1.8); p.say('sungsom', {}, false); }
      else if (T > this.at) { this.n--; if (this.n > 0) { this.at = T + 0.7; gunSound('tick'); } else if (this.n === 0) this.at = T + rand(0.35, 1.2); else { this.phase = 'fight'; gunSound('go'); this.goAt = T; this.armed = false; this.shotAt = T + this.lv.first * rand(0.9, 1.12); this.goal = this.home + (this.lv.step ? pick([-1, 1]) * this.lv.step * this.k : 0); } }
    } else if (f === 'fight') {
      this.count(T - this.goAt < 0.6 ? 'Rút!' : ''); const ready = T > this.shotAt - 0.42;
      if (ready || this.armed) { if (!this.armed) this.armed = true; this.pose(p, 'aimgun'); if (T > this.shotAt) { this.fire(); this.shotAt = T + this.lv.gap * rand(0.85, 1.15); if (this.lv.step) this.goal = this.home + rand(-1, 1) * this.lv.step * this.k; } }
    } else if (f === 'win') {
      this.count(''); if (T - p.poseAt > 0.45) this.pose(p, 'giveup'); if (T > this.at) { if (this.round === GUN_LV.length - 1) { this.phase = 'champ'; this.at = T + 4.2; this.pose(p, 'dance'); this.settle(true); this.tell('Vô địch miền Tây!', 4.2); for (let i = 0; i < 4; i++) emit('star', 7, rand(this.rect[0], this.rect[2]), rand(this.rect[1], this.rect[3]), 70); } else if (this.round % 2) this.bonus(); else { this.round++; this.enter(); } }
    } else if (f === 'bonus') {
      this.left -= dt; if (this.tossAt && T > this.tossAt) { this.tossAt = 0; this.pose(p, 'offer'); } if ((this.toss -= dt) <= 0 && this.left > 2) { this.throwBottle(); this.toss = this.round > 2 ? rand(0.6, 0.95) : rand(0.8, 1.2); }
      if (this.left <= 0) { this.phase = 'rest'; this.at = T + 1.4; this.tell(`Trúng ${this.got}/${this.thrown} chai`, 1.4); }
    } else if (f === 'rest') { if (T > this.at) { this.round++; this.enter(); } }
    else if (T > this.at) { this.close(f === 'champ' ? 'dance' : 'happy'); return; }
    h[0].textContent = f === 'bonus' || f === 'rest' ? 'Màn thưởng' : `Trận ${this.round + 1}/${GUN_LV.length}`; h[1].textContent = `${this.stars} ★`;
    h[2].textContent = T < this.noteTill ? this.note : f === 'wait' ? 'Đưa chuột vào bao súng ở góc trái' : f === 'count' ? 'Giữ yên, chờ hiệu lệnh...' : f === 'bonus' ? `Còn ${Math.ceil(this.left)}s, trúng ${this.got}` : f === 'fight' ? 'Bắn!' : '...';
    this.drawFront(f, inn, p, dt);
  },
  stepShots(dt) {
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i]; if (!s) continue; s.t += dt; const k = Math.min(1, s.t / s.life), e = s.el;
      if (s.kind === 'cork') { const z = s.s0 + (s.s1 - s.s0) * k * (s.s1 > s.s0 ? k : 1); e.style.transform = `translate(${s.x0 + (s.x1 - s.x0) * k - 12}px, ${s.y0 + (s.y1 - s.y0) * k - 12}px) scale(${z}) rotate(${s.t * 900}deg)`; }
      else if (s.kind === 'bang') { e.style.opacity = k > 0.6 ? (1 - k) / 0.4 : 1; e.style.transform = `translate(${s.x}px, ${s.y - k * 40}px) translate(-50%,-50%) scale(${Math.min(1, 0.5 + s.t * 6)}) rotate(-7deg)`; }
      else if (s.kind === 'hat') { s.vy += 1000 * this.k * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += 420 * dt; e.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${s.rot}deg)`; }
      else if (s.kind === 'chai') { s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt; e.style.transform = `translate(${s.x - s.w / 2}px, ${s.y - s.w}px) rotate(${s.rot}deg)`; if (s.y > (this.rect[3] - this.rect[1]) + 80) s.life = 0; }
      if (s.t >= s.life) { e.remove(); this.shots.splice(i, 1); if (s.done) s.done(); if (!this.on) return; }
    }
  },
  drawFront(f, inn, p, dt) {
    const o = this.rect, u = this.k, out = (f === 'fight' || f === 'bonus') && !inn, m = this.el.mine, x = this.pivot.x - o[0], y = this.pivot.y - o[1], S = 2.9 * u; this.kick = approach(this.kick, 0, 14, dt);
    m.style.display = out ? '' : 'none'; this.el.g.style.display = out ? 'none' : ''; this.el.ring.style.display = f === 'wait' || f === 'count' || ((f === 'fight' || f === 'bonus') && !this.ammo) ? '' : 'none'; this.el.ring.classList.toggle('go', f !== 'count' || !inn);
    if (out) { const a = Math.atan2(mouse.y - this.pivot.y, mouse.x - this.pivot.x) * 180 / Math.PI, left = Math.abs(a) > 90; m.style.transform = `translate(${x - 30 * S}px, ${y - 30 * S - 18 * u}px) rotate(${a - (left ? -1 : 1) * this.kick * 26}deg) scaleY(${left ? -1 : 1})`; }
    this.el.them.style.display = ['bonus', 'rest', 'champ'].includes(f) ? 'none' : '';
    this.el.cl.setAttribute('transform', `translate(${Math.sin(T * 0.05) * 60} 0)`); const wx = (T * 95) % 1900 - 200; this.el.weed.setAttribute('transform', `translate(${wx} ${478 - Math.abs(Math.sin(T * 3.4)) * 26}) rotate(${T * 190})`);
  }
};
