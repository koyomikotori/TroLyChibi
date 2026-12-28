// Lunette - nàng tiên bướm đêm (thiết kế gốc)
window.createLunette = () => createRig(({ O, SKIN, GOLD, CREAM }) => {
  const HAIR = '#cdeee2', HAIR2 = '#a3d6c8', NAVY = '#33437a', NAVY2 = '#4a5d9c', BOOT = '#8a5a3c', WING = '#a9bfe0';
  const wing = `<path d="M0 4 C-30 8 -66 22 -56 48 C-44 66 -8 40 0 4Z" fill="${CREAM}"/><path d="M0 0 C-20 -50 -80 -60 -86 -22 C-88 6 -40 18 0 0Z" fill="${WING}"/><path d="M-62 -34 a13 13 0 1 0 8 20 a10 10 0 1 1 -8 -20z" fill="${CREAM}" stroke-width="2.5"/>`;
  return {
    toc: '#cdeee2',
    iris: '#f0a030', sleeveL: NAVY2, sleeveR: NAVY, leg: SKIN, antL: '102 44', antR: '140 44', top: 0.97,
    boot: `<path d="M-10 -9 H9 L9 0 Q21 1 21 12 H-11 Z" fill="${BOOT}"/><path d="M-10 -9 H9" stroke="${CREAM}" stroke-width="5"/><path d="M-11 12 H21"/>`,
    back: `<g data-p="wingR">${wing}</g><g data-p="wingL">${wing}</g>`,
    hairBack: `<path data-p="hb" fill="${HAIR2}"/>`,
    headBack: `<g data-p="antL"><path d="M102 44 Q98 16 74 8" fill="none" stroke-width="13"/><path d="M102 44 Q98 16 74 8" fill="none" stroke="${CREAM}" stroke-width="7"/><path d="M101 36 Q96 17 78 9" fill="none" stroke="#d9b98a" stroke-width="2"/></g>
      <g data-p="antR"><path d="M140 44 Q146 16 172 10" fill="none" stroke-width="13"/><path d="M140 44 Q146 16 172 10" fill="none" stroke="${CREAM}" stroke-width="7"/><path d="M141 36 Q148 17 168 11" fill="none" stroke="#d9b98a" stroke-width="2"/></g>`,
    hairFront: `<path data-p="hf" fill="${HAIR}"/>
      <path d="M76 72 Q88 54 110 50 M121 49 l6 0" fill="none" stroke="#fff" stroke-width="6"/><g data-p="hdB" style="display:none"><g data-clip="1"><path data-p="hbB" fill="${HAIR}"/><path data-p="hbB2" fill="none" stroke="${HAIR2}" stroke-width="3.500"/><path d="M80 74 Q92 56 112 51" fill="none" stroke="#fff" stroke-width="6"/></g><path data-p="seam" fill="none" stroke-width="3.600"/></g>`,
    body: `<path data-p="coat" fill="${NAVY}"/><path data-p="trim" fill="none" stroke="${GOLD}" stroke-width="3"/><path data-p="fold" fill="none" stroke="${NAVY2}" stroke-width="4"/>
    <g data-p="btn"><circle cx="127" cy="188" r="5" fill="${GOLD}" stroke-width="2.2"/><circle cx="129" cy="207" r="5" fill="${GOLD}" stroke-width="2.2"/></g>`,
    collar: `<path d="M84 170 q-3 -11 9 -12 q4 -8 14 -4 q8 -7 16 0 q9 -7 16 1 q11 -3 14 6 q10 4 5 13 q-3 9 -14 6 q-6 8 -15 3 q-8 7 -16 0 q-9 5 -15 -3 q-12 2 -14 -10z" fill="${CREAM}"/>`,
    bodyBack: `<path d="M84 170 q-3 -11 9 -12 q4 -8 14 -4 q8 -7 16 0 q9 -7 16 1 q11 -3 14 6 q10 4 5 13 q-3 9 -14 6 q-6 8 -15 3 q-8 7 -16 0 q-9 5 -15 -3 q-12 2 -14 -10z" fill="${CREAM}"/><g transform="translate(112 190) scale(.82)">${wing}</g><g transform="translate(132 190) scale(-.82 .82)">${wing}</g>`,
    // sách bìa xanh có mảnh trăng
    prop: `<path d="M92 190 Q108 184 124 191 Q140 184 156 190 V224 Q140 218 124 225 Q108 218 92 224Z" fill="#b5485c"/><path d="M124 191 V225" /><path d="M110 200 a8 8 0 1 0 5 12 a6.500 6.500 0 1 1 -5 -12z" fill="${GOLD}" stroke-width="2"/><path d="M133 203 l14 -3 M133 211 l14 -3" stroke="${GOLD}" stroke-width="2.600"/>`,
    /* ---- góc ngang ---- */
    knees: `<path d="M85 281 Q86 270 103 270 Q121 270 122 281 Q122 291 103 291 Q85 291 85 281Z M122 281 Q123 270 141 270 Q158 270 159 281 Q159 291 141 291 Q122 291 122 281Z" fill="${SKIN}"/>`,
    kneesSide: `<path d="M84 277 Q70 276 69 287 Q72 293 88 292 L100 284Z" fill="${BOOT}"/><path d="M92 270 H142 Q160 270 160 281 Q159 291 144 291 H90 Q82 282 92 270Z" fill="${SKIN}"/>`,
    sideBack: `<g data-p="antS2"><path d="M122 44 Q124 14 148 3" fill="none" stroke-width="13"/><path d="M122 44 Q124 14 148 3" fill="none" stroke="${CREAM}" stroke-width="7"/><path d="M123 36 Q127 15 144 5" fill="none" stroke="#d9b98a" stroke-width="2"/></g>`,
    hairSide: `<g data-p="antS1"><path d="M132 44 Q140 16 168 11" fill="none" stroke-width="13"/><path d="M132 44 Q140 16 168 11" fill="none" stroke="${CREAM}" stroke-width="7"/><path d="M133 36 Q142 18 163 12" fill="none" stroke="#d9b98a" stroke-width="2"/></g><path data-p="shm" fill="${HAIR}"/><path data-p="shl" fill="none" stroke="${HAIR2}" stroke-width="3.500"/><path data-p="slk" fill="${HAIR}"/><path d="M72 78 Q84 56 108 50 M119 48 l7 0" fill="none" stroke="#fff" stroke-width="6"/>`,
    collarSide: `<g transform="translate(125 0) scale(.84 1) translate(-122 0)"><path d="M84 170 q-3 -11 9 -12 q4 -8 14 -4 q8 -7 16 0 q9 -7 16 1 q11 -3 14 6 q10 4 5 13 q-3 9 -14 6 q-6 8 -15 3 q-8 7 -16 0 q-9 5 -15 -3 q-12 2 -14 -10z" fill="${CREAM}"/></g>`,
    propSide: `<path d="M147 205 L159 166 L154 163 L142 202Z" fill="#fffaf0"/><path d="M147 205 L159 166 L188 173 L177 212Z" fill="#b5485c"/><path d="M170 178 a8 8 0 1 0 5 12 a6.500 6.500 0 1 1 -5 -12z" fill="${GOLD}" stroke-width="2"/>`,
    soft: [
      { id: 'sh0', v: 'side', f: 'head', a: [62, 96], r: [32, 155], k: 165, c: 9.5, flare: 0.3 }, { id: 'sh1', v: 'side', f: 'head', a: [84, 100], r: [80, 166], k: 220, c: 12, flare: 0.1 },
      { id: 'sl', v: 'side', f: 'head', a: [118, 92], r: [119, 154], k: 240, c: 11.5 }, { id: 'sb0', v: 'side', f: 'head', a: [138, 58], r: [144, 112], k: 480, c: 17, hang: 0.12, air: 3, mass: 0.22 }, { id: 'sb1', v: 'side', f: 'head', a: [156, 62], r: [170, 109], k: 480, c: 17, hang: 0.12, air: 3, mass: 0.22 },
      { id: 'h0', f: 'head', a: [62, 96], r: [34, 156], k: 170, c: 9.5, flare: 0.3 }, { id: 'h1', f: 'head', a: [90, 100], r: [86, 165], k: 230, c: 12, flare: 0.1 },
      { id: 'h2', f: 'head', a: [155, 100], r: [160, 165], k: 230, c: 12, flare: -0.1 }, { id: 'h3', f: 'head', a: [180, 96], r: [208, 152], k: 170, c: 9.5, flare: -0.3 },
      { id: 'l0', f: 'head', a: [62, 92], r: [65, 141], k: 280, c: 12, flare: 0.15 }, { id: 'l1', f: 'head', a: [180, 92], r: [181, 138], k: 280, c: 12, flare: -0.15 },
      ...[[76, 235, -1, 98], [99, 241, -0.5, 110], [122, 243, 0, 122], [145, 241, 0.5, 134], [168, 235, 1, 146]].map(([x, y, leg, ax], i) => ({ id: 'k' + i, f: 'up', a: [ax, 196], r: [x, y], leg, k: 190, c: 12, hang: 0.4, maxA: 36, min: 0.92, max: 1.04, sway: 1, flare: [0.8, 0.35, 0, -0.35, -0.8][i] }))
    ],
    drawSide(A, f, P, c) {
      const { sh0, sh1, sl, sb0, sb1 } = P, p = (x, y) => f(x) + ' ' + f(y), q = (d, w, x, y) => p(x + d.dx * w, y + d.dy * w);
      A('shm', 'd', `M120 36 C72 34 47 70 50 112 C${q(sh0, 0.35, 51, 134)} ${q(sh0, 0.8, 44, 147)} ${p(sh0.x, sh0.y)} C${q(sh0, 0.8, 48, 162)} ${q(sh0, 0.5, 60, 159)} ${q(sh1, 0.6, 66, 153)} Q${q(sh1, 0.9, 71, 163)} ${p(sh1.x, sh1.y)} C${q(sh1, 0.7, 98, 164)} ${q(sh1, 0.4, 111, 152)} 113 112 C122 106 131 98 136 88 Q${q(sb0, 0.7, 137, 102)} ${p(sb0.x, sb0.y)} C${q(sb0, 0.7, 151, 105)} 155 97 156 88 Q${q(sb1, 0.7, 161, 101)} ${p(sb1.x, sb1.y)} C180 92 174 60 152 45 C142 38 132 36 120 36Z`);
      A('shl', 'd', `M66 112 Q${q(sh0, 0.4, 66, 132)} ${q(sh0, 0.7, 58, 149)} M86 112 Q${q(sh1, 0.4, 86, 134)} ${q(sh1, 0.8, 84, 152)}`);
      A('slk', 'd', `M110 90 C${q(sl, 0.2, 105, 112)} ${q(sl, 0.7, 106, 138)} ${p(sl.x, sl.y)} C${q(sl, 0.75, 128, 140)} ${q(sl, 0.3, 133, 120)} 130 92`);
      A('antS1', 'transform', `rotate(${f(c.ant)} 132 44)`); A('antS2', 'transform', `rotate(${f(c.ant * 0.8)} 122 44)`);
    },
    draw(A, f, P, c, sk) {
      A('btn', 'transform', sk ? `translate(${f(sk * 17)} 0)` : '');
      const { h0, h1, h2, h3, l0, l1, k0, k1, k2, k3, k4 } = P;
      const p = (x, y) => f(x) + ' ' + f(y), q = (d, w, x, y) => p(x + d.dx * w, y + d.dy * w), K = [k0, k1, k2, k3, k4];
      const HB = `M120 36 C70 34 46 72 49 112 C${q(h0, 0.35, 50, 134)} ${q(h0, 0.8, 44, 148)} ${p(h0.x, h0.y)} C${q(h0, 0.8, 50, 162)} ${q(h0, 0.5, 62, 158)} ${q(h1, 0.6, 68, 152)} Q${q(h1, 0.9, 75, 163)} ${p(h1.x, h1.y)} Q${q(h1, 0.8, 122, 160)} ${p(h2.x, h2.y)} Q${q(h2, 0.9, 174, 162)} ${q(h2, 0.6, 180, 150)} C${q(h3, 0.5, 188, 158)} ${q(h3, 0.8, 200, 158)} ${p(h3.x, h3.y)} C${q(h3, 0.8, 196, 144)} ${q(h3, 0.35, 192, 130)} 192 112 C194 70 170 36 120 36Z`; A('hb', 'd', HB); A('hbB', 'd', HB); A('hbB2', 'd', `M88 70 Q80 100 ${q(h1, 0.7, 86, 144)} M122 60 V150 M156 70 Q164 100 ${q(h2, 0.7, 158, 144)}`);
      A('hf', 'd', `M120 36 C76 34 50 66 53 108 C${q(l0, 0.4, 54, 124)} ${q(l0, 0.8, 58, 134)} ${p(l0.x, l0.y)} C${q(l0, 0.6, 66, 124)} 70 112 78 102 C78 107 80 111 83 113 C88 102 95 93 102 85 C102 94 106 100 111 102 C117 96 122 88 126 80 C130 90 138 98 146 102 C148 98 148 94 147 88 C157 96 165 107 170 119 C${q(l1, 0.5, 172, 128)} ${q(l1, 0.8, 176, 134)} ${p(l1.x, l1.y)} C${q(l1, 0.6, 187, 126)} 191 112 189 98 C185 58 158 36 120 36Z`);
      const wave = (up) => K.slice(1).map((b, i) => { const a = K[i]; return `Q${p((a.x + b.x) / 2, (a.y + b.y) / 2 + (up ? 1 : 5) - up)} ${p(b.x, b.y - up)}`; }).join(' ');
      A('coat', 'd', `M98 160 Q122 154 146 160 Q155 188 ${q(k4, 0.3, 157, 205)} L${p(k4.x, k4.y)} ${K.slice(0, 4).reverse().map((b, i) => { const a = K[4 - i]; return `Q${p((a.x + b.x) / 2, (a.y + b.y) / 2 + 5)} ${p(b.x, b.y)}`; }).join(' ')} L${q(k0, 0.3, 87, 205)} Q89 188 98 160Z`);
      A('trim', 'd', `M${p(k0.x + 4, k0.y - 8)} ${wave(8)}`.replace(/ (\S+ \S+)$/, ` ${p(k4.x - 4, k4.y - 8)}`));
      A('fold', 'd', `M104 186 Q${q(k1, 0.3, 101, 206)} ${q(k1, 0.7, 98, 224)} M147 190 Q${q(k3, 0.3, 149, 206)} ${q(k3, 0.7, 151, 224)}`);
    }
  };
});
