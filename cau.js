// Câu cá: quăng câu, chờ cắn, giật cần rồi kéo cá. Mỗi vùng nước bắt đủ 3 con thì cá trùm xuất hiện, hạ được thì sang vùng kế.
// Lực căng dây từ 0 tới 1: chạm 1 thì đứt, về 0 lâu quá thì cá thoát, giữ trong khoảng vàng thì kéo nhanh gấp rưỡi.
const CAU_CAN = 3, CAU_MOI = 5, VANG = [0.6, 0.88];
const NUOC = [ // màu từng vùng: trời trên, trời dưới, nước trên, nước dưới, đáy, bờ xa, mặt trời
  { a: '#8fd3ee', b: '#d9f1ea', n1: '#7cc7b2', n2: '#2f7f7a', d: '#8a7350', x: '#7db57a', x2: '#5f9a66', sun: '#fff2b0', sy: 90, w: '#c9efe0', to: 0 },
  { a: '#6b5b9a', b: '#ffb27a', n1: '#d08a6e', n2: '#5a4569', d: '#5f4a42', x: '#7d5a78', x2: '#5c4565', sun: '#ffd27a', sy: 165, w: '#ffd9ae', to: 0.06 },
  { a: '#58b7ee', b: '#d4f3fb', n1: '#5fd0dc', n2: '#1f6fae', d: '#ecd49a', x: '#a9d8e6', x2: '#86c3da', sun: '#fff7c9', sy: 70, w: '#e6fbff', to: 0 },
  { a: '#141a40', b: '#3c3f7d', n1: '#2f4a8c', n2: '#0f1638', d: '#2c2f55', x: '#2b2f62', x2: '#22264f', sun: '#fdf3d0', sy: 80, w: '#9fb8f0', to: 0.1 },
  { a: '#bfe3f7', b: '#f4fbff', n1: '#a9def0', n2: '#3f7fb5', d: '#dcebf5', x: '#d3e6f2', x2: '#b4d3e6', sun: '#fffbe0', sy: 100, w: '#ffffff', to: 0 },
  { a: '#2b1428', b: '#b8432f', n1: '#8a3a34', n2: '#2a1424', d: '#4a2a30', x: '#4f2432', x2: '#3a1a28', sun: '#ff9a5c', sy: 150, w: '#ffb45c', to: 0.04 },
  { a: '#8fb0f5', b: '#ffe3ee', n1: '#fff1f7', n2: '#8f9fe6', d: '#fbe9f7', x: '#ffd3e4', x2: '#f5bcd8', sun: '#fff6c9', sy: 90, w: '#ffffff', to: 0 }
];
const canh = (() => {
  const v = (n) => `style="fill:var(--${n})" class="c"`, g = (i, s) => `<g data-v="${i}">${s}</g>`;
  const sen = (x, s) => `<g transform="translate(${x} 252) scale(${s})"><ellipse rx="34" ry="8" fill="#5fa85c"/><path d="M0 0 L26 -5" stroke-width="2.600"/><path d="M-6 -3 Q-20 -14 -12 -24 Q-6 -16 0 -26 Q6 -16 12 -24 Q20 -14 6 -3Z" fill="#ffb3cb"/></g>`;
  const rong = (x, h, c) => `<path d="M${x} 634 Q${x - 18} ${634 - h * 0.35} ${x + 4} ${634 - h * 0.65} T${x} ${634 - h} M${x + 16} 634 Q${x + 34} ${634 - h * 0.3} ${x + 14} ${634 - h * 0.5} T${x + 22} ${634 - h * 0.78}" stroke="${GO}" stroke-width="13"/><path d="M${x} 634 Q${x - 18} ${634 - h * 0.35} ${x + 4} ${634 - h * 0.65} T${x} ${634 - h} M${x + 16} 634 Q${x + 34} ${634 - h * 0.3} ${x + 14} ${634 - h * 0.5} T${x + 22} ${634 - h * 0.78}" stroke="${c}" stroke-width="6.500"/>`;
  const da = (x, r, c) => `<path d="M${x - r} 634 Q${x - r} ${634 - r * 0.9} ${x - r * 0.2} ${634 - r} Q${x + r * 0.9} ${634 - r * 0.95} ${x + r} 634Z" fill="${c}"/>`;
  const sanho = (x, c, s = 1) => `<g transform="translate(${x} 634) scale(${s})"><path d="M0 0 V-52 M0 -20 Q-26 -26 -26 -54 M0 -32 Q24 -36 24 -66 M-26 -38 L-38 -52 M24 -48 L36 -58" stroke="${GO}" stroke-width="17"/><path d="M0 0 V-52 M0 -20 Q-26 -26 -26 -54 M0 -32 Q24 -36 24 -66 M-26 -38 L-38 -52 M24 -48 L36 -58" stroke="${c}" stroke-width="10"/></g>`;
  const sua = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".85"><g class="sua"><path d="M-10 6 q-5 16 2 30 M0 8 q6 16 0 34 M10 6 q6 14 -1 28" stroke="#c9b3ff" stroke-width="3.400"/><path d="M-22 8 Q-22 -20 0 -20 Q22 -20 22 8 Q14 2 8 8 Q0 2 -8 8 Q-14 2 -22 8Z" fill="#a98bea" stroke-width="3"/><path d="M-12 -4 Q-8 -13 2 -13" stroke="#e8dcff" stroke-width="3.400"/></g></g>`;
  let sao = ''; for (let i = 0; i < 40; i++) sao += `<circle cx="${(i * 271) % 1240}" cy="${(i * 53) % 170 + 8}" r="${1.4 + i % 3 * 0.7}"/>`;
  return `<svg viewBox="0 0 1240 640" preserveAspectRatio="none" stroke="${GO}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none">
  <defs><linearGradient id="ctroi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--a)"/><stop offset="1" style="stop-color:var(--b)"/></linearGradient><linearGradient id="cnuoc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--n1)"/><stop offset="1" style="stop-color:var(--n2)"/></linearGradient></defs>
  <rect width="1240" height="260" fill="url(#ctroi)" stroke="none"/><g data-v="3" fill="#fff" stroke="none">${sao}</g>
  <g style="transform:translateY(calc(var(--sy) * 1px));transition:transform 1.4s" stroke="none"><circle cx="930" r="70" ${v('sun')} opacity=".28"/><circle cx="930" r="46" ${v('sun')}/></g>
  <path d="M-10 254 V214 Q60 176 150 202 Q240 150 360 196 Q470 166 560 206 Q700 170 820 208 Q960 172 1080 200 Q1180 178 1250 206 V254Z" ${v('x')} stroke="none"/><path d="M-10 254 V230 Q110 210 230 228 Q420 206 600 230 Q820 212 990 230 Q1130 216 1250 228 V254Z" ${v('x2')} stroke="none"/>
  ${g(0, `<path d="M1040 250 V196 H1150 V250" fill="#d9b27a"/><path d="M1022 200 L1095 150 L1168 200Z" fill="#b98a4a"/><path d="M1076 250 V214 H1106 V250" fill="#6e4b34"/><path d="M700 252 v-60 M712 252 v-78 M724 252 v-52" stroke-width="5"/><path d="M712 176 q-26 4 -34 22 M712 184 q24 0 34 18 M700 196 q-18 2 -24 14 M724 204 q18 2 22 14" stroke="#4f8a4f" stroke-width="7"/>`)}
  ${g(1, `<path d="M980 250 V180 M1060 250 V180 M960 184 H1080" stroke-width="8"/><path d="M900 246 Q960 262 1130 240 L1108 262 Q990 276 922 262Z" fill="#7a4f3a"/><path d="M960 246 Q1000 200 1070 242Z" fill="#c98f5a"/>`)}
  ${g(2, `<path d="M1120 252 Q1130 226 1190 226 Q1240 228 1250 252Z" fill="#f2dda8"/><path d="M1186 228 Q1178 184 1196 150" stroke-width="13"/><path d="M1186 228 Q1178 184 1196 150" stroke="#a9713f" stroke-width="6"/><path d="M1196 152 Q1166 128 1138 148 Q1164 144 1196 152 Q1174 108 1150 112 Q1180 124 1196 152 Q1216 112 1240 120 Q1212 130 1196 152 Q1230 138 1250 160 Q1222 148 1196 152Z" fill="#5fae6a"/><path d="M420 246 L520 246 L504 260 H436Z" fill="#fff"/><path d="M468 244 V176 L512 238Z" fill="#ff8f7a"/>`)}
  ${g(4, `<path d="M640 252 L700 168 L742 210 L800 130 L880 252Z" fill="#eaf5fb"/><path d="M700 168 L712 214 M800 130 L812 200 L790 230" stroke="#a9cfe3" stroke-width="4"/><path d="M1010 252 Q1010 178 1080 178 Q1150 178 1150 252Z" fill="#fff"/><path d="M1056 252 V232 Q1056 212 1080 212 Q1104 212 1104 232 V252Z" fill="#5f86b5"/><path d="M1016 226 H1052 M1108 226 H1146 M1030 202 H1130 M1064 180 V202 M1100 180 V202" stroke="#b4d3e6" stroke-width="3.400"/><path d="M300 256 L340 244 L420 246 L440 258Z M520 258 L560 246 L620 256Z M1170 258 L1200 246 L1246 248 V258Z" fill="#fff"/><path d="M470 250 v-40 l-16 6 l16 -26 l-12 4 l16 -28 l16 28 l-12 -4 l16 26 l-16 -6 v40" fill="#5f9a86"/>`)}
  ${g(5, `<path d="M560 252 L700 96 Q750 74 800 96 L950 252Z" fill="#5a2c3a"/><path d="M700 96 Q750 118 800 96 Q750 74 700 96Z" fill="#ffb45c"/><path d="M730 106 Q716 150 734 180 Q720 214 736 250 M772 106 Q790 140 776 170 Q800 206 790 250" stroke="#ff7a3a" stroke-width="9"/><g fill="#6e4452" stroke="none" opacity=".85"><circle cx="740" cy="60" r="26"/><circle cx="776" cy="38" r="32"/><circle cx="820" cy="22" r="28"/></g><path d="M1090 252 L1120 190 L1150 220 L1190 160 L1250 252Z M330 252 L370 206 L410 252Z" fill="#4a2434"/>`)}
  ${g(6, `<path d="M930 216 Q1000 246 1080 216 L1054 182 H956Z" fill="#8fc46a"/><path d="M940 214 Q1000 290 1072 214 Q1006 238 940 214Z" fill="#c98f5a"/><path d="M984 182 V148 H1030 V182" fill="#fff3dc"/><path d="M974 150 L1007 120 L1040 150Z" fill="#e5484d"/><path d="M480 246 Q560 110 720 246" stroke="#ff9fb8" stroke-width="9" opacity=".8"/><path d="M491 246 Q564 124 709 246" stroke="#ffe08a" stroke-width="9" opacity=".8"/><path d="M502 246 Q568 138 698 246" stroke="#9be0b0" stroke-width="9" opacity=".8"/><g fill="#fff" stroke="none"><path d="M300 236 Q284 234 288 220 Q296 210 310 216 Q320 196 344 204 Q364 192 378 212 Q398 208 400 226 Q398 236 386 236Z M1130 150 Q1118 148 1121 138 Q1127 130 1138 134 Q1146 120 1163 126 Q1178 118 1188 132 Q1202 130 1204 142 Q1202 150 1194 150Z"/></g>`)}
  <rect y="250" width="1240" height="394" fill="url(#cnuoc)" stroke="none"/><path d="M0 252 H1240" ${'style="stroke:var(--w)"'} stroke-width="5"/>
  <g ${'style="stroke:var(--w)"'} stroke-width="3" opacity=".5"><path d="M420 278 h60 M640 296 h46 M900 276 h70 M1080 302 h50 M520 320 h34 M330 306 h40"/></g>
  <g opacity=".13" fill="#fff" stroke="none"><path d="M430 254 L560 254 L470 636 L300 636Z M700 254 L770 254 L760 636 L640 636Z M960 254 L1060 254 L1130 636 L960 636Z"/></g>
  <path d="M-10 622 Q200 596 420 616 T860 612 T1250 618 V650 H-10Z" ${v('d')}/>
  ${g(0, sen(420, 1) + sen(700, 1.25) + sen(1130, 0.9) + rong(560, 130, '#5fa85c') + rong(890, 180, '#4f9152') + da(1010, 34, '#8f8d86'))}
  ${g(1, da(480, 46, '#6f6472') + da(560, 28, '#85788a') + rong(780, 150, '#8a7a4e') + `<path d="M900 634 Q960 560 1090 590 M980 580 L960 540 M1040 582 L1062 548" stroke-width="17"/><path d="M900 634 Q960 560 1090 590 M980 580 L960 540 M1040 582 L1062 548" stroke="#7a5a48" stroke-width="10"/>`)}
  ${g(2, sanho(470, '#ff8fa8', 1.1) + sanho(640, '#ffc45c', 0.8) + sanho(930, '#c58ae0', 1.25) + sanho(1120, '#ff8a5c', 0.9) + da(790, 34, '#c9b58f') + rong(1040, 120, '#4fb08a'))}
  ${g(3, sua(600, 420, 1) + sua(1010, 350, 0.75) + sua(840, 520, 0.6) + da(500, 40, '#3c4070') + da(960, 54, '#363a68') + `<g fill="#8ff0ff" stroke="none">${[430, 560, 700, 770, 890, 1040, 1150].map((x, i) => `<circle cx="${x}" cy="${606 - i % 3 * 9}" r="4"/>`).join('')}</g>`)}
  ${g(4, `<path d="M420 634 L446 560 L470 600 L492 540 L520 634Z M930 634 L950 580 L972 610 L1000 530 L1030 634Z" fill="#cdeefa"/><path d="M446 560 L452 600 M492 540 L494 590 M1000 530 L1002 590" stroke="#fff" stroke-width="4"/>` + rong(720, 110, '#6fb0a8') + da(620, 30, '#b9cfde') + da(1130, 40, '#b9cfde'))}
  ${g(5, da(450, 56, '#3f2a34') + da(1120, 64, '#3f2a34') + da(760, 40, '#4a303a') + `<path d="M430 600 l14 -16 l10 14 l16 -20 M1090 600 l18 -22 l14 18 l20 -26 M744 616 l12 -14 l12 12" stroke="#ff8a3c" stroke-width="6"/><path d="M590 634 L610 566 H650 L672 634Z M930 634 L950 580 H986 L1006 634Z" fill="#4a303a"/><path d="M608 566 H652 M948 580 H988" stroke="#ffb45c" stroke-width="9"/><g fill="#ffb45c" stroke="none" opacity=".85">${[[630, 530, 7], [622, 490, 5], [640, 446, 4], [968, 548, 7], [960, 500, 5], [974, 456, 4], [540, 420, 3], [840, 380, 3], [1080, 430, 4]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}"/>`).join('')}</g>`)}
  ${g(6, `<g fill="#fff" stroke="none" opacity=".9">${[[430, 330, 1.1], [700, 400, 1.5], [1020, 340, 1.2], [560, 520, 1.7], [900, 540, 1.9], [1150, 480, 1.3]].map(([x, y, q]) => `<path transform="translate(${x} ${y}) scale(${q})" opacity=".5" d="M-44 14 Q-60 12 -56 -2 Q-48 -14 -34 -8 Q-24 -28 0 -20 Q20 -32 34 -12 Q54 -16 56 2 Q54 14 42 14Z"/>`).join('')}<path d="M-10 640 V604 Q40 570 100 600 Q150 560 220 598 Q290 566 350 602 Q420 566 480 604 Q550 570 610 600 Q680 562 750 602 Q820 570 880 600 Q950 562 1020 604 Q1090 570 1150 602 Q1200 576 1250 600 V640Z"/></g><g fill="#ffe45c" stroke-width="2.400">${[[480, 600], [810, 606], [1100, 598]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(1.5)" d="M0 -9 L2.600 -3 L9 -2.600 L4 1.600 L5.600 8 L0 4.600 L-5.600 8 L-4 1.600 L-9 -2.600 L-2.600 -3Z"/>`).join('')}</g>`)}
  <path d="M-10 236 H252 V256 H-10Z" fill="#b57a50"/><path d="M60 238 V254 M128 238 V254 M196 238 V254" stroke-width="2.600" opacity=".5"/><path d="M38 256 V640 M214 256 V640" stroke-width="22"/><path d="M38 256 V640 M214 256 V640" stroke="#8f5f40" stroke-width="13"/>
  <rect width="1240" height="640" fill="#101440" stroke="none" style="opacity:var(--to)"/></svg>`;
})();
const PHAO = `<svg viewBox="-14 -26 28 40" width="28" height="40" stroke="${GO}" stroke-width="3" stroke-linejoin="round"><path d="M0 -24 V-12" stroke-width="4"/><path d="M-9 0 A9 11 0 0 1 9 0Z" fill="#e5484d"/><path d="M-9 0 A9 10 0 0 0 9 0Z" fill="#fff"/></svg>`;
const cau = {
  on: false, phase: '', cas: [], stars: 0,
  start() {
    if (this.on || !pets.length) return; stopGames();
    const W = Math.max(560, Math.min(innerWidth * 0.9, 1240, (innerHeight - 74 - cfg.chieuCao * 0.8) * 1240 / 640)), V = W * 640 / 1240, x = (innerWidth - W) / 2, y = 70;
    Object.assign(this, { on: true, k: W / 1240, rect: [x, y, x + W, y + V], stars: 0, cas: [], total: 0, bosses: 0, saved: false, note: '', noteTill: 0, hold: false, card: null, npc: null, moi: CAU_MOI, vung: 0, phase: 'chon', num: 0 });
    const box = `left:${x}px;top:${y}px;width:${W}px;height:${V}px`, s = this.stage = document.createElement('div'); s.className = 'stage'; s.style.cssText = box; s.innerHTML = canh;
    const f = this.front = document.createElement('div'); f.className = 'front cau'; f.style.cssText = box; f.innerHTML = `<div data-t="ca"></div><svg data-t="day" width="${W}" height="${V}" fill="none" stroke-linecap="round"><path data-t="can1" stroke="${GO}" stroke-width="9"/><path data-t="can2" stroke="#c98f4a" stroke-width="4"/><path data-t="cuoc" stroke="#fff" stroke-width="1.800"/><path data-t="moc" stroke="${GO}" stroke-width="3"/><path data-t="moi1" fill="#ff8f7a" stroke="${GO}" stroke-width="2"/></svg><div data-t="phao">${PHAO}</div><div data-t="us" class="plate" style="left:auto;right:16px;top:56px"><b>Mồi</b><div data-t="mois" class="ammo"></div></div><div data-t="quota" class="plate" style="left:auto;right:16px;top:14px"></div>
      <div data-t="luc" class="luc"><b></b><i></i></div><div data-t="cang" class="cang"><span></span><i></i><b data-t="cangt"></b></div><div data-t="the" class="the"></div><div data-t="chon" class="chon"></div>`;
    document.body.append(s, f); this.el = {}; f.querySelectorAll('[data-t]').forEach((e) => { this.el[e.dataset.t] = e; }); this.el.cangv = this.el.cang.querySelector('i'); this.el.lucv = this.el.luc.querySelector('i');
    this.mo = Math.min(SOCA.VUNG.length - 1, Math.max(0, cau.best || 0)); this.sky(0); this.choose(); $('hud').classList.add('on', 'wide'); this.seat(pets[0]); pets[0].say('cauvao', {}, false);
  },
  inside(x, y) { const b = this.rect; return x > b[0] && x < b[2] && y > b[1] && y < b[3]; },
  X(x) { return this.rect[0] + x * this.k; }, Y(y) { return this.rect[1] + y * this.k; }, // toạ độ phông 1240x640 sang màn hình
  tell(s, sec = 2) { this.note = s; this.noteTill = T + sec; },
  sky(i) { for (const [k, v] of Object.entries(NUOC[i])) this.stage.style.setProperty('--' + k, v); this.stage.querySelectorAll('[data-v]').forEach((e) => { e.style.opacity = +e.dataset.v === i ? 1 : 0; }); },
  choose() { // chọn vùng đã mở
    this.phase = 'chon'; const c = this.el.chon; c.style.display = ''; c.innerHTML = '<h3>Chọn chỗ câu</h3><div></div>'; c.lastChild.style.zoom = clampTo(this.k * 1.05, 0.55, 1);
    c.lastChild.append(...SOCA.VUNG.map((v, i) => { const e = document.createElement('div'), open = i <= this.mo; e.className = 'cho' + (open ? '' : ' khoa'); e.dataset.i = i; e.style.background = `linear-gradient(${NUOC[i].a}, ${NUOC[i].b} 45%, ${NUOC[i].n1} 46%, ${NUOC[i].n2})`; e.innerHTML = `<svg viewBox="-110 -62 220 124">${SOCA.ve(v.trum)}</svg><b></b>`; e.querySelector('b').textContent = open ? v.name : 'Hạ trùm vùng trước'; if (v.gia && open) { const q = document.createElement('u'); q.textContent = `+${v.gia} ★ mỗi con`; e.append(q); } return e; }));
  },
  enter(i) { this.vung = i; this.num = 0; this.boss = false; this.bossAt = 0; this.sky(i); this.front.classList.toggle('dem', i === 3 || i === 5); this.el.chon.style.display = 'none'; this.clearFish(); for (let k = 0; k < 6; k++) this.spawn(k < 5 ? undefined : true); this.ready(); this.tell(`${SOCA.VUNG[i].name}: bắt ${CAU_CAN} con để gọi cá trùm`, 3); },
  ready() { this.phase = 'san'; this.hold = false; this.hook = null; this.fish = null; this.cang = 0; },
  /* ---- Cá bơi ---- */
  clearFish() { for (const c of this.cas) c.el.remove(); this.cas = []; },
  spawn(any, id) {
    if (!id) { const l = Object.keys(SOCA.CA).filter((k) => SOCA.CA[k].v === this.vung && !SOCA.CA[k].trum), w = l.map((k) => [0, 10, 6, 3][SOCA.CA[k].r]); let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while ((r -= w[i]) > 0) i++; id = l[i]; }
    const s = SOCA.CA[id], q = Math.random() ** 1.6, kg = s.kg[0] + (s.kg[1] - s.kg[0]) * q, z = (s.trum ? 1.5 : 0.62 + 0.16 * s.r + q * 0.22) * (s.v === 0 && !s.trum ? 0.95 : 1), el = document.createElement('div'); el.className = 'ca bong'; el.innerHTML = `<svg viewBox="-110 -65 220 130" width="${220 * z * this.k}">${SOCA.ve(id)}</svg>`; this.el.ca.append(el);
    const c = { id, s, kg: kg < 1 ? Math.round(kg * 100) / 100 : Math.round(kg * 10) / 10, z, el, ong: !s.trum && Math.random() < 0.05, dir: pick([-1, 1]), y: clampTo(290 + s.d * 270 + rand(-45, 45), 292, 575), v: rand(26, 52), ph: rand(0, 6), t: 0, mode: 'boi', rot: 0 }; c.x = any === undefined || s.trum ? rand(400, 1180) : c.dir > 0 ? 300 : 1320; if (s.trum) c.x = 1330, c.dir = -1; if (c.ong) el.classList.add('ong'); this.cas.push(c); return c;
  },
  swim(c, dt) {
    c.t += dt; const wig = Math.sin(T * 3 + c.ph);
    if (c.mode === 'boi') { c.x += c.dir * c.v * dt; c.y += Math.sin(T * 0.7 + c.ph) * 7 * dt; if (c.x < 330) c.dir = 1; else if (c.x > 1190) c.dir = -1; c.rot = wig * 3; }
    else if (c.mode === 'chay') { c.x += c.dir * 420 * dt; if (c.x < 260 || c.x > 1330 || c.t > 2.2) { if (c.s.trum) { c.mode = 'boi'; c.x = clampTo(c.x, 340, 1190); } else { c.el.remove(); this.cas = this.cas.filter((q) => q !== c); this.spawn(true); return; } } }
    else if (c.mode === 'toi' && this.hook) { const dx = this.hook.x - c.x, dy = this.hook.y - c.y, off = c.s.a * c.z * 0.98; c.dir = dx > 0 ? 1 : -1; const gx = this.hook.x - c.dir * off, ex = gx - c.x, d = Math.hypot(ex, dy), v = Math.min(d * 2.2, 92); c.x += ex / (d || 1) * v * dt; c.y += dy / (d || 1) * v * dt; c.rot = wig * 3; if (d < 5) this.arrive(c); }
  },
  paint(c) { const k = this.k; c.el.style.transform = `translate(${(c.x - 110 * c.z) * k}px, ${(c.y - 65 * c.z) * k}px) scaleX(${c.dir}) rotate(${c.rot}deg) scaleY(${1 + Math.sin(T * 7 + c.ph) * 0.03})`; },
  /* ---- NPC trên cầu gỗ ---- */
  seat(p) { p.interrupt(); p.trip = null; p.stay = null; p.chaseEnd = 0; p.perch = null; p.soft = false; p.after = null; p.vx = p.vy = p.rot = p.lie = 0; p.greeted = true; p.duelH = 196 * this.k; p.art.setHeight(p.H); p.dress(); this.npc = p; p.set('cau'); p.dir = 1; p.cauPose = 'cau'; p.kick = 0; emit('dust', 6, p.x, p.y - p.H * 0.3, p.H * 0.2); p.x = this.X(132); p.y = this.Y(240); },
  move(p, dt) { if (p !== this.npc) { this.release(p, 'idle'); return; } p.x = this.X(132); p.y = this.Y(240); p.dir = 1; const g = this.phase === 'keo' ? 0.25 + this.cang * 0.75 : this.phase === 'luc' ? -0.5 * this.luc : 0; p.kick = approach(p.kick || 0, g, 9, dt); if (p.cauPose !== 'cau' && T > p.cauTill) p.cauPose = 'cau'; },
  mood(name, sec) { const p = this.npc; if (p) { p.cauPose = name; p.cauTill = T + sec; p.since = T; } },
  release(p, then) { if (!p.duelH) return; p.duelH = 0; p.cauPose = ''; p.kick = 0; p.art.setHeight(p.H); if (p.state === 'cau') p.floatDown(then); },
  /* ---- Điều khiển ---- */
  down(x, y) {
    const f = this.phase; this.hold = true;
    if (f === 'chon') { const e = document.elementsFromPoint(x, y).find((q) => q.classList && q.classList.contains('cho')) || [...this.el.chon.querySelectorAll('.cho')].find((q) => { const r = q.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; }); if (!e) return; if (+e.dataset.i > this.mo) { gunSound('click'); return; } gunSound('go'); this.enter(+e.dataset.i); }
    else if (f === 'san') { this.phase = 'luc'; this.luc = 0; this.lt = 0; }
    else if (f === 'chim') { this.phase = 'cho'; this.wt = 0; this.look = 0.5; gunSound('tick'); }
    else if (f === 'cho') { this.tell('Kéo lên, câu lại chỗ khác', 1.2); this.back(); }
    else if (f === 'ria') { this.tell('Giật sớm quá, nó chạy mất rồi!', 1.8); this.npc.say('causom', {}, false); this.scare(); this.back(); }
    else if (f === 'can') this.strike();
    else if (f === 'the' && T > this.cardAt) this.closeCard();
  },
  up() { if (!this.on) return; this.hold = false; if (this.phase === 'luc') { this.cast(); } },
  cast() { this.phase = 'bay'; this.ft = 0; const tx = 330 + this.luc * 850; this.to = tx; this.hook = { x: tx, y: 252, bx: 0, by: 0 }; gunSound('nem'); },
  back() { this.phase = 'thu'; this.ft = 0; this.hold = false; gunSound('reel'); },
  scare(all) { const c = this.fish; this.fish = null; for (const q of this.cas) if (q === c || (all && Math.abs(q.x - this.hook.x) < 160)) { q.mode = 'chay'; q.t = 0; q.dir = q.x < this.hook.x ? -1 : 1; } },
  lose(why, line) { this.moi--; this.tell(why, 2.4); if (line) this.npc.say(line, {}, false); this.mood('tired', 1.8); this.scare(); this.back(); },
  arrive(c) { c.mode = 'can'; c.x = this.hook.x - c.dir * c.s.a * c.z * 0.98; this.phase = 'ria'; this.nib = Math.floor(rand(c.s.trum ? 2 : 0, 2.4 + Math.min(3.4, this.vung * 0.5))); this.at = T + rand(0.4, 1.1); this.dip = 0; },
  strike() { // giật cần trúng lúc
    const c = this.fish, q = T - this.biteAt, fast = q < 0.28; c.mode = 'keo'; c.el.classList.remove('bong'); this.phase = 'keo'; this.xa = c.s.xa; this.cang = 0.42; this.dut = 0; this.long = 0; this.pull = 0; this.kieu = null; this.next = T + (fast ? 1.6 : 1); this.seq = Math.floor(rand(0, 9)); this.gold = 0; this.fight = 0; this.rung = 0; gunSound('hit'); emit('star', 5, this.X(this.hook.x), this.Y(252), 16); if (fast) { this.xa *= 0.88; this.tell('Giật chuẩn! Cá choáng một chút', 1.4); } else this.tell('Dính rồi! Giữ chuột để kéo, thả ra khi dây căng', 2);
    this.npc.say(c.s.trum ? 'cautrum' : 'caudinh', {}, false);
  },
  pullStep(dt) { // vật lộn với cá
    const c = this.fish, s = c.s, lv = this.vung, W = Math.min(1, this.xa / s.xa); this.fight += dt;
    if (!this.kieu && T > this.next) { this.kieu = s.kieu[this.seq++ % s.kieu.length]; this.kt = T; const warn = Math.max(0.42, 0.55 - lv * 0.05); this.war = warn; this.dur = this.kieu === 'lao' ? 1.15 + 0.35 * s.luc : this.kieu === 'lan' ? 1.1 : 0.75; gunSound('bite'); this.tell({ lao: 'Nó sắp chạy, thả lỏng!', lan: 'Nó lặn xuống, kéo mạnh!', nhay: 'Nó sắp nhảy, thả tay ra!' }[this.kieu], warn + this.dur); }
    let pull = 0, act = ''; if (this.kieu) { const u = T - this.kt; if (u > this.war) act = this.kieu; if (u > this.war + this.dur) { this.kieu = null; act = ''; this.next = T + s.nghi * rand(0.75, 1.3) * (s.trum && W < 0.4 ? 0.7 : 1); } }
    if (act === 'lao') pull = s.luc; else if (act === 'nhay') pull = s.luc * 1.7; else if (act === 'lan') pull = -s.luc; this.act = act;
    const up = 0.5 + s.luc * 0.12 + Math.sin(this.fight * 2.3) * 0.08, d = this.hold ? up + Math.max(0, pull) * 0.72 + Math.min(0, pull) * 0.72 : -0.72 + Math.max(0, pull) * 0.42 + Math.min(0, pull) * 0.35; this.cang = clampTo(this.cang + d * dt, 0, 1);
    const vang = this.cang > VANG[0] && this.cang < VANG[1], v = 2.15 * (vang ? 1.6 : this.cang < 0.2 ? 0.5 : 1); if (this.hold) { this.xa -= v * (pull > 0 ? 0.35 : 1) * dt; if (this.rt === undefined || T > this.rt) { this.rt = T + 0.11; gunSound('ro'); } } else if (pull > 0) this.xa = Math.min(s.xa * 1.15, this.xa + pull * 1.3 * dt); if (vang) this.gold += dt;
    if (this.cang >= 0.999) { this.dut += dt; if (this.dut > 0.26) { gunSound('snap'); this.lose('Đứt dây! Thấy đỏ thì thả tay ra', 'caudut'); return; } } else this.dut = Math.max(0, this.dut - dt * 0.5);
    if (this.cang <= 0.001) { this.long += dt; if (this.long > 1.15) { this.lose('Dây chùng quá, cá thoát mất rồi', 'cauthoat'); return; } } else this.long = Math.max(0, this.long - dt);
    const tx = 285 + Math.max(0, this.xa / s.xa) * Math.max(120, this.to - 285), deep = act === 'lan' ? 560 : act === 'nhay' ? 252 - Math.sin(Math.PI * clampTo((T - this.kt - this.war) / this.dur, 0, 1)) * 120 : 300 + s.d * 200 * W + Math.sin(T * 5) * 10; c.x = approach(c.x, tx + (act === 'lao' ? 46 : 0) + Math.sin(T * 9) * 7, act ? 5 : 3, dt); const oy = c.y; c.y = approach(c.y, deep, act === 'nhay' ? 13 : 4, dt); c.dir = act === 'lao' ? 1 : this.hold ? -1 : c.dir; c.rot = clampTo((c.y - oy) / dt * 0.12, -42, 42) + Math.sin(T * 22) * (act ? 9 : 4); if ((oy < 250) !== (c.y < 250)) { this.splash(c.x, act === 'nhay' ? 8 : 5); }
    this.hook.x = c.x + c.dir * c.s.a * c.z * 0.92; this.hook.y = c.y; if (this.kieu && !act) c.rot += Math.sin(T * 50) * 6;
    if (this.xa <= 0) this.caught();
  },
  splash(x, n) { gunSound('splash'); emit('drop', n, this.X(x), this.Y(248), 22 * this.k + 6); },
  caught() {
    const c = this.fish, s = c.s, first = !(this.so && this.so[c.id]), old = this.so && this.so[c.id] ? this.so[c.id][1] : 0, rec = !first && c.kg > old, near = this.gold / Math.max(1, this.fight) > 0.45, stars = (s.trum ? [8, 12, 18, 30, 45, 65, 100][s.v] : s.r * (s.v > 3 ? 2 : 1) + (s.v > 1 ? 1 : 0) + (SOCA.VUNG[s.v].gia || 0)) + (near ? 1 : 0) + (first ? 2 : 0) + (c.ong ? (s.v > 3 ? 20 : 8) : 0);
    this.stars += stars; this.total++; if (this.so) this.so[c.id] = [(first ? 0 : this.so[c.id][0]) + 1, Math.max(old, c.kg)]; chibi.ca(c.id, c.kg); chibi.task('ca', 1); this.splash(290, 8); gunSound('go'); this.fish = null; c.el.remove(); this.cas = this.cas.filter((q) => q !== c);
    if (s.trum) { this.bosses++; this.best = Math.max(this.best || 0, s.v + 1); this.mo = Math.min(SOCA.VUNG.length - 1, this.best); chibi.stat('cau_trum', s.v + 1); this.moi = Math.min(7, this.moi + 3); } else { this.num++; if (this.num < CAU_CAN) this.spawn(true); }
    const e = this.el.the; e.innerHTML = `<svg viewBox="-110 -65 220 130">${SOCA.ve(c.id)}</svg><div><em></em><b></b><span></span></div>`; e.querySelector('em').textContent = c.ong ? 'Cá óng ánh!' : first ? 'Loài mới!' : rec ? 'Kỷ lục mới!' : near ? 'Kéo đẹp!' : 'Câu được'; e.querySelector('b').textContent = s.name; e.querySelector('span').textContent = `${String(c.kg).replace('.', ',')} kg   +${stars} ★`; e.classList.add('on'); e.classList.toggle('ong', c.ong); if (s.trum) e.classList.add('trum'); else e.classList.remove('trum');
    this.noteTill = 0; this.phase = 'the'; this.cardAt = T + 0.6; this.cardEnd = T + (s.trum ? 4.2 : 2.6); this.wasBoss = !!s.trum; this.hold = false; this.cang = 0; this.mood(s.trum ? 'dance' : 'happy', 3); this.npc.say(s.trum ? 'cauhatrum' : first ? 'cauloaimoi' : 'caudc', { ca: s.name }, false); emit('star', s.trum ? 14 : 6, this.npc.x, this.npc.y - this.npc.H * 0.7, this.npc.H * 0.5);
  },
  closeCard() {
    this.el.the.classList.remove('on'); this.hook = null;
    if (this.wasBoss) { if (this.vung === SOCA.VUNG.length - 1) { this.phase = 'xong'; this.at = T + 4.5; this.settle(true); this.tell('Thuỷ thần của mọi vùng nước!', 4.5); this.mood('dance', 5); for (let i = 0; i < 4; i++) emit('star', 7, rand(this.rect[0], this.rect[2]), rand(this.rect[1], this.rect[3]), 70); } else this.enter(this.vung + 1); return; }
    this.ready(); if (this.num >= CAU_CAN && !this.boss) { this.boss = true; for (const c of this.cas) { c.mode = 'chay'; c.t = 0; c.gone = true; } this.bossAt = T + 1.5; gunSound('boom'); for (const e of [this.stage, this.front]) { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); } this.tell(`Cá trùm tới! ${SOCA.CA[SOCA.VUNG[this.vung].trum].name}`, 3.4); this.npc.say('cauthaytrum', {}, false); }
  },
  /* ---- Tính thưởng, dọn dẹp ---- */
  settle(full) { if (this.saved) return; this.saved = true; wallet(this.stars); if (full) { chibi.task('van', 'cau'); for (const p of pets) p.gain(3 + this.bosses * 2); } },
  close(then) { this.on = false; const p = this.npc; this.npc = null; if (p) this.release(p, then); for (const e of [this.stage, this.front]) if (e) e.remove(); this.stage = this.front = null; this.cas = []; $('hud').classList.remove('on', 'wide'); },
  stop() { if (!this.on) return; this.settle(false); this.close('idle'); },
  step(dt) {
    if (!this.on) return; const p = this.npc; if (!pets.includes(p)) { this.stop(); return; } if (p.state !== 'cau') this.seat(p);
    const f = this.phase, h = this.hook; if (this.bossAt && T > this.bossAt) { this.bossAt = 0; this.clearFish(); this.spawn(true, SOCA.VUNG[this.vung].trum); } for (const c of [...this.cas]) this.swim(c, dt);
    if (f === 'luc') { this.lt += dt; const q = this.lt * 0.85 % 2; this.luc = q < 1 ? q : 2 - q; }
    else if (f === 'bay') { this.ft += dt / 0.62; if (this.ft >= 1) { this.phase = 'chim'; h.y = 262; this.splash(this.to, 4); } }
    else if (f === 'chim') { h.y += 105 * dt; if (h.y >= 580) { h.y = 580; this.phase = 'cho'; this.wt = 0; this.look = 0.5; } }
    else if (f === 'cho') {
      this.wt += dt; if (!this.fish && (this.look -= dt) <= 0) { this.look = 0.35; const l = this.cas.filter((c) => c.mode === 'boi' && !c.gone && Math.abs(c.x - h.x) < (c.s.trum ? 330 : 185) && Math.abs(c.y - h.y) < (c.s.trum ? 200 : 88)); if (l.length && Math.random() < 0.55) { this.fish = l.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; this.fish.mode = 'toi'; } }
    } else if (f === 'ria') { this.dip = Math.max(0, this.dip - dt * 4); if (T > this.at) { if (this.nib-- > 0) { this.dip = 0.45; gunSound('tick'); this.at = T + rand(0.45, 1.15); } else { this.phase = 'can'; this.biteAt = T; this.dip = 1; gunSound('bite'); emit('text', 1, this.X(h.x), this.Y(212), 2, '!'); this.splash(h.x, 3); } } }
    else if (f === 'can') { if (T - this.biteAt > this.fish.s.win) this.lose('Trễ mất rồi, nó ăn hết mồi!', 'cautre'); }
    else if (f === 'keo') this.pullStep(dt);
    else if (f === 'thu') { this.ft += dt / 0.55; if (this.ft >= 1) { if (this.moi <= 0) { this.phase = 'het'; this.at = T + 3.4; this.settle(true); this.tell(`Hết mồi! Câu được ${this.total} con`, 3.4); this.mood('happy', 3); p.say('cauhet', {}, false); } else this.ready(); } }
    else if (f === 'the') { if (T > this.cardEnd) this.closeCard(); }
    else if (f === 'het' || f === 'xong') { if (T > this.at) { this.close(f === 'xong' ? 'dance' : 'happy'); return; } }
    if (!this.on) return; for (const c of this.cas) this.paint(c); this.draw(dt); const q = $('hud').children, ff = this.phase;
    q[0].textContent = ff === 'chon' ? 'Câu cá' : SOCA.VUNG[this.vung].name; q[1].textContent = `${this.stars} ★`;
    q[2].textContent = T < this.noteTill ? this.note : { chon: 'Bấm vào một vùng nước', san: 'Giữ chuột lấy đà rồi thả để quăng', luc: 'Thả ra để quăng!', bay: '...', chim: 'Đang chìm, bấm để dừng ở độ sâu này', cho: this.wt > 9 ? 'Chưa có cá, bấm để kéo lên câu lại' : 'Chờ cá tới...', ria: 'Đang rỉa mồi, đừng giật vội!', can: 'Giật ngay!', keo: 'Giữ để kéo, thả để chùng dây', thu: '...', the: 'Bấm để câu tiếp' }[ff] || '';
  },
  draw(dt) {
    const E = this.el, k = this.k, p = this.npc, o = this.rect, f = this.phase, h = this.hook, hx = p.x - o[0] + p.H * 0.2, hy = p.y - o[1] - p.H * 0.37, on = f !== 'chon'; let bend = f === 'keo' ? this.cang : 0, a = f === 'luc' ? -0.9 - this.luc * 1.1 : f === 'bay' ? -0.9 + Math.min(1, this.ft * 4) * 0.5 : -0.72 - bend * 0.25; if (p.cauPose !== 'cau') a = -1;
    const L = 215 * k, mx = hx + Math.cos(a) * L * 0.55, my = hy + Math.sin(a) * L * 0.55, tx = hx + Math.cos(a + bend * 0.75) * L * (1 - bend * 0.1), ty = hy + Math.sin(a + bend * 0.75) * L * (1 - bend * 0.16) + bend * 30 * k, rod = `M${hx - Math.cos(a) * 20 * k} ${hy - Math.sin(a) * 20 * k} Q${mx} ${my} ${tx} ${ty}`; E.can1.setAttribute('d', rod); E.can2.setAttribute('d', rod); E.day.style.display = on ? '' : 'none';
    let bx, by, line = '', hook = null; if (!h || f === 'san' || f === 'luc') { bx = tx + (f === 'luc' ? -26 * this.luc * k : 0); by = ty + 46 * k + Math.sin(T * 2) * 2; line = `M${tx} ${ty} L${bx} ${by}`; }
    else if (f === 'bay' || f === 'thu') { const q = Math.min(1, this.ft), e = f === 'bay' ? q : 1 - q, X = (f === 'bay' ? this.to : h.x) * k, Y = f === 'bay' ? 250 * k : Math.min(h.y, 250) * k; bx = tx + (X - tx) * e; by = ty + (Y - ty) * e - Math.sin(Math.PI * e) * 120 * k; line = `M${tx} ${ty} Q${(tx + bx) / 2} ${Math.min(ty, by) - 30 * k} ${bx} ${by}`; }
    else if (f === 'keo') { bx = h.x * k; by = h.y * k; const sag = (1 - this.cang) * 60 * k, j = this.cang > 0.9 ? Math.sin(T * 90) * 2 : 0; line = `M${tx} ${ty} Q${(tx + bx) / 2} ${(ty + by) / 2 + sag + j} ${bx} ${by}`; }
    else if (['chim', 'cho', 'ria', 'can'].includes(f)) { bx = h.x * k; by = (250 + (this.dip || 0) * 26 * (f === 'cho' || f === 'chim' ? 0 : 1) + Math.sin(T * 2.4) * 2.5) * k; line = `M${tx} ${ty} Q${(tx + bx) / 2} ${(ty + by) / 2 + 26 * k} ${bx} ${by - 14 * k} M${bx} ${by} L${bx} ${h.y * k}`; hook = [bx, h.y * k]; }
    E.cuoc.setAttribute('d', line); E.cuoc.setAttribute('stroke', f === 'keo' && this.cang > VANG[1] ? '#ff6b5c' : '#fff'); E.phao.style.display = on && !['keo', 'the', 'het', 'xong'].includes(f) ? '' : 'none'; E.phao.style.transform = `translate(${bx - 14}px, ${by - 26}px) scale(${Math.max(0.75, k)})`;
    E.moc.setAttribute('d', hook ? `M${hook[0]} ${hook[1]} v9 q0 8 -8 6` : ''); E.moi1.setAttribute('d', hook ? `M${hook[0] - 5} ${hook[1] + 4} q6 -8 11 0 q-1 10 -7 11 q-5 -4 -4 -11z` : '');
    E.us.style.display = E.quota.style.display = on ? '' : 'none'; const ms = `${this.moi}`; if (this.shown !== ms) { this.shown = ms; E.mois.innerHTML = Array.from({ length: Math.max(CAU_MOI, this.moi) }, (_, i) => `<i class="${i < this.moi ? '' : 'no'}"></i>`).join(''); } E.quota.textContent = this.boss ? `Trùm: ${SOCA.CA[SOCA.VUNG[this.vung].trum].name}` : `Đã bắt ${this.num}/${CAU_CAN}`;
    E.luc.style.display = f === 'luc' ? '' : 'none'; if (f === 'luc') { E.lucv.style.left = this.luc * 100 + '%'; const mark = E.luc.firstChild; mark.textContent = 'Lực quăng'; E.luc.style.left = 300 * k + 'px'; E.luc.style.width = 880 * k + 'px'; }
    E.cang.style.display = f === 'keo' ? '' : 'none'; if (f === 'keo') { E.cangv.style.left = `calc(${this.cang * 100}% - 7px)`; E.cang.classList.toggle('nguy', this.cang > VANG[1] || this.cang < 0.06); E.cangt.textContent = `Còn ${Math.max(0, this.xa).toFixed(0)} m`; }
  }
};
