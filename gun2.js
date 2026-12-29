// Đấu súng đánh nhóm: ba bản đồ 1 chọi 2, 1 chọi 3. Có 3 tim; thấy dấu ! trên đầu ai thì người đó sắp bắn.
// Đưa chuột về bao súng là núp sau thùng gỗ (vừa nạp đạn vừa tránh đạn), kéo ra thì bắn trả.
// n: số địch, acc: tỉ lệ trúng, aim: ngắm bao lâu, gap: nghỉ giữa hai lần bắn, cach: hai người bắn cách nhau ít nhất, hp: số phát phải trúng, nup: địch nấp sau vật cản, di: địch chạy qua lại, thuong: có màn bắn chai
const GV = (h, x = '') => `<svg viewBox="0 0 1240 640" preserveAspectRatio="none" stroke="${GO}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none" ${x}>${h}<g data-t="weed" style="display:none"></g></svg>`;
const VAT = { // vật cản, gốc ở giữa chân; rộng khoảng 200, cao khoảng 250
  goong: '<circle cx="-58" cy="-20" r="22" fill="#5e6b7d"/><circle cx="58" cy="-20" r="22" fill="#5e6b7d"/><circle cx="-58" cy="-20" r="7" fill="#b9c4d0"/><circle cx="58" cy="-20" r="7" fill="#b9c4d0"/><path d="M-106 -196 H106 L84 -42 H-84Z" fill="#8a6248"/><path d="M-112 -204 H112 V-184 H-112Z M-90 -58 H90 V-42 H-90Z" fill="#5e6b7d"/><path d="M-62 -182 L-54 -60 M0 -182 V-60 M62 -182 L54 -60" stroke-width="3" opacity=".5"/><path d="M-100 -204 Q-92 -236 -62 -228 Q-50 -258 -14 -246 Q14 -264 34 -240 Q68 -248 74 -224 Q98 -226 100 -204Z" fill="#8d8798"/><path d="M-60 -216 l12 -10 l10 9 l-8 10z M0 -230 l14 -8 l8 12 l-14 6z M52 -218 l12 -7 l8 10 l-12 5z" fill="#ffd34d" stroke-width="3"/>',
  thung: '<path d="M-96 0 V-124 H96 V0Z" fill="#c08a55"/><path d="M-96 -124 H96 V-104 H-96Z M-96 -20 H96 V0 H-96Z" fill="#a06d3f"/><path d="M-82 -104 L82 -20 M82 -104 L-82 -20" stroke-width="13"/><path d="M-82 -104 L82 -20 M82 -104 L-82 -20" stroke="#a06d3f" stroke-width="6"/><path d="M-80 -124 V-242 H80 V-124Z" fill="#cd9861"/><path d="M-80 -242 H80 V-224 H-80Z M-80 -142 H80 V-124 H-80Z" fill="#a06d3f"/><path d="M-28 -224 V-142 M28 -224 V-142" stroke-width="3" opacity=".5"/><path d="M-20 -198 h40 v28 h-40z" fill="#fff3dc" stroke-width="3"/><path d="M-11 -190 h22 M-11 -180 h14" stroke-width="3"/>',
  da: '<path d="M-112 0 Q-124 -76 -88 -120 Q-90 -190 -44 -204 Q-24 -254 26 -240 Q74 -238 76 -182 Q116 -146 106 -86 Q120 -40 108 0Z" fill="#a8605a"/><path d="M-88 -120 Q-54 -108 -40 -132 M76 -182 Q42 -168 40 -140 M-60 -40 Q-30 -56 0 -38 M50 -70 Q76 -78 98 -66" stroke-width="3.400" opacity=".55"/><path d="M-60 -184 Q-36 -226 6 -224" stroke="#d58a78" stroke-width="7"/>'
};
const canhMo = GV(`<defs><radialGradient id="mogl"><stop offset="0" stop-color="#ffd97a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/></radialGradient></defs>
  <rect width="1240" height="640" fill="#4b3a45" stroke="none"/><path d="M0 0 H1240 V120 Q1130 190 1040 120 Q940 60 860 118 Q760 170 640 96 Q520 40 420 110 Q300 170 200 96 Q110 60 0 150Z" fill="#33283a" stroke="none"/><path d="M-10 470 Q160 400 300 450 Q470 380 620 440 Q800 390 930 446 Q1090 396 1250 460 V650 H-10Z" fill="#5c4752" stroke="none"/>
  <path d="M470 470 V280 Q470 150 620 150 Q770 150 770 280 V470Z" fill="#1d1826"/><path d="M500 470 V292 Q504 184 620 182 Q736 184 740 292 V470Z" fill="#14101c" stroke="none"/><circle cx="620" cy="330" r="80" fill="url(#mogl)" stroke="none" opacity=".5"/>
  <g>${[[120, 470], [350, 456], [880, 456], [1120, 470]].map(([x, y]) => `<path d="M${x - 58} ${y} V150 M${x + 58} ${y} V150" stroke-width="30"/><path d="M${x - 58} ${y} V150 M${x + 58} ${y} V150" stroke="#a8764a" stroke-width="22"/><path d="M${x - 92} 150 H${x + 92}" stroke-width="34"/><path d="M${x - 92} 150 H${x + 92}" stroke="#bd8755" stroke-width="26"/><path d="M${x - 50} 200 L${x - 14} 164 M${x + 50} 200 L${x + 14} 164" stroke-width="14"/><path d="M${x - 50} 200 L${x - 14} 164 M${x + 50} 200 L${x + 14} 164" stroke="#a8764a" stroke-width="7"/>`).join('')}</g>
  <g>${[[120, 214], [350, 208], [880, 208], [1120, 214]].map(([x, y]) => `<circle cx="${x}" cy="${y + 14}" r="120" fill="url(#mogl)" stroke="none"/><path d="M${x} 166 V${y - 14}" stroke-width="3"/><path d="M${x - 15} ${y - 12} H${x + 15} L${x + 11} ${y + 26} H${x - 11}Z" fill="#ffe08a"/><path d="M${x - 18} ${y - 12} H${x + 18} M${x - 14} ${y + 27} H${x + 14}" stroke-width="7"/>`).join('')}</g>
  <g fill="#ffd34d" stroke-width="3">${[[235, 330, 1], [262, 366, 0.7], [820, 300, 1.1], [1010, 340, 0.8], [36, 300, 0.9], [1216, 330, 1], [560, 116, 0.8]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-18 6 L-8 -14 L8 -16 L20 -2 L12 14 L-8 16Z"/>`).join('')}</g>
  <g fill="#7fd6e8" stroke-width="3"><path d="M222 452 l10 -44 l14 -6 l6 50z M246 454 l18 -30 l12 6 l-4 28z M1000 452 l-8 -36 l12 -10 l14 44z M984 456 l-14 -22 l-10 8 l6 18z"/></g>
  <path d="M-10 476 Q300 456 620 466 T1250 474 V650 H-10Z" fill="#7d6157"/><path d="M596 468 L250 650 M644 468 L990 650" stroke-width="15"/><path d="M596 468 L250 650 M644 468 L990 650" stroke="#a9b4c2" stroke-width="7"/><path d="M572 488 H668 M534 512 H706 M480 544 H760 M410 588 H830" stroke-width="13"/><path d="M572 488 H668 M534 512 H706 M480 544 H760 M410 588 H830" stroke="#8f6340" stroke-width="7"/><g data-t="cl"></g><g data-t="bui" fill="#ffe9b0" stroke="none" opacity=".5">${Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 173) % 1240}" cy="${120 + (i * 97) % 380}" r="${1.6 + i % 3}"/>`).join('')}</g>`);
