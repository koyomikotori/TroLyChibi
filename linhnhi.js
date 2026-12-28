// Linh Nhi - nhân vật trong game của chủ ứng dụng
window.createLinhNhi = () => createRig(({ O, SKIN, GOLD }) => {
  const HAIR = '#43343c', HAIR2 = '#33272f', SHINE = '#7a5f66', ROBE = '#f2906a', ROBE2 = '#e67a55', WHITE = '#fffaf2', FOLD = '#d9d3dc',
    RED = '#c8373c', BAG = '#8b5a3a', BAG2 = '#a97048';
  // Búi vải trắng + nơ đỏ, dây tết và chuông (nhóm ant* đung đưa quanh búi)
  const TIE = [60, 80], TIE2 = [181, 80];
  const cord = (id) => `<path data-p="${id}O" fill="none" stroke-width="8"/><path data-p="${id}" fill="none" stroke="${RED}" stroke-width="4"/>
    <g data-p="${id}B"><circle r="6.500" fill="${GOLD}" stroke-width="2.600"/><path d="M0 1 v4" stroke-width="2.400"/></g>`;
  const bun = (x, y, d) => `
    <path d="M${x - 22} ${y + 6} C${x - 26} ${y - 16} ${x - 8} ${y - 25} ${x + 3} ${y - 22} C${x + 20} ${y - 19} ${x + 26} ${y - 2} ${x + 20} ${y + 12} C${x + 10} ${y + 22} ${x - 14} ${y + 21} ${x - 22} ${y + 6}Z" fill="${WHITE}"/>
    <path d="M${x - 9 * d} ${y - 13} q${8 * d} 7 ${6 * d} 20 M${x + 6 * d} ${y - 14} q${4 * d} 8 ${1 * d} 17" fill="none" stroke="${FOLD}" stroke-width="3"/>`;
  const bow = (x, y) => `<path d="M${x} ${y} l-13 -8 q-4 8 0 15z M${x} ${y} l13 -8 q4 8 0 15z" fill="${RED}" stroke-width="2.800"/><circle cx="${x}" cy="${y}" r="4.500" fill="${RED}" stroke-width="2.800"/>`;
  const drawCords = (A, f, P, ids) => {
    const p = (x, y) => f(x) + ' ' + f(y);
    for (const id of ids) {
        const c = P[id], a = c.a, d = `M${p(a[0], a[1])} Q${p(a[0] + (c.x - a[0]) * 0.5 - c.dx * 0.22, a[1] + (c.y - a[1]) * 0.55)} ${p(c.x, c.y - 3)}`; // đoạn giữa đi trước, chuông theo sau
        A(id, 'd', d); A(id + 'O', 'd', d); A(id + 'B', 'transform', `translate(${p(c.x, c.y)}) rotate(${f(-Math.atan2(c.x - a[0], c.y - a[1]) * 57.3)})`);
    }
  };
  return {
    toc: '#43343c',
    iris: '#9a5236', sleeveL: ROBE, sleeveR: ROBE2, leg: WHITE, top: 0.92,
    boot: `<path d="M-10 -8 H9 L10 0 Q21 1 21 12 H-11 Z" fill="${RED}"/><path d="M-10 -8 H9" stroke="${WHITE}" stroke-width="4"/><path d="M-11 12 H21"/>`,
    cuff: `<path d="M-8 -15 L8 -15 L13 1 Q0 6 -13 1Z" fill="${ROBE}"/><path d="M-11 -3 Q0 1 11 -3" fill="none" stroke="${WHITE}" stroke-width="3.200"/>`,
    back: '',
    hairBack: `<path data-p="hb" fill="${HAIR2}"/><path data-p="hbl" fill="none" stroke="${HAIR}" stroke-width="3.500"/>`,
    headBack: bun(66, 56, 1) + bun(176, 56, -1),
    hairFront: `
      <path data-p="hf" fill="${HAIR}"/><path data-p="hfl" fill="none" stroke="${SHINE}" stroke-width="2.600"/>
      <path d="M78 74 Q92 58 112 55 M124 54 q8 0 14 3" fill="none" stroke="${SHINE}" stroke-width="6"/>
      <g data-p="hdB" style="display:none"><g data-clip="1"><path data-p="hbB" fill="${HAIR}"/><path d="M122 40 Q120 70 122 96" fill="none" stroke="${HAIR2}" stroke-width="3.500"/><path data-p="hbB2" fill="none" stroke="${SHINE}" stroke-width="2.600"/>
        <path d="M80 74 Q92 60 108 56 M136 56 Q152 60 164 74" fill="none" stroke="${SHINE}" stroke-width="6"/>${bun(66, 56, 1)}${bun(176, 56, -1)}</g><path data-p="seam" fill="none" stroke-width="3.600"/></g>
      ${cord('c1')}${cord('c2')}${bow(...TIE)}${cord('c3')}${cord('c4')}${bow(...TIE2)}`,
    body: `
      <path data-p="skirt" fill="${WHITE}"/><path data-p="pleat" fill="none" stroke="${FOLD}" stroke-width="3"/>
      <path data-p="coat" fill="${ROBE}"/>
      <path data-p="fold" fill="none" stroke="${ROBE2}" stroke-width="3.500"/><path data-p="cloud" fill="none" stroke="${WHITE}" stroke-width="3"/>
      <path d="M92 199 Q122 207 153 199 L155 211 Q122 219 90 211Z" fill="${RED}"/>
      <g data-p="knot"><path data-p="s1O" fill="none" stroke-width="12" stroke-linecap="butt"/><path data-p="s1" fill="none" stroke="${RED}" stroke-width="6.500" stroke-linecap="butt"/>
      <path data-p="s2O" fill="none" stroke-width="12" stroke-linecap="butt"/><path data-p="s2" fill="none" stroke="${RED}" stroke-width="6.500" stroke-linecap="butt"/>
      <path d="M128 203 h14 v12 h-14z" fill="${RED}" stroke-width="3"/></g>`,
    collar: `
      <path d="M107 158 L125 186 L143 158 Q125 152 107 158Z" fill="${SKIN}" stroke-width="0"/>
      <path d="M143 157 L112 199" stroke-width="13" fill="none"/><path d="M143 157 L112 199" stroke="${WHITE}" stroke-width="7" fill="none"/>
      <path d="M105 157 L140 199" stroke-width="13" fill="none"/><path d="M105 157 L140 199" stroke="${WHITE}" stroke-width="7" fill="none"/>
      <path d="M145 163 Q124 196 94 216" fill="none" stroke-width="11"/><path d="M145 163 Q124 196 94 216" fill="none" stroke="${BAG2}" stroke-width="5.500"/>
      <g data-p="bag"><path d="M76 210 h27 q4 0 4 4 v15 q0 7 -7 7 h-20 q-7 0 -7 -7 v-15 q0 -4 3 -4z" fill="${BAG}"/><path d="M74 212 h32 v5 q-16 13 -32 0z" fill="${BAG2}"/><circle cx="90" cy="223" r="3" fill="${GOLD}" stroke-width="2"/></g>`,
    // sau lưng: nơ đai to và dây túi chéo ngược lại
    bodyBack: `<path d="M101 163 Q126 192 152 212" fill="none" stroke-width="11"/><path d="M101 163 Q126 192 152 212" fill="none" stroke="${BAG2}" stroke-width="5.500"/>
      <path d="M99 160 Q122 172 146 160" fill="none" stroke="${WHITE}" stroke-width="6"/>
      <path d="M134 208 q-22 -16 -27 -3 q-1 13 27 5z M137 208 q22 -16 27 -3 q1 13 -27 5z" fill="${RED}"/><circle cx="135.500" cy="209" r="6" fill="${RED}"/>`,
    // chiếu chỉ: lụa vàng, trục gỗ, hoa văn mây
    prop: `<path d="M94 186 Q124 192 154 186 L154 224 Q124 230 94 224Z" fill="#f6cf5f"/><path d="M100 192 Q124 197 148 192 L148 218 Q124 223 100 218Z" fill="none" stroke="${RED}" stroke-width="2.400"/>
      <path d="M113 210 q-5 -8 3 -9 q2 -7 9 -4 q8 -2 8 5 q6 2 2 8z" fill="#fff3c9" stroke="#d79a2b" stroke-width="2.200"/>
      <path d="M94 181 v48 M154 181 v48" stroke-width="10"/><path d="M94 182 v46 M154 182 v46" stroke="#a5482f" stroke-width="4.500"/>`,
    /* ---- góc ngang ---- */
    knees: `<path d="M90 256 Q74 268 68 286 Q70 292 82 290 Q92 294 102 290 Q112 294 122 290 Q132 294 142 290 Q152 294 162 290 Q174 292 176 286 Q170 268 154 256Z" fill="${WHITE}"/><path d="M80 276 Q77 282 78 287 M164 276 Q167 282 166 287 M98 283 V288 M146 283 V288 M122 283 V288" fill="none" stroke="${FOLD}" stroke-width="3"/>`,
    kneesSide: `<path d="M74 280 Q66 281 66 288 Q72 293 90 291 V280Z" fill="${RED}"/><path d="M92 254 Q78 270 76 284 Q78 292 90 290 Q104 294 118 290 Q134 294 150 290 Q170 292 169 280 Q164 264 142 254Z" fill="${WHITE}"/><path d="M96 280 V287 M122 282 V288 M146 279 Q150 283 149 287" fill="none" stroke="${FOLD}" stroke-width="3"/>`,
    sideBack: '',
    hairSide: `<path data-p="shm" fill="${HAIR}"/><path data-p="shl" fill="none" stroke="${SHINE}" stroke-width="2.600"/><path data-p="slk" fill="${HAIR}"/>
      <path d="M70 82 Q78 62 96 55" fill="none" stroke="${SHINE}" stroke-width="6"/><path d="M136 52 Q150 58 158 70" fill="none" stroke="${SHINE}" stroke-width="5"/>
      ${bun(98, 56, 1)}${cord('c5')}${cord('c6')}${bow(100, 82)}`,
    collarSide: `<path d="M112 157 L132 180 L143 159 Q128 152 112 157Z" fill="${SKIN}" stroke-width="0"/><path d="M107 158 Q122 176 140 188" stroke-width="13" fill="none"/><path d="M107 158 Q122 176 140 188" stroke="${WHITE}" stroke-width="7" fill="none"/>
      <path d="M143 158 Q145 172 138 187" stroke-width="11" fill="none"/><path d="M143 158 Q145 172 138 187" stroke="${WHITE}" stroke-width="5.500" fill="none"/>
      <path d="M128 164 Q118 190 108 212" fill="none" stroke-width="11"/><path d="M128 164 Q118 190 108 212" fill="none" stroke="${BAG2}" stroke-width="5.500"/>
      <g data-p="bagS"><path d="M92 208 h27 q4 0 4 4 v15 q0 7 -7 7 h-20 q-7 0 -7 -7 v-15 q0 -4 3 -4z" fill="${BAG}"/><path d="M90 210 h32 v5 q-16 13 -32 0z" fill="${BAG2}"/><circle cx="106" cy="221" r="3" fill="${GOLD}" stroke-width="2"/></g>`,
    propSide: `<path d="M152 163 L186 171 L181 217 L147 209Z" fill="#f6cf5f"/><path d="M158 171 L180 176 L176 210 L154 205Z" fill="none" stroke="${RED}" stroke-width="2.400"/><path d="M160 193 q-3 -8 5 -8 q3 -6 9 -1 q6 1 3 8z" fill="#fff3c9" stroke="#d79a2b" stroke-width="2.200"/>
      <path d="M153 157 L147 214 M188 165 L182 222" stroke-width="9.500"/><path d="M153 158 L147 213 M188 166 L182 221" stroke="#a5482f" stroke-width="4.200"/>`,
    soft: [
      { id: 'sh0', v: 'side', f: 'head', a: [62, 96], r: [59, 160], k: 180, c: 10, flare: 0.35 }, { id: 'sh1', v: 'side', f: 'head', a: [80, 100], r: [82, 167], k: 210, c: 11.5, flare: 0.1 }, { id: 'sh2', v: 'side', f: 'head', a: [100, 100], r: [104, 164], k: 230, c: 12 },
      { id: 'sl', v: 'side', f: 'head', a: [120, 92], r: [122, 158], k: 240, c: 11.5 }, { id: 'sb0', v: 'side', f: 'head', a: [140, 58], r: [147, 113], k: 480, c: 17, hang: 0.12, air: 3, mass: 0.22 }, { id: 'sb1', v: 'side', f: 'head', a: [156, 62], r: [170, 108], k: 480, c: 17, hang: 0.12, air: 3, mass: 0.22 },
      { id: 'c5', v: 'side', f: 'head', a: [100, 82], r: [92, 120], k: 95, c: 4.2, hang: 0.95, maxA: 150, air: 2.6, max: 1.02, min: 0.97 }, { id: 'c6', v: 'side', f: 'head', a: [100, 82], r: [106, 115], k: 108, c: 4.4, hang: 0.95, maxA: 150, air: 2.6, max: 1.02, min: 0.97 },
      // tóc sau: 5 lọn, càng ra ngoài càng mềm; tóc xoè ra khi người hạ xuống
      { id: 'h0', f: 'head', a: [66, 96], r: [59, 161], k: 190, c: 10, flare: 0.35 }, { id: 'h1', f: 'head', a: [84, 100], r: [81, 166], k: 230, c: 12, flare: 0.12 },
      { id: 'h2', f: 'head', a: [122, 100], r: [122, 166], k: 250, c: 13 }, { id: 'h3', f: 'head', a: [160, 100], r: [163, 166], k: 230, c: 12, flare: -0.12 },
      { id: 'h4', f: 'head', a: [176, 96], r: [184, 160], k: 190, c: 10, flare: -0.35 },
      // lọn mai hai bên và mái
      { id: 'l0', f: 'head', a: [63, 96], r: [64, 154], k: 260, c: 12, flare: 0.2 }, { id: 'l1', f: 'head', a: [178, 96], r: [180, 153], k: 260, c: 12, flare: -0.2 },
      { id: 'b0', f: 'head', a: [98, 58], r: [88, 113], k: 480, c: 17, hang: 0.12, air: 3, mass: 0.22 }, { id: 'b1', f: 'head', a: [114, 56], r: [109, 108], k: 520, c: 18, hang: 0.12, air: 3, mass: 0.22 },
      { id: 'b2', f: 'head', a: [130, 56], r: [134, 107], k: 520, c: 18, hang: 0.12, air: 3, mass: 0.22 }, { id: 'b3', f: 'head', a: [144, 58], r: [153, 112], k: 480, c: 17, hang: 0.12, air: 3, mass: 0.22 },
      // dây chuông: con lắc, treo thẳng theo trọng lực
      ...[['c1', TIE, -8, 38], ['c2', TIE, 5, 33], ['c3', TIE2, 8, 38], ['c4', TIE2, -5, 33]].map(([id, a, x, y], i) => ({ id, f: 'head', a, r: [a[0] + x, a[1] + y], k: 95 + i * 9, c: 4.2, hang: 0.95, maxA: 150, air: 2.6, max: 1.02, min: 0.97 })),
      // chân váy trắng, mép áo cam (mềm hơn, trễ hơn)
      ...[[80, 241, -1, 98], [101, 247, -0.55, 110], [122, 248, 0, 122], [144, 247, 0.55, 134], [165, 241, 1, 147]].map(([x, y, leg, ax], i) => ({ id: 'k' + i, f: 'up', a: [ax, 206], r: [x, y], leg, k: 210, c: 13, hang: 0.45, maxA: 38, min: 0.92, max: 1.04, sway: 1, flare: [0.8, 0.35, 0, -0.35, -0.8][i] })),
      ...[[78, 231, -0.9, 97], [112, 236, -0.25, 113], [131, 235, 0.25, 130], [167, 231, 0.9, 149]].map(([x, y, leg, ax], i) => ({ id: 'o' + i, f: 'up', a: [ax, 204], r: [x, y], leg, k: 150, c: 9.5, hang: 0.5, maxA: 42, min: 0.92, max: 1.04, sway: 1, air: 4, flare: [1, 0.3, -0.3, -1][i] })),
      { id: 's1', f: 'up', a: [133, 212], r: [129, 236], k: 120, c: 7.5, hang: 0.9, maxA: 60, air: 3, sway: 0.6 }, { id: 's2', f: 'up', a: [138, 212], r: [144, 232], k: 140, c: 8, hang: 0.9, maxA: 60, air: 3, sway: 0.6 },
      { id: 'bag', f: 'up', a: [94, 206], r: [94, 232], k: 130, c: 7, hang: 0.8, maxA: 45, air: 1, sway: 0.7 }
    ],
    drawSide(A, f, P) {
      const { sh0, sh1, sh2, sl, sb0, sb1, bag } = P, p = (x, y) => f(x) + ' ' + f(y), q = (d, w, x, y) => p(x + d.dx * w, y + d.dy * w), n = (a, b, up) => p((a.x + b.x) / 2, (a.y + b.y) / 2 - up);
      A('shm', 'd', `M118 36 C74 34 49 68 50 108 C${q(sh0, 0.35, 50, 130)} ${q(sh0, 0.8, 52, 148)} ${p(sh0.x, sh0.y)} Q${q(sh0, 0.9, 68, 162)} ${n(sh0, sh1, 8)} Q${q(sh1, 0.9, 75, 164)} ${p(sh1.x, sh1.y)} Q${q(sh1, 0.9, 90, 165)} ${n(sh1, sh2, 8)} Q${q(sh2, 0.9, 97, 163)} ${p(sh2.x, sh2.y)} C${q(sh2, 0.6, 112, 148)} ${q(sh2, 0.2, 113, 130)} 114 108 C122 106 132 99 138 90 Q${q(sb0, 0.7, 141, 104)} ${p(sb0.x, sb0.y)} Q${q(sb0, 0.7, 153, 103)} 157 90 Q${q(sb1, 0.7, 162, 101)} ${p(sb1.x, sb1.y)} C179 94 174 62 152 46 C142 39 130 36 118 36Z`);
      A('shl', 'd', `M66 110 Q${q(sh0, 0.4, 64, 130)} ${q(sh0, 0.85, 66, 150)} M84 112 Q${q(sh1, 0.4, 82, 134)} ${q(sh1, 0.85, 84, 154)}`);
      A('slk', 'd', `M112 86 C${q(sl, 0.2, 108, 112)} ${q(sl, 0.7, 109, 140)} ${p(sl.x, sl.y)} C${q(sl, 0.75, 130, 143)} ${q(sl, 0.3, 135, 122)} 132 93`);
      drawCords(A, f, P, ['c5', 'c6']); A('bagS', 'transform', `rotate(${f(-Math.atan2(bag.x - 94, bag.y - 206) * 57.3)} 108 206)`);
    },
    draw(A, f, P, c, sk) {
      A('knot', 'transform', sk ? `translate(${f(sk * 17)} 0)` : '');
      const { h0, h1, h2, h3, h4, l0, l1, b0, b1, b2, b3, k0, k1, k2, k3, k4, o0, o1, o2, o3, s1, s2, bag } = P;
      const p = (x, y) => f(x) + ' ' + f(y), q = (d, w, x, y) => p(x + d.dx * w, y + d.dy * w); // điểm phụ đi theo đuôi tóc với tỉ lệ w
      const notch = (a, b, up) => p((a.x + b.x) / 2, (a.y + b.y) / 2 - up);
      const HB = `M120 38 C72 36 52 72 53 110 C${q(h0, 0.3, 52, 130)} ${q(h0, 0.75, 52, 148)} ${p(h0.x, h0.y)} Q${q(h0, 0.9, 68, 162)} ${notch(h0, h1, 7)} Q${q(h1, 0.95, 75, 163)} ${p(h1.x, h1.y)} Q${q(h1, 0.9, 93, 165)} ${notch(h1, h2, 7)} Q${q(h2, 0.9, 112, 165)} ${p(h2.x, h2.y)} Q${q(h2, 0.9, 133, 165)} ${notch(h2, h3, 7)} Q${q(h3, 0.9, 152, 165)} ${p(h3.x, h3.y)} Q${q(h3, 0.95, 170, 163)} ${notch(h3, h4, 7)} Q${q(h4, 0.9, 177, 161)} ${p(h4.x, h4.y)} C${q(h4, 0.75, 190, 147)} ${q(h4, 0.3, 190, 130)} 189 110 C190 72 168 38 120 38Z`; A('hb', 'd', HB);
      A('hbB', 'd', HB); A('hbB2', 'd', `M92 104 Q${q(h1, 0.4, 88, 130)} ${q(h1, 0.9, 88, 152)} M152 104 Q${q(h3, 0.4, 156, 130)} ${q(h3, 0.9, 156, 152)} M122 104 Q${q(h2, 0.4, 122, 130)} ${q(h2, 0.9, 122, 150)}`);
      A('hbl', 'd', `M66 116 Q${q(h0, 0.4, 65, 134)} ${q(h0, 0.8, 68, 152)} M177 116 Q${q(h4, 0.4, 178, 134)} ${q(h4, 0.8, 175, 152)}`);
      A('hf', 'd', `M120 36 C76 34 52 68 54 108 C${q(l0, 0.35, 53, 128)} ${q(l0, 0.8, 57, 145)} ${p(l0.x, l0.y)} C${q(l0, 0.85, 70, 150)} ${q(l0, 0.6, 74, 140)} ${q(l0, 0.3, 74, 128)} C74 118 76 110 80 102 Q${q(b0, 0.7, 83, 109)} ${p(b0.x, b0.y)} Q${q(b0, 0.7, 92, 101)} ${q(b0, 0.25, 100, 90)} Q${q(b1, 0.6, 102, 102)} ${p(b1.x, b1.y)} Q${q(b1, 0.7, 115, 99)} 120 87 Q${q(b2, 0.7, 126, 101)} ${p(b2.x, b2.y)} Q${q(b2, 0.6, 139, 99)} ${q(b3, 0.25, 140, 90)} Q${q(b3, 0.7, 149, 102)} ${p(b3.x, b3.y)} Q${q(b3, 0.7, 159, 108)} 161 101 C166 110 168 120 ${q(l1, 0.3, 169, 130)} C${q(l1, 0.6, 170, 141)} ${q(l1, 0.85, 174, 149)} ${p(l1.x, l1.y)} C${q(l1, 0.8, 187, 144)} ${q(l1, 0.35, 189, 126)} 188 108 C186 66 160 36 120 36Z`);
      A('hfl', 'd', `M62 104 Q${q(l0, 0.4, 61, 124)} ${q(l0, 0.8, 64, 140)} M180 104 Q${q(l1, 0.4, 181, 124)} ${q(l1, 0.8, 179, 140)}`);
      drawCords(A, f, P, ['c1', 'c2', 'c3', 'c4']);
      const hem = (pts) => { let d = p(pts[0].x, pts[0].y); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], z = pts[i - 1] || a, w = pts[i + 2] || b; d += ` C${p(a.x + (b.x - z.x) / 6, a.y + (b.y - z.y) / 6)} ${p(b.x - (w.x - a.x) / 6, b.y - (w.y - a.y) / 6)} ${p(b.x, b.y)}`; } return d; };
      A('skirt', 'd', `M97 204 Q${q(k0, 0.35, 87, 221)} ${hem([k0, k1, k2, k3, k4])} Q${q(k4, 0.35, 158, 221)} 148 204Z`);
      A('pleat', 'd', [[k0, k1, 104], [k1, k2, 116], [k2, k3, 128], [k3, k4, 140]].map(([a, b, x]) => `M${p((a.x + b.x) / 2, (a.y + b.y) / 2 - 2)} Q${p((a.x + b.x) / 2 * 0.6 + x * 0.4, 231)} ${p(x + (a.dx + b.dx) * 0.12, 222)}`).join(' '));
      A('coat', 'd', `M99 159 Q122 153 146 159 Q154 184 153 204 Q${q(o3, 0.4, 158, 216)} ${p(o3.x, o3.y)} Q${p((o3.x + o2.x) / 2, (o3.y + o2.y) / 2 + 5)} ${p(o2.x, o2.y)} Q${q(o2, 0.5, 127, 222)} 124 210 Q${q(o1, 0.5, 119, 222)} ${p(o1.x, o1.y)} Q${p((o1.x + o0.x) / 2, (o1.y + o0.y) / 2 + 5)} ${p(o0.x, o0.y)} Q${q(o0, 0.4, 87, 216)} 92 204 Q92 184 99 159Z`);
      A('fold', 'd', `M${q(o3, 0.3, 146, 214)} L${p(o3.x * 0.65 + o2.x * 0.35, o3.y * 0.65 + o2.y * 0.35 - 3)} M${q(o0, 0.3, 101, 214)} L${p(o0.x * 0.6 + o1.x * 0.4, o0.y * 0.6 + o1.y * 0.4 - 3)}`);
      A('cloud', 'd', `M${q(o3, 0.75, 150, 227)} q-1 -7 6 -6 q6 1 4 6 M99 180 q-1 -6 5 -5 q5 1 3 5`);
      for (const [id, c] of [['s1', s1], ['s2', s2]]) { const d = `M${p(c.a[0], c.a[1])} Q${p(c.a[0] + (c.x - c.a[0]) * 0.4 - c.dx * 0.25, c.a[1] + (c.y - c.a[1]) * 0.55)} ${p(c.x, c.y)}`; A(id, 'd', d); const e = Math.hypot(c.x - c.a[0], c.y - c.a[1]) || 1; A(id + 'O', 'd', d + ` l${p((c.x - c.a[0]) / e * 2.6, (c.y - c.a[1]) / e * 2.6)}`); }
      A('bag', 'transform', `rotate(${f(-Math.atan2(bag.x - 94, bag.y - 206) * 57.3)} 94 206)`);
    }
  };
});