const nuiTau = (x) => `<path d="M${x} 470 V350 L${x + 120} 268 L${x + 210} 340 L${x + 330} 236 L${x + 470} 350 L${x + 590} 290 L${x + 700} 360 L${x + 860} 250 L${x + 1000} 350 L${x + 1110} 300 L${x + 1242} 350 V470Z" fill="#b0637e" stroke="none"/>`, xuongRong = (x) => [[90, 1], [330, 0.7], [560, 1.15], [840, 0.85], [1090, 1]].map(([a, s]) => `<g transform="translate(${x + a} 486) scale(${s})"><path d="M-13 0 V-96 Q-13 -112 0 -112 Q13 -112 13 -96 V0Z" fill="#6f9a5c"/><path d="M-13 -40 H-26 Q-38 -40 -38 -54 V-72 M13 -52 H24 Q36 -52 36 -66 V-84" stroke-width="19"/><path d="M-13 -40 H-26 Q-38 -40 -38 -54 V-72 M13 -52 H24 Q36 -52 36 -66 V-84" stroke="#6f9a5c" stroke-width="11"/></g>`).join('');
const canhTau = GV(`<defs><linearGradient id="tausky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4a94"/><stop offset=".6" stop-color="#f08a78"/><stop offset="1" stop-color="#ffd58a"/></linearGradient></defs><rect width="1240" height="480" fill="url(#tausky)" stroke="none"/><circle cx="880" cy="270" r="96" fill="#ffe9a8" opacity=".35" stroke="none"/><circle cx="880" cy="270" r="66" fill="#ffe9a8" stroke="none"/><g data-t="cl"><path d="M160 110 q-16 -2 -14 -16 q8 -12 22 -6 q10 -22 34 -14 q20 -12 32 8 q20 -4 22 16 q2 12 -12 12z M980 90 q-16 -2 -14 -16 q8 -12 22 -6 q10 -22 34 -14 q20 -12 32 8 q20 -4 22 16 q2 12 -12 12z" fill="#ffc9b8" stroke="none" opacity=".9"/></g>
  <g data-t="nui">${nuiTau(0)}${nuiTau(1240)}</g><path d="M-10 462 H1250 V560 H-10Z" fill="#d98f62" stroke="none"/><g data-t="xr">${xuongRong(0)}${xuongRong(1240)}</g>
  <g data-t="khoi" fill="#fff" stroke="none" opacity=".75"></g>
  <g data-t="toa"><path d="M-20 330 H86 V486 H-20Z" fill="#8a3f45"/><path d="M-30 330 H98 L86 306 H-30Z" fill="#5a2c3a"/><path d="M4 356 h46 v44 h-46z" fill="#ffe08a"/><path d="M-20 430 H86" stroke="#f2bf4b" stroke-width="6"/><path d="M-20 486 H1260 V528 H-20Z" fill="#9c6a45"/><path d="M-20 486 H1260" stroke="#d9a06a" stroke-width="7"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 80 + 30} 492 V524" stroke-width="3" opacity=".45"/>`).join('')}<path d="M-20 528 H1260 V552 H-20Z" fill="#4a4560"/><path d="M200 486 V424 M420 486 V424 M640 486 V424 M860 486 V424 M1080 486 V424 M-20 432 H1260" stroke-width="10"/><path d="M200 486 V424 M420 486 V424 M640 486 V424 M860 486 V424 M1080 486 V424 M-20 432 H1260" stroke="#6b7488" stroke-width="4"/></g>
  <path d="M-10 552 H1250 V650 H-10Z" fill="#a8674f" stroke="none"/><path d="M-10 552 H1250 V590 H-10Z" fill="#6b3f48" stroke="none" opacity=".55"/><g data-t="banh">${[130, 270, 560, 700, 990, 1130].map((x) => `<g transform="translate(${x} 582)"><circle r="42" fill="#5e6b7d"/><circle r="30" fill="#8794a6"/><g class="nan"><path d="M-30 0 H30 M0 -30 V30 M-21 -21 L21 21 M21 -21 L-21 21" stroke-width="5"/></g><circle r="9" fill="#f2bf4b"/></g>`).join('')}</g><path d="M-10 624 H1250" stroke-width="13"/><path d="M-10 624 H1250" stroke="#c4cdd8" stroke-width="6"/><path d="M-10 630 H1250 V650 H-10Z" fill="#7a5546" stroke="none"/>`);
const canhHem = GV(`<defs><linearGradient id="hemsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e0c26"/><stop offset=".55" stop-color="#6e2440"/><stop offset="1" stop-color="#d0603f"/></linearGradient></defs><rect width="1240" height="480" fill="url(#hemsky)" stroke="none"/><g fill="#ffd9c0" stroke="none">${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 271) % 1240}" cy="${(i * 71) % 220 + 8}" r="${1.4 + i % 3 * 0.7}"/>`).join('')}</g>
  <circle cx="620" cy="170" r="150" fill="#ff8d62" opacity=".16" stroke="none"/><circle cx="620" cy="170" r="104" fill="#ff8d62" stroke="none"/><g fill="#e06a48" stroke="none"><circle cx="588" cy="140" r="20"/><circle cx="654" cy="196" r="27"/><circle cx="650" cy="120" r="11"/></g><g data-t="cl"><path d="M250 190 q20 -22 60 -10 q30 -20 60 4 q-50 14 -120 6z M860 120 q20 -22 60 -10 q30 -20 60 4 q-50 14 -120 6z" fill="#4a1a35" stroke="none" opacity=".8"/></g>
  <path d="M-10 470 V60 Q60 40 110 90 Q170 80 190 160 Q250 180 240 260 Q300 290 280 370 L330 470Z" fill="#6e3345"/><path d="M1250 470 V40 Q1170 30 1130 90 Q1060 90 1050 170 Q980 190 1000 270 Q940 300 960 380 L910 470Z" fill="#6e3345"/><path d="M20 130 Q90 120 120 170 M30 240 Q130 220 190 270 M20 350 Q140 330 220 380 M1220 120 Q1150 116 1116 170 M1216 240 Q1110 220 1060 280 M1220 350 Q1090 330 1020 386" stroke-width="4" opacity=".4"/>
  <path d="M400 470 V372 L430 352 L460 372 V470 M470 470 V372 L500 352 L530 372 V470 M540 470 V372 L570 352 L600 372 V470 M640 470 V372 L670 352 L700 372 V470 M710 470 V372 L740 352 L770 372 V470 M780 470 V372 L810 352 L840 372 V470" fill="#8a5636"/><path d="M392 420 H606 M632 420 H848" stroke-width="16"/><path d="M392 420 H606 M632 420 H848" stroke="#a8704a" stroke-width="8"/><path d="M606 470 V300 M636 470 V300" stroke-width="15"/><path d="M606 470 V300 M636 470 V300" stroke="#8a5636" stroke-width="8"/><path d="M636 306 L716 324 L636 350Z" fill="#c2343a"/><circle cx="660" cy="327" r="7" fill="#fff3dc" stroke-width="2.600"/>
  <path d="M-10 466 Q300 448 620 458 T1250 466 V650 H-10Z" fill="#94505a"/><path d="M540 466 Q560 540 250 650 H1010 Q720 540 710 466Z" fill="#b0686a" stroke="none"/><path d="M420 560 q40 -10 84 0 M720 520 q34 -8 70 0 M860 600 q40 -9 84 0" stroke-width="3" opacity=".3"/>
  <g transform="translate(330 520)"><circle r="120" fill="#ffb45c" opacity=".16" stroke="none"/><path d="M-44 8 L40 -8 M-40 -10 L44 8" stroke-width="17"/><path d="M-44 8 L40 -8 M-40 -10 L44 8" stroke="#8a5636" stroke-width="9"/><g data-t="lua"><path d="M0 -4 Q-34 -8 -24 -38 Q-18 -30 -14 -38 Q-16 -60 2 -74 Q2 -52 14 -46 Q18 -50 18 -56 Q36 -28 22 -10 Q14 -2 0 -4Z" fill="#ff8a3c"/><path d="M0 -5 Q-14 -8 -10 -22 Q-4 -22 0 -36 Q4 -24 11 -22 Q14 -8 0 -5Z" fill="#ffe08a" stroke-width="2.400"/></g></g><g data-t="doi" fill="#2a1030" stroke="none"></g>`);
const DOIBAY = '<path d="M0 0 Q-8 -12 -26 -8 Q-20 -2 -20 6 Q-10 0 -5 8 L0 4 L5 8 Q10 0 20 6 Q20 -2 26 -8 Q8 -12 0 0Z"/>';
const MAN = [
  { ten: 'Thị trấn miền Tây', mo: '1 chọi 1, leo 8 trận', nen: '#7cc8ea, #fdf1d2 55%, #e8bd83 56%', so: 1 },
  { ten: 'Mỏ vàng bỏ hoang', mo: '1 chọi 2, 5 trận', nen: '#33283a, #5c4752 55%, #7d6157 56%', so: 2, canh: canhMo, vat: 'goong', dat: 566, thang: 'Dẹp xong băng mỏ vàng!', tran: [
    { n: 2, acc: 0.62, aim: 0.69, gap: [1.4, 2.15], cach: 0.83, di: 53, toc: 170, sao: 8 },
    { n: 2, acc: 0.66, aim: 0.66, gap: [1.07, 1.86], cach: 0.84, nup: 1, sao: 10 },
    { n: 2, acc: 0.66, aim: 0.64, gap: [1.24, 1.99], cach: 0.76, di: 73, toc: 210, sao: 13, thuong: 1 },
    { n: 3, acc: 0.64, aim: 0.65, gap: [1.58, 2.48], cach: 0.79, di: 59, toc: 200, sao: 16 },
    { n: 2, acc: 0.68, aim: 0.62, gap: [1.24, 1.91], cach: 0.76, di: 86, toc: 240, hp: [2, 2], sao: 24 }] },
  { ten: 'Chuyến tàu tốc hành', mo: '1 chọi 3, tàu đang chạy', nen: '#5b4a94, #ffd58a 55%, #9c6a45 56%', so: 3, canh: canhTau, vat: 'thung', dat: 508, thang: 'Cứu được cả chuyến tàu!', tran: [
    { n: 2, acc: 0.7, aim: 0.56, gap: [1.09, 1.72], cach: 0.66, di: 99, toc: 290, sao: 14 },
    { n: 3, acc: 0.68, aim: 0.58, gap: [1.4, 2.18], cach: 0.67, di: 79, toc: 290, sao: 18 },
    { n: 3, acc: 0.73, aim: 0.55, gap: [1.22, 1.92], cach: 0.69, nup: 1, sao: 22, thuong: 1 },
    { n: 2, acc: 0.72, aim: 0.53, gap: [1.01, 1.64], cach: 0.63, di: 119, toc: 340, hp: [2, 2], sao: 28 },
    { n: 3, acc: 0.7, aim: 0.54, gap: [1.33, 2.12], cach: 0.65, di: 92, toc: 330, hp: [1, 3, 1], sao: 40 }] },
  { ten: 'Hẻm núi trăng đỏ', mo: '1 chọi 3, có tướng cướp', nen: '#1e0c26, #d0603f 55%, #94505a 56%', so: 3, canh: canhHem, vat: 'da', dat: 560, thang: 'Tướng cướp trăng đỏ đầu hàng!', tran: [
    { n: 3, acc: 0.72, aim: 0.53, gap: [1.29, 2.05], cach: 0.61, di: 79, toc: 280, sao: 22 },
    { n: 3, acc: 0.78, aim: 0.49, gap: [0.95, 1.64], cach: 0.59, nup: 1, sao: 26 },
    { n: 3, acc: 0.72, aim: 0.51, gap: [1.22, 1.98], cach: 0.59, di: 86, toc: 300, hp: [2, 1, 1], sao: 34, thuong: 1 },
    { n: 3, acc: 0.82, aim: 0.46, gap: [0.86, 1.47], cach: 0.53, nup: 1, hp: [2, 1, 2], sao: 40 },
    { n: 3, acc: 0.74, aim: 0.5, gap: [1.22, 1.9], cach: 0.57, di: 92, toc: 310, hp: [2, 3, 2], trum: 1, sao: 75 }] }
];
const TIMSUNG = (v) => `<svg viewBox="0 0 24 22" width="22" height="20" stroke="${GO}" stroke-width="2.400" stroke-linejoin="round"><path d="M12 20 Q1 12 2 6.500 Q4 1 8.500 2 Q11 2.600 12 5.500 Q13 2.600 15.500 2 Q20 1 22 6.500 Q23 12 12 20Z" fill="${v ? '#e5484d' : '#33304a44'}"/></svg>`;

const gunGoc = { start: gun.start, enter: gun.enter, step: gun.step, move: gun.move, shoot: gun.shoot, close: gun.close, drawFront: gun.drawFront, settle: gun.settle };
Object.assign(gun, {
  man: 0, doi: [], khach: [], qua: [0, 0], // qua: [trận 1 chọi 1 cao nhất, số bản đồ nhóm đã thắng]
  moDuoc(i) { return i === 0 || (i === 1 ? this.qua[0] >= 4 : this.qua[1] >= i - 1); },
  start() { if (this.on || !pets.length) return; this.man = 0; this.doi = []; this.dangChon = true; gunGoc.start.call(this); if (!this.on) return; this.choose(); },
  enter() { if (this.dangChon) return; if (this.man) this.vaoTran(); else gunGoc.enter.call(this); },

  /* ---- Chọn bản đồ ---- */
  choose() {
    this.phase = 'chon'; this.sky(0); const c = this.el.chon = document.createElement('div'); c.className = 'chon'; c.innerHTML = '<h3>Chọn nơi thách đấu</h3><div></div>'; this.front.append(c); this.front.classList.add('chonsung'); this.el.us.style.display = this.oten().style.display = 'none';
    c.lastChild.append(...MAN.map((m, i) => { const e = document.createElement('div'), mo = this.moDuoc(i); e.className = 'cho' + (mo ? '' : ' khoa'); e.dataset.i = i; e.style.background = `linear-gradient(${m.nen})`; e.innerHTML = `<div class="bia">${Array.from({ length: m.so }, () => `<svg viewBox="0 0 60 92" stroke="${GO}" stroke-width="3.600" stroke-linejoin="round"><path d="M8 92 V58 Q8 42 30 42 Q52 42 52 58 V92Z" fill="${['#c8373c', '#5a4a7a', '#4f7f5c'][i % 3]}"/><path d="M14 30 Q14 14 30 14 Q46 14 46 30 Q46 46 30 46 Q14 46 14 30Z" fill="#ffe3cf"/><path d="M13 32 Q30 42 47 32 L44 44 Q30 50 16 44Z" fill="#c2343a"/><path d="M4 20 Q30 28 56 20 L46 14 Q44 0 30 4 Q16 0 14 14Z" fill="#8a5a3c"/><path d="M23 29 v3 M37 29 v3" stroke-width="5" stroke-linecap="round"/></svg>`).join('')}</div><b></b><small></small>`; e.querySelector('b').textContent = m.ten; e.querySelector('small').textContent = mo ? m.mo : i === 1 ? 'Qua 4 trận ở thị trấn để mở' : 'Thắng bản đồ trước để mở'; return e; }));
  },
  chonMan(i) {
    if (!this.moDuoc(i)) { gunSound('click'); return; } gunSound('go'); this.dangChon = false; this.el.us.style.display = this.oten().style.display = ''; this.el.chon.remove(); this.front.classList.remove('chonsung'); this.man = i; this.round = 0; if (!i) { this.enter(); return; }
    const m = MAN[i]; this.stage.innerHTML = m.canh; this.stage.querySelectorAll('[data-t]').forEach((e) => { this.el[e.dataset.t] = e; }); this.front.firstChild.innerHTML = ''; this.quay = 0;
    const t = this.el.tim = document.createElement('div'); t.className = 'tim'; this.el.us.prepend(t); const n = this.el.nup = document.createElement('div'), u = this.k; n.innerHTML = `<svg viewBox="-110 -190 420 200" width="${420 * u}" stroke="${GO}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M-100 10 V-150 H290 V10Z" fill="#b9814e"/><path d="M-106 -162 H296 V-138 H-106Z" fill="#8f5f3a"/><path d="M0 -138 V10 M96 -138 V10 M192 -138 V10" stroke-width="4" opacity=".5"/><path d="M-90 -128 L280 0 M280 -128 L-90 0" stroke="#8f5f3a" stroke-width="13" opacity=".55"/></svg>`; this.put(n); this.nupY = 1; this.vaoTran();
  },

  /* ---- Vào trận nhóm ---- */
  layKhach(id) { let p = this.khach.find((q) => q.id === id); if (p) return p; const [mk, ten] = { linhnhi: [createLinhNhi, 'Linh Nhi'], lunette: [createLunette, 'Lunette'], mai: [createMai, 'Mai'] }[id]; p = new Pet(id, ten, mk()); p.khach = true; p.greeted = true; p.dress({}); p.x = -300; p.y = FLOOR(); this.khach.push(p); return p; },
  vaoTran() {
    const m = MAN[this.man], lv = this.lv = m.tran[this.round], co = pets.filter((p) => p.state !== 'drag'), thieu = ['mai', 'linhnhi', 'lunette'].filter((k) => !pets.some((p) => p.id === k)); const l = [...co, ...thieu.map((k) => () => this.layKhach(k))]; const doi = []; for (let i = 0; i < lv.n; i++) { const q = l[(i + (co.length >= lv.n ? this.round : 0)) % l.length]; doi.push(typeof q === 'function' ? q() : q); }
    for (const f of this.doi) { f.bar.remove(); f.dau.remove(); if (f.prop) f.prop.remove(); if (f.cap) f.cap.remove(); if (!doi.includes(f.p)) this.thaDoi(f.p, 'happy'); } if (this.vatEl) this.vatEl.remove(); this.vatEl = null;
    const cho = lv.n === 2 ? [[600, -34, 0.86], [975, 0, 1]] : [[520, -40, 0.82], [775, 4, 1], [1045, -30, 0.88]]; this.npc = null;
    this.doi = doi.map((p, i) => {
      const [sx, dy, tl] = cho[i], trum = lv.trum && i === 1, size = 262 * tl * (trum ? 1.2 : 1), hp = lv.hp ? lv.hp[i] : 1; const f = { p, i, sx, gy: m.dat + dy, size, hp, max: hp, trum, st: 'cho', at: 0, ra: false, x: this.X_(sx + 330), mu: true };
      this.npc = p; const cu = this.prop; this.seat(p, { size, ground: f.gy }); f.prop = this.prop; f.cap = this.cap; this.prop = this.cap = cu && cu.isConnected ? null : null; p.x = f.x; f.vat = lv.nup ? { x: sx + 62, s: size / 252 } : null; f.bar = document.createElement('div'); f.bar.className = 'mau'; this.put(f.bar); f.dau = document.createElement('div'); f.dau.className = 'canhbao'; f.dau.textContent = '!'; this.put(f.dau); this.veMau(f); return f;
    });
    if (lv.nup) { const e = this.vatEl = document.createElement('div'), o = this.rect; e.innerHTML = `<svg viewBox="0 0 1240 640" width="${o[2] - o[0]}" height="${o[3] - o[1]}" preserveAspectRatio="none" stroke="${GO}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none">${[...this.doi].sort((a, b) => a.gy - b.gy).map((f) => `<g transform="translate(${f.vat.x} ${f.gy + 7}) scale(${f.vat.s})">${VAT[m.vat]}</g>`).join('')}</svg>`; this.front.insertBefore(e, this.front.children[1]); }
    this.npc = this.doi[0].p; Object.assign(this, { phase: 'intro', at: T + 1.7, ammo: GUN_AMMO, hatOn: true, cool: 0, tim: this.round ? this.tim : 3, dinh: 0, khoaBan: 0, lien: 0, ha: 0, prop: null, cap: null }); this.load(); this.veTim(); this.el.nup.style.display = lv.nup ? '' : 'none'; this.el.who.textContent = lv.trum ? 'Tướng cướp trăng đỏ' : `Còn ${lv.n} tay súng`; const noi = pick(this.doi).p; noi.say(lv.trum ? 'sungtrum' : 'sungnhom', {}, false);
    
  },
  oten() { const e = this.el.who; return e.parentNode === this.front ? e : e.parentNode; },
  soLuot() { return pick(this.man === 2 ? [1, 2, 2] : [1, 1, 2]); }, // lướt qua lại 1 tới 2 cái rồi đứng yên
  X_(x) { return this.rect[0] + x * this.k; },
  veTim() { this.el.tim.innerHTML = [0, 1, 2].map((i) => TIMSUNG(i < this.tim)).join(''); },
  veMau(f) { f.bar.innerHTML = f.max > 1 && f.hp > 0 ? Array.from({ length: f.max }, (_, i) => `<i class="${i < f.hp ? '' : 'no'}"></i>`).join('') : ''; f.bar.classList.toggle('trum', !!f.trum); },
  thaDoi(p, then) { if (p.khach) { emit('dust', 8, p.x, p.y - p.H * 0.4, p.H * 0.25); this.khach = this.khach.filter((q) => q !== p); p.remove(); } else this.release(p, then); },
  move(p, dt) {
    const f = this.man ? this.doi.find((q) => q.p === p) : null; if (!f) { if (this.man || this.phase === 'chon') { this.release(p, 'idle'); return; } gunGoc.move.call(this, p, dt); return; }
    const u = this.k, H = p.H, ph = this.phase; p.y = this.rect[1] + f.gy * u; p.dir = -1; p.kick = approach(p.kick || 0, 0, 9, dt); let goal = this.X_(f.sx + (f.lech || 0)); if (f.vat && ph !== 'bonus' && !f.ra) goal = this.X_(f.nap ? f.vat.x : f.sx - 78 * f.vat.s - Math.abs(f.lech || 0));
    const ox = p.x, sp = (ph === 'intro' ? 230 : f.vat ? 420 : this.lv.toc || 190) * u; if (f.st === 'dau' || f.st === 'thua') goal = p.x; const v = ph === 'dan' && !f.vat ? Math.min(sp, Math.abs(goal - p.x) * 6 + 24 * u) : sp; p.x += clampTo(goal - p.x, -v * dt, v * dt); // lướt êm, gần tới thì chậm lại
    p.dist += Math.abs(p.x - ox); p.vx = 0; f.toi = Math.abs(goal - p.x) < 3; if (p.duelPose === 'walk' && f.toi) this.pose(p, 'duel');
    if (this.man === 2) p.y += Math.sin(T * 9 + f.i) * 1.6 * u; // tàu lắc
    const o = this.rect, len = ph === 'dan' && f.hp > 0; f.bar.style.transform = `translate(${p.x - o[0]}px, ${p.y - o[1] - p.ph * 1.2}px) translate(-50%, -100%)`; f.dau.style.display = len && f.st === 'ngam' ? '' : 'none'; f.dau.style.transform = `translate(${p.x - o[0]}px, ${p.y - o[1] - p.ph * 1.24 - (f.max > 1 ? 16 : 0)}px) translate(-50%, -100%) scale(${1 + Math.sin(T * 22) * 0.1})`;
    if (f.prop) { const up = p.duelPose === 'aimgun', w = H * 0.4; f.prop.style.display = p.duelPose === 'giveup' ? 'none' : ''; f.prop.style.transform = `translate(${p.x - H * 0.26 - o[0] - w * 0.33}px, ${p.y - H * 0.42 - o[1] - w * 0.3}px) scaleX(-1) rotate(${up ? -(p.kick || 0) * 40 : 65}deg)`; f.cap.style.display = f.mu ? '' : 'none'; f.cap.style.transform = `translate(${p.x - o[0] - H * 0.26}px, ${p.y - p.ph * 1.06 - o[1]}px)`; }
  },

  /* ---- Bắn nhau ---- */
  shoot(x, y) {
    if (this.phase === 'chon') { const e = [...this.el.chon.querySelectorAll('.cho')].find((q) => inEl(q, x, y)); if (e) this.chonMan(+e.dataset.i); return; }
    if (!this.man || this.phase !== 'dan') { gunGoc.shoot.call(this, x, y); return; } if (T < this.cool || Math.hypot(x - this.hol.x, y - this.hol.y) < this.hol.r) return; if (this.ammo <= 0) { gunSound('click');  return; }
    this.cool = T + 0.17; this.ammo--; this.kick = 1; this.load(); gunSound('pop'); const a = Math.atan2(y - this.pivot.y, x - this.pivot.x), L = 130 * this.k, hit = this.trungAi(x, y); this.corkFly(this.pivot.x + Math.cos(a) * L, this.pivot.y + Math.sin(a) * L, x, y, 1.5 * this.k, 0.6 * this.k, 0.08, hit || (() => emit('puff', 2, x, y, 6)));
  },
  trungAi(x, y) {
    if (this.lv.nup) for (const f of this.doi) { const s = f.vat.s * this.k, cx = this.X_(f.vat.x), cy = this.rect[1] + (f.gy + 7) * this.k; if (Math.abs(x - cx) < 92 * s && y > cy - 236 * s && y < cy) return () => { gunSound('click'); emit('puff', 3, x, y, 7); this.bang('Cộc!', x, y); }; }
    for (const f of [...this.doi].sort((a, b) => b.gy - a.gy)) { if (f.hp <= 0) continue; const cu = [this.npc, this.hatOn]; this.npc = f.p; this.hatOn = f.mu; const z = this.zone(x, y); [this.npc, this.hatOn] = cu; if (z) return () => this.trung(f, z, x, y); } return null;
  },
  trung(f, z, x, y) {
    if (this.phase !== 'dan' || f.hp <= 0) return; const p = f.p; f.hp--; gunSound('hit'); emit('star', 4, x, y, 14); if (z === 'mu' && f.mu) { f.mu = false; p.hat = false; p.dress(); this.flyHat(p); } this.veMau(f); this.pose(p, 'ouch');
    if (f.hp > 0) { this.bang(z === 'mu' ? 'Bay mũ!' : 'Bốp!', x, y); f.st = 'dau'; f.at = T + 0.55; return; }
    f.st = 'thua'; f.at = T + 0.5; f.ra = !f.vat ? false : true; this.ha++; this.won++; chibi.task('sung', 1); const lien = T - this.lien < 1.3; this.lien = T; if (lien) { this.stars++; emit('text', 1, p.x, p.y - p.H * 1.15, 4, 'Liên hoàn! +1 ★'); } this.bang(lien ? 'Liên hoàn!' : z === 'mu' ? 'Bay mũ!' : z === 'sung' ? 'Văng súng!' : 'Hạ rồi!', x, y);
    const con = this.doi.filter((q) => q.hp > 0).length; this.el.who.textContent = con ? `Còn ${con} tay súng` : 'Sạch bóng!'; if (!con) { const tr = this.doi.find((q) => q.trum); (tr || f).p.say(tr ? 'sungtrumthua' : 'sungthua', {}, true); this.thangTran(); }
  },
  banTra(f) { // một tay súng nổ súng vào bạn
    const p = f.p, cu = this.npc; this.npc = p; const m = this.muzzle(); this.npc = cu; const good = Math.random() < this.lv.acc, o = this.rect, u = this.k, nup = () => this.lv.nup && this.nupY < 0.45, tx = good ? this.pivot.x + rand(-60, 60) * u : this.pivot.x + pick([-1, 1]) * rand(230, 330) * u, ty = good ? o[3] - 60 * u : o[3] - rand(20, 200) * u; p.kick = 1; gunSound('npc'); emit('puff', 2, m.x, m.y, 5);
    this.corkFly(m.x, m.y, tx, ty, 0.5 * u, 4.4 * u, 0.32, () => { if (this.phase !== 'dan') return; if (nup()) { gunSound('click'); emit('puff', 4, this.pivot.x + rand(-60, 60) * u, o[3] - 110 * u, 14); if (good) this.bang('Cộc!', tx, ty - 50 * u); return; } if (!good || T < this.khien) { emit('puff', 3, tx, ty, 14); return; }
      this.tim--; this.dinh++; this.khien = T + 1; this.veTim(); gunSound('hit'); this.shake(); this.bang('BỐP!', tx, ty - 60 * u); if (this.tim <= 0) this.thuaTran(); });
  },
  thangTran() { const s = this.lv.sao, sach = !this.dinh; this.phase = 'win'; this.at = T + 2.6; this.stars += s + (sach ? 3 : 0); const p = this.doi[0].p; emit('text', 1, this.X_(780), this.rect[1] + 180 * this.k, 4, `+${s} ★`);  emit('star', 10, p.x, p.y - p.H * 0.8, 60); },
  thuaTran() { this.phase = 'lose'; this.at = T + 3.6; for (const f of this.doi) if (f.hp > 0) { f.ra = true; this.pose(f.p, 'dance'); } const c = this.doi.find((f) => f.hp > 0); if (c) c.p.say('sungthang', {}, false);  this.settle(true); },
  settle(full) { if (!this.man) { gunGoc.settle.call(this, full); return; } if (this.saved) return; this.saved = true; wallet(this.stars); if (this.won) chibi.stat('sung_thang', this.won); if (full) { chibi.task('van', 'sung'); for (const p of pets) p.gain(3 + this.round); } },
  close(then) {
    const l = this.doi; this.doi = []; this.dangChon = false; const m = this.man, n = this.npc; if (m || !n) this.npc = null; for (const f of l) this.thaDoi(f.p, then); for (const p of [...this.khach]) this.thaDoi(p); this.vatEl = null; gunGoc.close.call(this, then); this.man = 0;
  },

  step(dt) {
    if (!this.on) return; const h = $('hud').children;
    if (this.phase === 'chon') { h[0].textContent = 'Đấu súng'; h[1].textContent = '0 ★'; this.drawFront('chon', false, null, dt); return; }
    if (!this.man) { gunGoc.step.call(this, dt); if (this.on && this.won > this.qua[0]) this.qua[0] = this.won; return; }
    if (this.doi.some((f) => !f.p.khach && !pets.includes(f.p))) { this.stop(); return; }
    for (const p of this.khach) { p.step(dt); p.draw(); } for (const f of this.doi) if (f.p.state !== 'duel') { this.npc = f.p; const l = this.lv; this.seat(f.p, { size: f.size, ground: f.gy }); if (this.prop) { this.prop.remove(); this.cap.remove(); this.prop = this.cap = null; } this.lv = l; this.npc = this.doi[0].p; }
    this.stepShots(dt); if (!this.on) return; const f = this.phase, lv = this.lv, inn = this.holstered(), tran = MAN[this.man].tran;
    this.nupY = approach(this.nupY, (f === 'dan' || f === 'wait' || f === 'count') && inn ? 0 : 1, 16, dt);
    if (inn && this.ammo < GUN_AMMO && (f === 'dan' || f === 'bonus')) { this.gone += dt; if (this.gone > 0.3) { this.ammo = GUN_AMMO; this.gone = 0; this.load(); gunSound('load'); } } else this.gone = 0;
    if (f === 'intro') { if (T > this.at) this.phase = 'wait'; }
    else if (f === 'wait') { this.count(''); if (inn) { this.phase = 'count'; this.n = 3; this.at = T + 0.6; gunSound('tick'); } }
    else if (f === 'count') {
      this.count(this.n); if (!inn) { this.count(''); this.phase = 'wait'; this.bang('Rút sớm!', this.X_(620), this.rect[1] + 250 * this.k); } else if (T > this.at) { this.n--; this.at = T + 0.6; gunSound('tick'); if (!this.n) { this.phase = 'dan'; gunSound('go'); for (const q of this.doi) q.p.hideBubble(0); this.goAt = T; this.khien = T + 0.5; this.doi.forEach((q, i) => { q.st = 'nghi'; q.nap = !!q.vat; q.luot = this.soLuot(); q.at = T + (q.vat ? 1.1 : 0.55) + i * lv.cach * 0.5 + rand(0, 0.35); }); } }
    } else if (f === 'dan') { this.count(T - this.goAt < 0.4 ? 'Rút!' : ''); for (const q of this.doi) this.nghiDich(q, lv); }
    else if (f === 'win') {
      this.count(''); for (const q of this.doi) if (q.p.duelPose === 'ouch' && T > q.at) this.pose(q.p, 'giveup');
      if (T > this.at) { if (this.round === tran.length - 1) { this.phase = 'champ'; this.at = T + 4.4; for (const q of this.doi) { q.ra = true; this.pose(q.p, 'dance'); } this.qua[1] = Math.max(this.qua[1], this.man); chibi.stat('sung_doi', this.man); this.settle(true);  for (let i = 0; i < 5; i++) emit('star', 7, rand(this.rect[0], this.rect[2]), rand(this.rect[1], this.rect[3]), 70); }
        else if (lv.thuong) { const c = this.doi[lv.n - 1]; for (const q of this.doi) { q.ra = false; q.nap = false; this.pose(q.p, 'duel'); } if (this.vatEl) { this.vatEl.remove(); this.vatEl = null; } this.npc = c.p; c.mu = true; this.home = this.X_(c.sx); this.bonus(); } else { this.round++; this.vaoTran(); } }
    } else if (f === 'bonus') {
      const p = this.npc; this.left -= dt; if (this.tossAt && T > this.tossAt) { this.tossAt = 0; this.pose(p, 'offer'); } if ((this.toss -= dt) <= 0 && this.left > 2) { this.throwBottle(); this.toss = rand(0.6, 0.95); } if (this.left <= 0) { this.phase = 'rest'; this.at = T + 1.4;  }
    } else if (f === 'rest') { if (T > this.at) { this.round++; this.vaoTran(); } }
    else if (T > this.at) { this.close(f === 'champ' ? 'dance' : 'happy'); return; }
    h[0].textContent = f === 'bonus' || f === 'rest' ? `Bắn chai ${Math.max(0, Math.ceil(this.left))}s` : `${MAN[this.man].ten} ${this.round + 1}/${tran.length}`; h[1].textContent = `${this.stars} ★`;
    this.drawFront(f === 'dan' ? 'fight' : f, inn, null, dt); this.el.nup.style.transform = `translate(${66 * this.k}px, ${this.rect[3] - this.rect[1] - 172 * this.k + this.nupY * 230 * this.k}px)`; this.canhDong(dt);
  },
  nghiDich(f, lv) { // mỗi tay súng: nghỉ (hoặc nấp), ngắm có dấu !, bắn, rồi lại nghỉ
    const p = f.p; if (f.st === 'thua') { if (T > f.at && p.duelPose === 'ouch') this.pose(p, 'giveup'); return; } if (f.st === 'dau') { if (T > f.at) { this.pose(p, 'duel'); f.nap = !!f.vat; f.st = 'nghi'; f.luot = this.soLuot(); f.at = T + rand(0.4, 0.9); } return; }
    if (f.vat) { if (f.nap) f.lech = rand(0, 34); } else if (lv.di && f.luot > 0 && f.toi && f.st === 'nghi' && T > (f.doi || 0)) { f.luot--; const cu = f.lech || 0; f.lech = (cu > 0 ? -1 : cu < 0 ? 1 : pick([-1, 1])) * rand(0.35, 1) * lv.di; f.doi = T + rand(0.12, 0.3); }
    if (f.st === 'nghi') { if (T > f.at && T > this.khoaBan) { this.khoaBan = T + lv.cach; f.nap = false; if (!f.vat) { f.lech = (p.x - this.X_(f.sx)) / this.k; f.luot = 0; } f.st = 'ngam'; f.at = T + lv.aim * rand(0.92, 1.1) * (f.vat ? 1.25 : 1); f.no = f.trum ? 2 : 1; } }
    else if (f.st === 'ngam') { if (!f.vat || f.toi) this.pose(p, 'aimgun'); if (T > f.at) { this.banTra(f); if (--f.no > 0) f.at = T + 0.4; else { f.st = 'xong'; f.at = T + 0.42; } } }
    else if (f.st === 'xong' && T > f.at) { this.pose(p, 'duel'); f.nap = !!f.vat; f.st = 'nghi'; f.luot = this.soLuot(); f.at = T + rand(...lv.gap); }
  },
  canhDong(dt) { // cảnh nền chuyển động
    const E = this.el, m = this.man; if (m === 1) E.bui.setAttribute('transform', `translate(${Math.sin(T * 0.3) * 30} ${Math.sin(T * 0.5) * 16})`);
    else if (m === 2) { this.quay += dt; const q = this.quay; E.nui.setAttribute('transform', `translate(${-(q * 46) % 1240} 0)`); E.xr.setAttribute('transform', `translate(${-(q * 420) % 1240} 0)`); E.toa.setAttribute('transform', `translate(0 ${(Math.sin(T * 9) * 1.6).toFixed(2)})`); E.banh.querySelectorAll('.nan').forEach((e) => e.setAttribute('transform', `rotate(${-(q * 520) % 360})`)); let s = ''; for (let i = 0; i < 9; i++) { const k = (q * 0.3 + i / 9) % 1; s += `<circle cx="${40 + k * 1300}" cy="${290 - k * 150 + Math.sin(i * 2 + k * 6) * 14}" r="${14 + k * 46}" opacity="${(0.75 * (1 - k)).toFixed(2)}"/>`; } E.khoi.innerHTML = s; }
    else if (m === 3) { E.lua.setAttribute('transform', `scale(${1 + Math.sin(T * 13) * 0.05} ${1 + Math.sin(T * 17) * 0.1})`); let s = ''; for (let i = 0; i < 5; i++) { const x = (T * (60 + i * 14) + i * 290) % 1400 - 80; s += `<g transform="translate(${x} ${120 + i * 34 + Math.sin(T * 2 + i) * 22}) scale(${0.7 + i % 3 * 0.25} ${(0.7 + i % 3 * 0.25) * (0.6 + 0.4 * Math.sin(T * 12 + i))})">${DOIBAY}</g>`; } E.doi.innerHTML = s; }
  }
});
