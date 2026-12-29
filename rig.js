// Khung xương chibi dùng chung: chân tay có khớp (IK), chuyển động liên tục. Mỗi nhân vật chỉ khác phần hình.
let rigCount = 0;
window.createRig = function (design) {
  const uid = 'rig' + (++rigCount);
  const O = '#33304a', SKIN = '#ffe6d6', CREAM = '#fff3dc', GOLD = '#f2bf4b';
  const GROUND = 290, HIP = 229, ANK = 12;
  const limb = (id, w, col) => `<g><path data-p="${id}O" fill="none" stroke="${O}" stroke-width="${w + 7}"/><path data-p="${id}" fill="none" stroke="${col}" stroke-width="${w}"/></g>`;
  const boot = (id) => `<g data-p="${id}">${X.boot}</g>`; let carry = '';
  /*X*/const X = design({ O, SKIN, GOLD, CREAM });
  const holder = document.createElement('div');
  holder.innerHTML = `
<svg viewBox="0 0 260 300" xmlns="http://www.w3.org/2000/svg" stroke="${O}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" style="overflow:visible">
 <defs><clipPath id="${uid}h"><path data-p="clipH"/></clipPath><clipPath id="${uid}f"><path d="M66 104 C64 140 92 160 124 160 C156 160 180 140 178 104 C176 70 150 62 122 62 C92 62 68 72 66 104Z"/></clipPath><clipPath id="${uid}b"><path data-p="clipB"/></clipPath></defs>
 <g transform="translate(8 0)"><g data-p="san"></g><g data-p="khoi" style="display:none"><path d="M98 200 Q92 226 108 244 Q124 256 112 270 Q104 280 88 284 Q112 296 134 284 Q156 266 142 246 Q150 226 146 200Z" fill="#a78bf0"/><path d="M108 214 Q108 232 122 246 Q134 262 122 276 M136 214 Q136 226 132 236" fill="none" stroke="#d9c8f5" stroke-width="5"/><g fill="#d9c8f5" stroke-width="2.6"><circle cx="82" cy="276" r="7"/><circle cx="150" cy="284" r="6"/></g></g>
  <g data-p="upBack">
    <g data-p="umb" style="display:none"></g>
    <path data-p="gownB" style="display:none"/>
    ${X.back}
    <g data-p="wLung"></g><g data-p="hairBack">${X.hairBack}</g>
    <g data-p="armRg">${limb('armR', 12, X.sleeveR)}<g data-p="cuffR">${X.cuff || ''}</g><circle data-p="handR" r="7.500" fill="${SKIN}"/><g data-p="hFanR" style="display:none"><path d="M-18.7 -7.6 L-44.5 -18.0 A48 48 0 0 1 44.5 -18.0 L18.7 -7.6 A20.2 20.2 0 0 0 -18.7 -7.6Z" fill="#e5483f"/><path d="M-37.7 -16.8 A41.3 41.3 0 0 1 37.7 -16.8" stroke="#ffd98a" stroke-width="3" fill="none"/><path d="M0 0 L-19.3 -8.6 M0 0 L-13.6 -16.2 M0 0 L-5.1 -20.5 M0 0 L5.1 -20.5 M0 0 L13.6 -16.2 M0 0 L19.3 -8.6" stroke-width="4"/><path d="M-14.8 -16.4 L-25.7 -28.5 M-7.9 -20.6 L-13.8 -35.8 M0.0 -22.1 L0.0 -38.4 M7.9 -20.6 L13.8 -35.8 M14.8 -16.4 L25.7 -28.5" stroke="#ffd98a" stroke-width="2" opacity=".7"/><g fill="#fff3dc" stroke="none"><circle cx="-14" cy="-30" r="4"/><circle cx="-7" cy="-34" r="4"/><circle cx="-10" cy="-25" r="4"/><circle cx="17" cy="-31" r="3.500"/><circle cx="23" cy="-27" r="3.500"/></g><circle r="4" fill="#f2bf4b" stroke-width="2.600"/></g></g>
  </g>
  <g data-p="legs">${limb('legR', 13, X.leg)}${boot('bootR')}
  ${limb('legL', 13, X.leg)}${boot('bootL')}</g>
  <g data-p="knees" style="display:none">${X.knees}</g><g data-p="kneesS" style="display:none">${X.kneesSide}</g>
  <g data-p="up">
    <g data-p="bodyG"><g data-p="bodyO">${X.body}</g><g data-p="gownG" style="display:none"><path data-p="gown"/><path data-p="gownL" fill="none" stroke-width="3" opacity=".55"/><g data-p="gownA"></g></g><g data-p="wHem"></g></g>
    <g data-p="head">
    <g data-p="hdF">
      ${X.headBack}
      <path d="M66 104 C64 140 92 160 124 160 C156 160 180 140 178 104 C176 70 150 62 122 62 C92 62 68 72 66 104Z" fill="${SKIN}"/>
      <path data-p="flush" d="M66 104 C64 140 92 160 124 160 C156 160 180 140 178 104 C176 70 150 62 122 62 C92 62 68 72 66 104Z" stroke="none" opacity="0"/>
      <g clip-path="url(#${uid}f)"><g data-p="face">
      <ellipse cx="84" cy="136" rx="9" ry="5" fill="#ffb7ac" stroke="none"/><ellipse cx="162" cy="136" rx="8" ry="5" fill="#ffb7ac" stroke="none"/>
      <g data-p="eOpen">
        <g stroke="none"><ellipse cx="100" cy="119" rx="12" ry="15" fill="#fff"/><ellipse cx="149" cy="119" rx="11" ry="15" fill="#fff"/></g>
        <g data-p="iris" stroke="none">
          <ellipse cx="101" cy="120" rx="9.500" ry="13" fill="${X.iris}"/><ellipse cx="149" cy="120" rx="9" ry="13" fill="${X.iris}"/>
          <ellipse cx="101" cy="117" rx="5" ry="8" fill="${O}"/><ellipse cx="149" cy="117" rx="5" ry="8" fill="${O}"/>
          <circle cx="105" cy="112" r="4" fill="#fff"/><circle cx="153" cy="112" r="4" fill="#fff"/><circle cx="97" cy="127" r="2.200" fill="#ffe9a8"/><circle cx="145" cy="127" r="2.200" fill="#ffe9a8"/>
        </g>
        <path d="M86 113 Q90 102 102 103 Q111 104 113 111" fill="none" stroke-width="5"/><path d="M138 111 Q141 103 150 103 Q160 103 163 113" fill="none" stroke-width="5"/>
      </g>
      <g data-p="eShut" fill="none" stroke-width="4.500"><path d="M88 119 q12 10 24 0"/><path d="M138 119 q12 10 24 0"/></g>
      <g data-p="eHappy" fill="none" stroke-width="4.500"><path d="M88 124 q12 -16 24 0"/><path d="M138 124 q12 -16 24 0"/></g>
      <g data-p="eDizzy" fill="none" stroke-width="3.200"><path d="M100 119 m0 0 a3 3 0 0 1 5 2 a6 6 0 0 1 -11 1 a9 9 0 0 1 14 -10 a11 11 0 0 1 3 9"/><path d="M149 119 m0 0 a3 3 0 0 1 5 2 a6 6 0 0 1 -11 1 a9 9 0 0 1 14 -10 a11 11 0 0 1 3 9"/></g>
      <g data-p="eSquint" fill="none" stroke-width="4.500"><path d="M90 111 L110 119 L90 127"/><path d="M160 111 L140 119 L160 127"/></g>
      <g data-p="eStar" fill="${GOLD}" stroke-width="2.600"><path d="M100 103 l4.500 10 l11 1 l-8.500 7 l3 11 l-10 -6 l-10 6 l3 -11 l-8.500 -7 l11 -1z"/><path d="M149 103 l4.500 10 l11 1 l-8.500 7 l3 11 l-10 -6 l-10 6 l3 -11 l-8.500 -7 l11 -1z"/></g>
      <path data-p="mouth" fill="none"/><g data-p="wFace"></g>
      </g></g>
      ${X.hairFront}
      <g data-p="brow" fill="none" stroke-width="3"><path d="M90 97 q8 -5 16 -2"/><path d="M142 94 q9 -5 17 1"/></g>
    <g data-p="xRoi" style="display:none" fill="${X.toc || '#43343c'}"><path d="M70 62 Q58 46 40 50 Q50 54 53 62 Q46 62 42 68 Q54 70 62 84" stroke-width="3.400"/><path d="M96 40 Q92 24 74 22 Q82 27 84 34 Q78 35 75 40 Q82 42 84 48" stroke-width="3.400"/><path d="M144 38 Q152 24 170 27 Q160 31 158 38 Q166 40 168 46 Q160 45 156 48" stroke-width="3.400"/><path d="M176 66 Q188 54 204 62 Q194 64 191 71 Q198 74 199 81 Q190 78 182 86" stroke-width="3.400"/><path d="M58 128 Q44 132 38 144 Q50 142 58 146 M184 128 Q198 132 203 145 Q192 141 184 146" stroke-width="3.200"/><path d="M112 30 q-3 -12 7 -15 M126 30 q7 -9 14 -4" fill="none" stroke-width="3"/></g><g data-p="xLem" style="display:none" stroke="none"><path d="M76 131 q8 -6 17 -1 q5 7 -3 10 q-13 3 -14 -9z M152 128 q7 -4 11 2 q1 8 -7 8 q-7 -3 -4 -10z" fill="#8a6a52" opacity=".6"/><g fill="#c98a4a"><circle cx="110" cy="147" r="2.600"/><circle cx="139" cy="149" r="2.300"/><circle cx="133" cy="154" r="1.800"/></g></g>
    <g data-p="wHead"></g></g>
    <g data-p="hdS" style="display:none">
      ${X.sideBack}
      <path d="M112 68 C147 58 167 76 169 101 C169.300 107 169.200 111 170.600 116 C171.800 120 170.600 122.500 169.400 126 C167.500 135 162 143 153 148.500 C145 153.500 136 156 126 156 C108 156 97 147 96 128Z" fill="${SKIN}"/><path data-p="flushS" d="M112 68 C147 58 167 76 169 101 C169.300 107 169.200 111 170.600 116 C171.800 120 170.600 122.500 169.400 126 C167.500 135 162 143 153 148.500 C145 153.500 136 156 126 156 C108 156 97 147 96 128Z" stroke="none" opacity="0"/>
      <ellipse cx="149" cy="136" rx="8" ry="4.500" fill="#ffb7ac" stroke="none"/>
      <g data-p="sOpen"><ellipse cx="154" cy="117" rx="9.500" ry="16" fill="#fff" stroke="none"/>
        <g data-p="irisS" stroke="none"><ellipse cx="156" cy="118" rx="7.600" ry="14" fill="${X.iris}"/><ellipse cx="156.500" cy="115" rx="4.200" ry="8.500" fill="${O}"/><circle cx="159" cy="109.500" r="3.700" fill="#fff"/><circle cx="153.500" cy="126" r="2.200" fill="#ffe9a8"/></g>
        <path d="M141 111 Q144 100 154 100 Q162 100 165 106" fill="none" stroke-width="5"/></g>
      <path data-p="sShut" d="M143 119 q10 10 20 1" fill="none" stroke-width="4.500"/><path data-p="sHappy" d="M143 124 q10 -16 20 0" fill="none" stroke-width="4.500"/>
      <path data-p="sDizzy" d="M153 119 a3 3 0 0 1 5 2 a6 6 0 0 1 -11 1 a9 9 0 0 1 14 -10 a11 11 0 0 1 3 9" fill="none" stroke-width="3.200"/>
      <path data-p="sSquint" d="M144 111 L162 119 L144 127" fill="none" stroke-width="4.500"/><path data-p="sStar" d="M153 103 l4.500 10 l11 1 l-8.500 7 l3 11 l-10 -6 l-10 6 l3 -11 l-8.500 -7 l11 -1z" fill="${GOLD}" stroke-width="2.600"/>
      <path data-p="mouthS" fill="none" transform="translate(159 140) scale(.5 .72) translate(-125 -143)"/>
      <g data-p="wFaceS"></g>
      ${X.hairSide}
      <g data-p="xRoiS" style="display:none" fill="${X.toc || '#43343c'}"><path d="M72 56 Q62 40 44 44 Q54 48 56 56 Q49 57 45 63 Q56 64 62 76" stroke-width="3.400"/><path d="M98 38 Q96 22 78 19 Q86 25 87 32 Q81 33 78 38 Q85 40 88 45" stroke-width="3.400"/><path d="M140 40 Q148 27 164 30 Q155 34 153 41 Q160 43 162 49 Q155 48 150 52" stroke-width="3.400"/><path d="M58 118 Q44 120 36 131 Q48 130 57 136" stroke-width="3.200"/><path d="M114 31 q-3 -12 7 -15" fill="none" stroke-width="3"/></g><g data-p="xLemS" style="display:none" stroke="none"><path d="M140 131 q8 -5 14 0 q3 8 -5 9 q-10 1 -9 -9z" fill="#8a6a52" opacity=".6"/><circle cx="162" cy="146" r="2.300" fill="#c98a4a"/></g><path data-p="browS" d="M145 96 q9 -5 16 0" fill="none" stroke-width="3"/><g data-p="wHeadS"></g>
    </g>
    </g>
    <g data-p="fr"><g data-p="frO">${X.collar}</g><g data-p="wAo"></g><g data-p="wNeck"></g></g><g data-p="sd" style="display:none"><g data-p="sdO">${X.collarSide}</g><g data-p="wAoS"></g><g data-p="wNeckS"></g></g><g data-p="bk" style="display:none" clip-path="url(#${uid}b)"><g data-p="bkO">${X.bodyBack}</g><g data-p="wAoB"></g><g data-p="wLungB"></g><g data-p="wNeckB"></g></g>
    <g data-p="prop" style="display:none">${X.prop}</g><g data-p="propS" style="display:none">${X.propSide}</g>
    <g data-p="belt" style="display:none"><path d="M100 203 Q122 212 144 203" fill="none" stroke-width="12"/><path d="M100 203 Q122 212 144 203" fill="none" stroke="#8b5a3a" stroke-width="6"/><g transform="translate(116 211) rotate(80)"><g data-p="beltGun"></g></g><path d="M106 212 L126 210 L125 230 Q117 240 110 231Z" fill="#a97048"/><path d="M111 217 L121 216" stroke="#f2bf4b" stroke-width="3"/></g>
    <g data-p="armLg">${limb('armL', 12, X.sleeveL)}<g data-p="cuffL">${X.cuff || ''}</g><g data-p="wPon"></g><g data-p="carry"></g><g data-p="hold"><g data-p="hCup" style="display:none"><g transform="translate(5 -2) scale(1.45)"><path d="M-9 -10 H9 Q9 5 0 5 Q-9 5 -9 -10Z" fill="#f4efe6" stroke-width="3"/><path d="M-7 -7 H7" stroke="#a9763c" stroke-width="2.600"/><path d="M-3 -1 q3 3 6 0" stroke="#5f9d8f" stroke-width="2" fill="none"/></g></g><g data-p="hFan" style="display:none"><path d="M-18.7 -7.6 L-44.5 -18.0 A48 48 0 0 1 44.5 -18.0 L18.7 -7.6 A20.2 20.2 0 0 0 -18.7 -7.6Z" fill="#e5483f"/><path d="M-37.7 -16.8 A41.3 41.3 0 0 1 37.7 -16.8" stroke="#ffd98a" stroke-width="3" fill="none"/><path d="M0 0 L-19.3 -8.6 M0 0 L-13.6 -16.2 M0 0 L-5.1 -20.5 M0 0 L5.1 -20.5 M0 0 L13.6 -16.2 M0 0 L19.3 -8.6" stroke-width="4"/><path d="M-14.8 -16.4 L-25.7 -28.5 M-7.9 -20.6 L-13.8 -35.8 M0.0 -22.1 L0.0 -38.4 M7.9 -20.6 L13.8 -35.8 M14.8 -16.4 L25.7 -28.5" stroke="#ffd98a" stroke-width="2" opacity=".7"/><g fill="#fff3dc" stroke="none"><circle cx="-14" cy="-30" r="4"/><circle cx="-7" cy="-34" r="4"/><circle cx="-10" cy="-25" r="4"/><circle cx="17" cy="-31" r="3.500"/><circle cx="23" cy="-27" r="3.500"/></g><circle r="4" fill="#f2bf4b" stroke-width="2.600"/></g><g data-p="hGun" style="display:none"></g><g data-p="hFlag" style="display:none"><path d="M0 14 V-62" stroke-width="7"/><path d="M0 13 V-61" stroke="#c98558" stroke-width="2.600"/><path d="M2 -60 Q16 -68 28 -59 Q38 -52 48 -58 L46 -30 Q36 -25 27 -31 Q14 -39 2 -31Z" fill="#fff"/></g><g data-p="hPot" style="display:none"><path d="M3 8 Q-2 -14 19 -15 Q40 -14 35 8Z" fill="#5f9d8f" stroke-width="3"/><path d="M35 -2 Q46 -4 49 -13" fill="none" stroke-width="8"/><path d="M35 -2 Q46 -4 49 -13" fill="none" stroke="#5f9d8f" stroke-width="3.800"/><path d="M4 -8 Q-9 -12 -8 -1 Q-6 7 4 5" fill="none" stroke-width="3.600"/><circle cx="19" cy="-19" r="3.600" fill="#f2bf4b" stroke-width="2.600"/></g></g><circle data-p="handL" r="7.500" fill="${SKIN}"/></g>
  </g>
 </g>
</svg>`;
  const svg = holder.firstElementChild, p = {};
  svg.querySelectorAll('[data-clip]').forEach((e) => e.setAttribute('clip-path', `url(#${uid}h)`));
  svg.querySelectorAll('[data-p]').forEach((e) => { p[e.dataset.p] = e; });
  // Trang phục đặc biệt: đổi màu vải, kéo dài váy, thêm hoạ tiết. dye giữ màu gốc của từng nét thuộc phần quần áo.
  let simT = 0; const dtU = 0.03; let pon = null; let outfit = null; const dye = [];
  for (const e of svg.querySelectorAll('[fill],[stroke]')) if (e !== svg && !e.closest('[data-p="head"],[data-p="hairBack"],[data-p="prop"],[data-p="propS"],[data-p="hold"],[data-p="hFanR"],[data-p="belt"],[data-p="wLung"],[data-p="wPon"],defs')) dye.push([e, e.getAttribute('fill'), e.getAttribute('stroke')]);
  const dyed = (s) => (outfit ? s.replace(/#[0-9a-f]{6}/g, (c) => outfit.map[c] || c) : s);
  function dressUp(o) {
    if (o === outfit) return; outfit = o; const m = o ? o.map : {};
    for (const [e, a, b] of dye) { if (a) e.setAttribute('fill', m[a] || a); if (b) e.setAttribute('stroke', m[b] || b); }
    const gn = !!(o && o.gown), hide = (e, on) => { e.style.display = on ? 'none' : ''; }; // áo dài thay hẳn thân áo, quần ống rộng
    for (const k of ['bodyO', 'frO', 'sdO']) hide(p[k], gn); for (const e of p.bkO.children) if (e.tagName !== 'g') hide(e, gn); for (const k of ['cuffL', 'cuffR']) hide(p[k], gn); hide(p.gownG, !gn); hide(p.gownB, !gn);
    for (const k of ['legL', 'legR']) { A(k, 'stroke-width', gn ? 19 : 13); A(k + 'O', 'stroke-width', gn ? 26 : 20); if (gn) A(k, 'stroke', o.pants); }
    for (const e of [...p.knees.querySelectorAll('[fill]'), ...p.kneesS.querySelectorAll('[fill]')]) { if (!e.dataset.c) e.dataset.c = e.getAttribute('fill'); if (gn) e.setAttribute('fill', o.pants); }
    if (gn) { A('gown', 'fill', o.gown); A('gownB', 'fill', o.gown2); A('gownL', 'stroke', o.gown2); p.gownA.innerHTML = o.art; }
    p.wAo.innerHTML = o ? o.front : ''; p.wAoS.innerHTML = o ? o.side : ''; p.wAoB.innerHTML = o ? o.behind : ''; p.wHem.innerHTML = o && o.hem ? [0, 1, 2, 3].map(() => `<g>${o.hem}</g>`).join('') : '';
  }
  function drawGown(P, hip, sk) { // tà áo dài: hai mép đi theo các điểm mềm của váy cũ nên vẫn bay theo người
    const low = 285 - (hip - HIP), pt = (q, x) => ({ x, y: Math.max(214, Math.min(low, 272 + (q.y - q.r[1]))) }), { k0, k1, k2, k3, k4 } = P;
    const L = pt(k1, k0.x * 0.42 + k1.x * 0.58), M = pt(k2, k2.x), R = pt(k3, k4.x * 0.42 + k3.x * 0.58), g = (n) => f(n), kn = low < 255 ? 5 : 0;
    A('gown', 'd', `M100 159 Q122 153 144 159 Q152 183 146 203 Q${g(150 + (R.x - 154) * 0.3 + kn)} 236 ${g(R.x + kn)} ${g(R.y)} Q${g((R.x + M.x) / 2)} ${g((R.y + M.y) / 2 + 4)} ${g(M.x)} ${g(M.y + 2)} Q${g((L.x + M.x) / 2)} ${g((L.y + M.y) / 2 + 4)} ${g(L.x - kn)} ${g(L.y)} Q${g(94 + (L.x - 90) * 0.3 - kn)} 236 98 203 Q92 183 100 159Z`);
    A('gownL', 'd', `M104 206 Q${g(L.x * 0.4 + 60)} 232 ${g(L.x * 0.8 + 24)} ${g(L.y - 12)} M140 206 Q${g(R.x * 0.4 + 84)} 232 ${g(R.x * 0.8 + 24)} ${g(R.y - 12)}`);
    A('gownB', 'd', `M98 200 H146 Q${g(R.x + 6)} 236 ${g(R.x + 9)} ${g(Math.max(212, R.y - 5))} Q122 ${g(M.y - 1)} ${g(L.x - 9)} ${g(Math.max(212, L.y - 5))} Q${g(L.x - 6)} 236 98 200Z`);
    p.gownB.style.display = low < 236 ? 'none' : ''; // ngồi mép cửa sổ thì tà sau nằm dưới người
    A('gownA', 'transform', `translate(${g((L.x + R.x) / 2)} ${g(Math.min(L.y, R.y))}) rotate(${g((M.x - 122) * -0.4)})`); show('gownA', !view.back || yaw < 0.5);
  }
  function hang(P, hip) { // váy dài: kéo gấu xuống, không cho chìm dưới đất
    if (!outfit || outfit.gown) return P; const q = { ...P }, low = 288 - (hip - HIP);
    for (const id of ['k0', 'k1', 'k2', 'k3', 'k4', 'o0', 'o1', 'o2', 'o3']) if (P[id]) { const long = id[0] === 'k' ? outfit.long : outfit.long * 0.35; q[id] = { ...P[id], x: 122 + (P[id].x - 122) * (id[0] === 'k' ? 1.1 : 1.04), y: Math.max(P[id].y, Math.min(P[id].y + long, low)) }; }
    [...p.wHem.children].forEach((e, i) => { const a = q['k' + i], b = q['k' + (i + 1)]; e.setAttribute('transform', `translate(${f((a.x + b.x) / 2)} ${f((a.y + b.y) / 2 - 12)})`); }); return q;
  }
  const A = (n, k, v) => p[n].setAttribute(k, v);
  const f = (n) => n.toFixed(2);
  const rad = Math.PI / 180, sin = Math.sin, cos = Math.cos, PI2 = Math.PI * 2;

  // hướng: vai/khuỷu 0 = buông thẳng, dương = đưa ra trước
  const REST = { hip: HIP, lean: 0, head: 0, hem: 0, wing: 1, wingRot: 0, ant: 0,
    aL: -10, eL: 14, aR: 12, eR: 14, lx: 0, ly: 0, la: 0, rx: 0, ry: 0, ra: 0, lookX: 0, lookY: 0, brow: 0, sway: 0, prop: 0 };
  let cur = { ...REST };

  // Một chu kỳ bàn chân: 58% chạm đất trượt đều về sau, 42% nhấc lên đưa ra trước
  const STRIDE = 23, STANCE = 0.58;
  const CYCLE = (2 * STRIDE) / STANCE; // quãng đường mỗi chu kỳ => chân không bị trượt
  function foot(ph) {
    ph = ((ph % 1) + 1) % 1;
    if (ph < STANCE) {
      const k = ph / STANCE;
      const a = k < 0.15 ? -16 * (1 - k / 0.15) : k > 0.72 ? 30 * ((k - 0.72) / 0.28) : 0;
      return { x: STRIDE * (1 - 2 * k), y: k > 0.72 ? -6 * ((k - 0.72) / 0.28) : 0, a };
    }
    const k = (ph - STANCE) / (1 - STANCE), e = k * k * (3 - 2 * k);
    return { x: -STRIDE + 2 * STRIDE * e, y: -6 * (1 - k) - 13 * sin(Math.PI * k), a: 30 * (1 - k) * (1 - k) - 16 * k * k };
  }

  let blinkAt = 2, last = 0;
  function pose(state, t, talking, c = {}) {
    const dt = Math.min(0.05, Math.max(0, t - last)); last = t;
    view.spin = view.gunRot = undefined; view.gunUp = 0; view.umb = false; view.khoi = false; view.hold = ''; view.noCarry = ['gather', 'hang', 'sleep', 'hug', 'chew', 'drag', 'tired', 'kneel', 'sulk', 'duel', 'aimgun', 'ouch', 'giveup', 'culet', 'phung'].includes(state) || !!c.kneel; simDt = dt; if (c.env) env = c.env; view.belt = ['duel', 'aimgun', 'ouch', 'giveup'].includes(state) || !!c.belt;
    const g = { ...REST }; let rate = 14, eyes = 'eOpen', mouth = 'smirk', flush = 0, tint = '#ff5a5a', back = !!c.back, sideOn = !!c.side && !c.back, legs = true, prop = false, kneel = false;
    const u = c.u || 0; // giây kể từ lúc vào trạng thái
    g.lookX = c.lookX || 0; g.lookY = c.lookY || 0;
    g.ant = sin(t * 2.3) * 4; g.wing = 1 - 0.12 * (0.5 + 0.5 * sin(t * 2.2));

    if (state === 'walk' && sanOn) { // đứng trên mây, trên thảm thì lướt chứ không bước
      const m = sin(t * 3.2); rate = 12; g.lx = 13; g.rx = -13; g.hip = HIP + 4 + m * 1.5; g.lean = c.run ? 12 : 7; g.head = -5 + m; g.aL = -34 + m * 5; g.eL = -12; g.aR = 30 + m * 5; g.eR = 26; g.hem = -9; g.ant = -8; g.wing = 0.85 + 0.12 * m; mouth = c.run ? 'open' : 'cat';
    } else if (state === 'walk') {
      rate = 40;
      const ph = (c.dist || 0) / CYCLE, L = foot(ph), R = foot(ph + 0.5), sw = cos(ph * PI2);
      g.lx = L.x; g.ly = L.y; g.la = L.a; g.rx = R.x; g.ry = R.y; g.ra = R.a;
      g.hip = HIP + 2.5 + 3.2 * cos(ph * PI2 * 2 - 0.7);      // hạ khi tiếp đất, nhô khi chân lướt qua
      g.lean = 3.5; g.head = -2 + 1.6 * sin(ph * PI2 * 2 - 1.6) + 2.2 * sin(ph * PI2 - 0.5); g.sway = 5 * sin(ph * PI2 + 0.4);  // đầu trễ hơn thân một nhịp
      g.aL = -sw * 34; g.eL = 24 + 14 * Math.max(0, -sw); g.aR = sw * 34; g.eR = 24 + 14 * Math.max(0, sw);
      g.hem = -5 + 4 * sin(ph * PI2 * 2 - 1.2); g.ant = -7 + 7 * sin(ph * PI2 * 2 - 2.2);
      g.wing = 0.86 + 0.1 * sin(ph * PI2 * 2 - 1);
      if (c.run) { g.lean = 9; g.aL *= 1.5; g.aR *= 1.5; g.eL += 34; g.eR += 34; mouth = 'open'; }
    } else if (state === 'sit' || state === 'sleep') {
      const zz = state === 'sleep', br = sin(t * (zz ? 1.6 : 2.2));
      g.hip = 268 + br * 0.5; g.lx = 40; g.rx = 36; g.ly = -1; g.ry = -1;
      g.la = -58 + (zz ? 0 : sin(t * 3) * 10); g.ra = -58 - (zz ? 0 : sin(t * 3) * 10);
      g.aL = zz ? 18 : -26; g.eL = zz ? 30 : 4; g.aR = zz ? 14 : 26; g.eR = zz ? 34 : 10;
      g.head = zz ? 13 + br * 3 : sin(t * 1.3) * 4; if (zz) { eyes = 'eShut'; mouth = 'small'; g.wing = 0.6; g.ant = 14; }
    } else if (state === 'happy') {
      eyes = 'eHappy'; mouth = 'open'; const s = sin(t * 14);
      g.aL = -42; g.eL = 70; g.aR = 122 + s * 12; g.eR = 10 + s * 18; g.head = s * 2.5; g.wing = 0.85 + 0.15 * s;
    } else if (state === 'pat') {
      eyes = 'eHappy'; mouth = 'cat'; const s = sin(t * 7);
      g.hip = HIP + 7 + s; g.head = s * 6; g.aL = 34; g.eL = 88; g.aR = 30; g.eR = -10 + 92; g.ant = 20 + s * 8; g.wing = 0.75 + 0.2 * sin(t * 18); g.brow = -2;
      if (c.kneel) { kneel = true; g.hip = 267 + s * 0.8; g.aL = 14; g.eL = 6; g.aR = -14; g.eR = -6; }
    } else if (state === 'kneel') { // quỳ ngồi, nhìn thẳng, hai tay đặt trên đùi
      const br = sin(t * 2), sway = sin(t * 0.55); kneel = true;
      g.hip = 267 + br * 0.8; g.aL = 14 + br; g.eL = 6; g.aR = -14 - br; g.eR = -6; g.head = sway * 3.5 + (sin(t * 0.23) > 0.8 ? 5 : 0); g.lean = sway * 0.6; mouth = sin(t * 0.31) > 0.5 ? 'cat' : 'smirk';
    } else if (state === 'crouch') {
      g.hip = HIP + 17; g.lean = 9; g.aL = -48; g.eL = 10; g.aR = -36; g.eR = 10; g.head = -4; g.wing = 1.05; rate = 26;
    } else if (state === 'jump') {
      eyes = 'eHappy'; mouth = 'open'; const up = (c.vy || 0) < 0; rate = 22;
      g.aL = up ? -140 : -100; g.eL = -10; g.aR = up ? 140 : 100; g.eR = 10;
      g.lx = up ? -12 : -4; g.ly = up ? -12 : -5; g.la = up ? 34 : 8; g.rx = up ? 8 : 6; g.ry = up ? -20 : -8; g.ra = up ? 14 : 0;
      g.hem = up ? 0 : 6; g.wing = 0.75 + 0.3 * sin(t * 38);
    } else if (state === 'dance') {
      eyes = Math.floor(t * 0.9) % 2 ? 'eHappy' : 'eOpen'; mouth = 'open'; rate = 26;
      const b = t * 7.2, s = sin(b), two = sin(b * 2), part = Math.floor(u / 1.75) % 3;
      g.hip = HIP + 5 + 4 * cos(b * 2); g.lean = s * 6; g.head = -s * 9; g.sway = -cos(b) * 6; g.hem = -s * 9; g.ant = s * 14; g.wing = 0.85 + 0.15 * two;
      if (part === 0) { g.aL = -80 + s * 34; g.eL = -20; g.aR = 80 + s * 34; g.eR = 20; }
      else if (part === 1) { g.aL = -132 + s * 22; g.eL = -14; g.aR = 132 + s * 22; g.eR = 14; }
      else { g.aL = 48 + two * 14; g.eL = 100; g.aR = 48 - two * 14; g.eR = 92; }
      g.lx = -5; g.rx = 5; if (s > 0.1) { g.rx = 16; g.ry = -11 * s; g.ra = -22 * s; } else if (s < -0.1) { g.lx = -16; g.ly = 11 * s; g.la = -22 * s; }
    } else if (state === 'stretch') {
      const k = Math.min(1, u / 0.8), s = sin(t * 9) * (u > 0.8 && u < 2 ? 1.5 : 0);
      eyes = 'eShut'; mouth = 'o'; g.aL = -140 * k + s; g.eL = -16; g.aR = 140 * k - s; g.eR = 16; g.hip = HIP - 3 * k; g.la = g.ra = 8 * k; g.head = -7 * k; g.wing = 1 + 0.12 * k;
    } else if (state === 'drag') {
      mouth = 'o'; const s = sin(t * 9), v = c.swing || 0; g.brow = -4;
      g.aL = -72 + s * 14; g.eL = -20; g.aR = 78 - s * 14; g.eR = 20;
      g.lx = -8 + s * 9 - v * 0.2; g.rx = 6 - s * 9 - v * 0.2; g.ly = -3; g.ry = -6; g.la = 26 + s * 10; g.ra = 22 - s * 10; g.wing = 0.75 + 0.25 * sin(t * 24);
    } else if (state === 'fall' || state === 'fly') {
      mouth = 'open'; const s = sin(t * 22); g.brow = -5; rate = 24;
      if (state === 'fly' && u > 0.9) { eyes = 'eDizzy'; mouth = 'wave'; }
      g.aL = -120 + s * 24; g.eL = -12; g.aR = 124 - s * 24; g.eR = 12;
      g.lx = -14 + s * 5; g.rx = 14 - s * 5; g.ly = -7; g.ry = -11; g.la = 20; g.ra = -10; g.wing = 0.7 + 0.35 * sin(t * 40); g.hem = 5; g.ant = -14;
    } else if (state === 'splat') {
      eyes = 'eDizzy'; mouth = 'wave'; g.aL = -125; g.eL = -20; g.aR = 118; g.eR = 24; g.lx = -10; g.rx = 8; g.la = 30; g.ra = 12; g.wing = 0.55; g.ant = 22; g.head = sin(t * 3) * 3;
    } else if (state === 'getup') {
      eyes = 'eShut'; mouth = 'wave'; const s = sin(t * 20); g.hip = HIP + 8; g.aL = -120; g.eL = 50; g.aR = 20; g.head = s * 5; g.wing = 0.8 + 0.2 * s;
    } else if (state === 'ledge') { // ngồi mép cửa sổ, đung đưa chân
      const s = sin(t * 2.6), br = sin(t * 2.1);
      g.hip = 284 + br * 0.5; g.lx = 16 + s * 8; g.rx = 12 - s * 8; g.ly = 50 - Math.abs(s) * 3; g.ry = 50 - Math.abs(s) * 3; g.la = -s * 16; g.ra = s * 16;
      g.aL = -30; g.eL = 8; g.aR = 30; g.eR = -8; g.head = sin(t * 1.3) * 5;
      if (c.du !== undefined) { const k = c.du, f = Math.max(0, k), b = Math.max(0, -k); rate = 14; g.hip = 284; g.lx = 20 + f * 22 - b * 16; g.rx = 15 + f * 22 - b * 16; g.ly = 50 - f * 22 - b * 8; g.ry = 48 - f * 22 - b * 8; g.la = -f * 58 + b * 46; g.ra = -f * 52 + b * 40; g.lean = -f * 9 + b * 6; g.head = f * 6 - b * 5; g.aL = 24; g.eL = 128; g.aR = 40; g.eR = 112; eyes = k > 0.5 ? 'eHappy' : 'eOpen'; mouth = Math.abs(k) > 0.4 ? 'open' : 'cat'; } // đu tới thì duỗi chân ngả ra sau, đu lui thì co chân
    } else if (state === 'watch') { // ngồi quay lưng, cùng nhìn vào màn hình
      const peek = !back, s = sin(t * 15);
      g.hip = 270 + sin(t * 2.1) * 0.6; legs = false; g.lx = g.rx = 0; g.head = (c.tilt || 0) * 9 + sin(t * 0.8) * 3;
      if (c.cheer) { const w = back ? 102 : 138; g.aL = -w + s * 12; g.eL = back ? 0 : -10; g.aR = w - s * 12; g.eR = back ? 0 : 10; g.hip -= Math.abs(s) * 4; if (peek) { eyes = 'eHappy'; mouth = 'open'; } } else { g.aL = -24; g.eL = 44; g.aR = 24; g.eR = -44; }
    } else if (state === 'read') {
      g.hip = 268 + sin(t * 1.8) * 0.5; g.lx = 40; g.rx = 36; g.ly = g.ry = -1; g.la = g.ra = -58;
      g.aL = -26; g.eL = 42; g.aR = 26; g.eR = -42; g.head = 4 + sin(t * 0.7) * 2.5; g.lookY = 1; g.lookX = sin(t * 1.9); if (sideOn) { g.aL = 34; g.eL = 52; g.aR = 44; g.eR = 44; g.head = 9 + sin(t * 0.7) * 2.5; } prop = true; mouth = 'small'; g.prop = sin(t * 0.7) * 2;
    } else if (state === 'chew') {
      const m = Math.floor(t * 7) % 2; eyes = 'eHappy'; mouth = m ? 'chew' : 'small'; g.aL = 34; g.eL = 92; g.aR = -8; g.eR = -70; g.head = sin(t * 14) * 1.6; g.hip = HIP + 2 + Math.abs(sin(t * 7)) * 1.6; flush = 0.1; tint = '#ff8a9a';
    } else if (state === 'yum') {
      const s = sin(t * 13); eyes = 'eStar'; mouth = 'open'; g.aL = -128 + s * 14; g.eL = -14; g.aR = 128 - s * 14; g.eR = 14; g.head = s * 4; g.wing = 0.8 + 0.25 * s; flush = 0.16; tint = '#ff8a9a'; rate = 22;
    } else if (state === 'yuck') {
      eyes = 'eSquint'; mouth = 'tongue'; g.lean = -8; g.head = sin(t * 19) * 7; g.aL = -52; g.eL = -30; g.aR = 92; g.eR = 26; flush = 0.34; tint = '#7fae5a'; rate = 24; g.brow = 3;
    } else if (state === 'spicy') {
      const ph = t * 3.4, L = foot(ph), R = foot(ph + 0.5), s = sin(t * 26); eyes = 'eSquint'; mouth = 'open'; rate = 40;
      g.lx = L.x * 0.7; g.ly = L.y; g.la = L.a; g.rx = R.x * 0.7; g.ry = R.y; g.ra = R.a; g.aL = -112 + s * 26; g.eL = -10; g.aR = 112 + s * 26; g.eR = 10; g.head = -8 + s * 3; flush = 0.55; g.wing = 0.7 + 0.35 * s;
    } else if (state === 'sulk') {
      back = !c.peek; eyes = 'eShut'; mouth = 'frown'; g.head = back ? 5 : 7; g.aL = back ? -36 : 22; g.eL = back ? 84 : 74; g.aR = back ? 36 : -20; g.eR = back ? -84 : -74; g.hip = HIP + 3 + sin(t * 2.4) * 0.8; g.brow = 4; g.ant = 18;
    } else if (state === 'hang') {
      const s = sin(t * 7), v = c.swing || 0; eyes = 'eHappy'; mouth = 'open'; g.aL = -148; g.eL = 34; g.aR = 148; g.eR = -34; g.lx = -8 + s * 7 - v * 0.2; g.rx = 7 - s * 7 - v * 0.2; g.ly = -2; g.ry = -5; g.la = 24; g.ra = 20; g.wing = 0.75 + 0.25 * sin(t * 24);
    } else if (state === 'tired') {
      const s = sin(t * 8); eyes = 'eShut'; mouth = 'open'; g.hip = HIP + 9 + s * 1.6; g.lean = 13; g.head = 8 + s * 2; g.aL = 4; g.eL = 14; g.aR = 0; g.eR = 14; flush = 0.18;
    } else if (state === 'aim') { // rình con trỏ, lắc hông lấy đà như mèo
      const s = sin(t * 15) * Math.min(1, u / 0.8); g.hip = HIP + 14 - (u < 0.35 ? 14 * (1 - u / 0.35) : 0); g.lean = 9; g.sway = s * 9; g.head = -5; g.aL = -46 + s * 5; g.eL = 14; g.aR = 34 - s * 5; g.eR = 26; g.lx = -7; g.rx = 7; g.brow = -3; g.ant = s * 9; mouth = u < 0.45 ? 'o' : 'cat'; rate = 22;
    } else if (state === 'tea') { // quỳ nghiêng bên bàn trà
      const m = c.mode, br = sin(t * 2), s = sin(t * 9); kneel = true; g.hip = 265 + br * 0.7; g.lean = 2; g.head = 2 + sin(t * 0.7) * 2; view.hold = c.hold; view.holdTilt = 0;
      if (c.hold === 'cup') { g.aL = 30 + br; g.eL = 62; g.aR = 36; g.eR = 60; } else { g.aL = 26; g.eL = 24; g.aR = 32; g.eR = 26; }
      if (m === 'pour') { g.lean = 11; g.aL = 88; g.eL = 2; g.aR = 60; g.eR = 30; g.head = 4; g.lookY = 1; view.holdTilt = 34; }
      else if (m === 'sip') { g.aL = 98; g.eL = 72; g.aR = 84; g.eR = 70; g.head = -5; eyes = 'eShut'; mouth = 'small'; view.holdTilt = -32; flush = 0.1; tint = '#ff8a9a'; }
      else if (m === 'talk') { g.aR = 40 + sin(t * 5) * 14; g.eR = 66; g.head = sin(t * 5) * 3; mouth = 'cat'; }
      else if (m === 'look') { g.lookY = 1; g.head = 6; mouth = 'open'; }
      else if (m === 'chew') { eyes = 'eHappy'; mouth = Math.floor(t * 7) % 2 ? 'chew' : 'small'; g.head = s * 1.6; }
      else if (m === 'yum') { eyes = 'eStar'; mouth = 'open'; g.head = s * 4; g.hip -= Math.abs(s) * 2; flush = 0.16; tint = '#ff8a9a'; g.wing = 0.85 + 0.2 * s; }
      else if (m === 'nice') { eyes = 'eHappy'; mouth = 'open'; g.head = s * 2.5; flush = 0.1; tint = '#ff8a9a'; }
      else if (m === 'yuck') { eyes = 'eSquint'; mouth = 'tongue'; g.lean = -6; g.head = sin(t * 19) * 6; flush = 0.34; tint = '#7fae5a'; }
    } else if (state === 'duel') { // đứng chờ rút súng, tay lơ lửng cạnh bao
      const s = sin(t * 9) * 3, br = sin(t * 2.4); g.hip = HIP + 6 + br; g.lx = 11; g.rx = -13; g.lean = 3; g.aL = -20 + s; g.eL = 58 - s; g.aR = -30; g.eR = 40; g.brow = 4; g.head = br * 1.5; mouth = 'smirk'; rate = 20;
    } else if (state === 'cau') { // cầm cần câu bằng hai tay, c.kick: dây càng căng càng ngả ra sau
      const k = c.kick || 0, br = sin(t * 2.2); view.noCarry = true; g.hip = HIP + 4 + Math.max(0, k) * 6 + br; g.lx = 12; g.rx = -13; g.lean = 3 - k * 17; g.aL = 74 + k * 16 + br; g.eL = 20 - k * 8; g.aR = 58 + k * 22; g.eR = 34; g.head = k * 7 + br; g.brow = k > 0.4 ? 5 : 0; mouth = k > 0.55 ? 'open' : k > 0.25 ? 'small' : 'smirk'; if (k > 0.8) eyes = 'eSquint'; rate = 20;
    } else if (state === 'aimgun') { // giơ súng, giật lên sau mỗi phát
      const k = c.kick || 0; g.hip = HIP + 7; g.lx = 13; g.rx = -14; g.lean = 4 - k * 9; g.aL = 80 + k * 34; g.eL = 4 + k * 10; g.aR = -34; g.eR = 34; g.brow = 5; g.head = -k * 5; view.hold = 'gun'; mouth = k > 0.3 ? 'open' : 'smirk'; rate = 30;
    } else if (state === 'ouch') {
      const s = sin(t * 24) * Math.max(0, 1 - u * 2); eyes = 'eSquint'; mouth = 'open'; g.lean = -15 + s * 3; g.head = -9 + s * 5; g.hip = HIP + 5; g.lx = 15; g.rx = -8; g.la = -12; g.aL = 40; g.eL = 30; g.aR = -80; g.eR = -20; view.hold = c.hold === 'gun' ? 'gun' : ''; rate = 30; g.wing = 0.6;
    } else if (state === 'giveup') { // choáng, vẫy cờ trắng
      const s = sin(t * 8); eyes = 'eDizzy'; mouth = 'wave'; g.hip = HIP + 6; g.lean = s * 4; g.head = -s * 7; g.aL = 128 + s * 16; g.eL = 8; g.aR = -20; g.eR = 20; view.hold = 'flag'; view.holdTilt = s * 18 + 8; g.ant = 16; rate = 16;
    } else if (state === 'muaquat') { // múa quạt: vẽ vòng, che mặt, xoay người
      const b = t * 2.7, s = sin(b), q = cos(b), part = Math.floor((u % 12) / 3); view.hold = 'fan'; rate = 9; eyes = part === 2 ? 'eShut' : 'eHappy'; mouth = part === 2 ? 'small' : 'cat';
      g.hip = HIP + 4 + 3 * cos(b * 2); g.lean = s * 6; g.head = -s * 8; g.sway = -q * 5; g.hem = -s * 7; g.lx = -7 - s * 4; g.rx = 7 - s * 4; if (s > 0.3) { g.ry = -7 * s; g.ra = -14 * s; } else if (s < -0.3) { g.ly = 7 * s; g.la = -14 * s; }
      if (part === 0) { g.aL = -98 + s * 34; g.eL = -10; g.aR = 98 + s * 34; g.eR = 10; } else if (part === 1) { g.aL = -142 + s * 16; g.eL = -8; g.aR = 62 + q * 26; g.eR = 14; }
      else if (part === 2) { const k = u % 3 > 2 ? 1 : 0; g.aL = k ? -120 : 44; g.eL = k ? -10 : 112; g.aR = k ? 120 : -44; g.eR = k ? 10 : -112; if (k) { eyes = 'eStar'; mouth = 'open'; } }
      else { back = u % 3 > 0.5 && u % 3 < 1.7; g.aL = -100; g.eL = 0; g.aR = 100; g.eR = 0; }
    } else if (state === 'bo') { // tiết mục theo bộ trang phục
      const b = t * 5, s = sin(b), q = cos(b), a = c.act; g.hip = HIP + 5; g.lx = 10; g.rx = -11; rate = 20;
      if (a === 'tethien') { // xoay gậy vòng vòng, đổi tay cao thấp, cuối bài đứng một chân
        const part = Math.floor(u / 1.8) % 4; view.spin = part === 3 ? -72 : -u * 620; g.lean = s * 5; g.head = -s * 5; mouth = 'open'; if (part === 0) { g.aL = -92; g.eL = 4; g.aR = 70; g.eR = 30; } else if (part === 1) { g.aL = -158; g.eL = 4; g.aR = 40; g.eR = 60; g.hip = HIP + 9; } else if (part === 2) { g.aL = 74; g.eL = 14; g.aR = -40; g.eR = 20; } else { eyes = 'eStar'; g.aL = -100; g.eL = 0; g.aR = 140; g.eR = 26; g.rx = 2; g.ry = -26; g.ra = 24; g.lx = 0; g.hip = HIP; }
      } else if (a === 'giong') { // vung tre quét ngang rồi giậm chân
        const k = sin(u * 4.4); view.spin = -20 + k * 88; g.aL = -72 + k * 62; g.eL = 6; g.aR = 62 - k * 28; g.eR = 20; g.lean = k * 11; g.head = -k * 7; g.brow = 5; mouth = 'open'; if (k > 0.2) { g.rx = -16; g.ry = -15 * k; g.ra = 14; }
      } else if (a === 'thachsanh') { view.spin = -58 + s * 2; g.aL = 34; g.eL = 40 + s * 2; g.aR = -30 + sin(t * 13) * 9; g.eR = -64; g.head = sin(t * 2.2) * 8; g.lean = sin(t * 2.2) * 3; eyes = 'eShut'; mouth = 'cat';
      } else if (a === 'arthur' || a === 'sam') { const k = Math.min(1, u / 0.7), h = a === 'sam' && u > 1.5 && u < 2.1 ? sin(t * 60) * 5 : 0; view.spin = -14 - (1 - k) * 40 + h; g.aL = -128 * k; g.eL = -8; g.aR = 44; g.eR = 74; g.hip = HIP - 2 * k + 3; g.lean = -3; g.head = -4 + h * 0.4; eyes = u > 0.8 ? 'eStar' : 'eOpen'; mouth = 'open';
      } else if (a === 'rung') { const k = (u % 2.4) / 2.4, pull = k < 0.55 ? Math.min(1, k / 0.35) : 0; view.spin = 6; g.aL = 88; g.eL = 2; g.aR = 78 - pull * 20; g.eR = 14 + pull * 96; g.lean = -3 - pull * 4; g.brow = 5; mouth = pull ? 'small' : 'smirk';
      } else if (a === 'taysung') { // rút súng, xoay trên ngón tay, tung lên bắt lại, bắn hai phát, thổi khói rồi cất
        const k = Math.max(0, 1 - Math.min(u > 5.15 ? u - 5.15 : 9, u > 4.6 ? u - 4.6 : 9) / 0.35); g.brow = 4; view.belt = true; rate = 24; mouth = 'smirk';
        if (u < 0.35) { g.aL = -18; g.eL = 30; g.lean = 3; }
        else if (u < 2.4) { view.hold = 'gun'; view.gunRot = (u - 0.35) * 860; g.aL = -74 + s * 5; g.eL = -6; g.aR = 34; g.eR = 70; g.lean = s * 3; g.head = -s * 4; }
        else if (u < 3.9) { const q0 = Math.min(1, (u - 2.55) / 1.1), fly = q0 > 0 && q0 < 1; view.hold = 'gun'; view.gunUp = fly ? 4 * 128 * q0 * (1 - q0) : 0; view.gunRot = 1763 + Math.max(0, q0) * 1117; g.aL = fly ? -108 : -74; g.eL = -6; g.aR = 44; g.eR = 74; g.lookY = fly ? -1 : 0; g.head = fly ? 5 : 0; if (q0 >= 1) { eyes = 'eHappy'; mouth = 'open'; } }
        else if (u < 5.8) { view.hold = 'gun'; g.hip = HIP + 7; g.lx = 13; g.rx = -14; g.lean = 4 - k * 9; g.aL = 80 + k * 34; g.eL = 4 + k * 10; g.aR = -34; g.eR = 34; g.brow = 5; g.head = -k * 5; if (k > 0.3) mouth = 'open'; }
        else if (u < 7.1) { view.hold = 'gun'; view.gunRot = -96; g.aL = 10; g.eL = 84; g.aR = 40; g.eR = 74; g.head = -6; g.lookX = -0.6; mouth = 'small'; if (u > 6.2) eyes = 'eShut'; }
        else if (u < 7.7) { view.hold = 'gun'; view.gunRot = -96 - (u - 7.1) * 1300; g.aL = -40; g.eL = 10; g.aR = 40; g.eR = 74; }
        else { g.aL = -40; g.eL = 74; g.aR = 40; g.eR = -74; g.head = 9; g.lean = 3; eyes = 'eShut'; }
      } else if (a === 'sontinh') { // giơ gậy lên cao rồi giậm xuống, núi mọc
        const w = u % 1.8, k = w < 0.6 ? w / 0.6 : w < 0.85 ? 1 : Math.max(0, 1 - (w - 0.85) / 0.12), e = k * k * (3 - 2 * k); view.spin = -14 + (1 - e) * 10; g.aL = -40 - 105 * e; g.eL = -4; g.aR = 50 + 90 * e; g.eR = 20; g.hip = HIP + 9 - e * 9; g.lean = -4 * e + (1 - e) * 5; g.head = -5 * e; g.lx = 13; g.rx = -14; g.brow = 5; mouth = e > 0.5 ? 'open' : 'smirk'; rate = 34;
      } else if (a === 'thuytinh') { // đẩy sóng: hai tay lượn từ dưới lên
        const z = u * 2.6, m = sin(z), n = cos(z); view.spin = -12 + m * 16; g.aL = -86 + m * 46; g.eL = 6 + n * 16; g.aR = 92 + m * 46; g.eR = 10 - n * 20; g.lean = n * 7; g.head = -n * 5; g.hip = HIP + 4 - Math.abs(m) * 4; g.sway = n * 5; g.brow = 5; mouth = m > 0 ? 'open' : 'smirk'; eyes = 'eOpen'; rate = 16; g.wing = 0.85 + 0.15 * m;
      } else if (a === 'duongtang') { // chắp tay niệm kinh
        const m = sin(t * 2); view.noCarry = true; rate = 12; g.hip = HIP + 1 + m; g.lx = -4; g.rx = 4; g.aL = 26; g.eL = 118; g.aR = -26; g.eR = -118; g.head = 4 + m * 1.5; eyes = 'eShut'; mouth = sin(t * 9) > 0 ? 'small' : 'o';
      } else if (a === 'batgioi') { // cào ba nhát rồi xoa bụng
        if (u < 4.2) { const w = u % 1.2, k = w < 0.35 ? w / 0.35 : Math.max(0, 1 - (w - 0.35) / 0.16); view.spin = -30 + k * 40 - (1 - k) * 34; g.aL = -52 - 88 * k; g.eL = 4; g.aR = 40 + 50 * k; g.eR = 40; g.lean = -9 * (1 - k) + 6 * k; g.hip = HIP + 8 - k * 5; g.lx = 14; g.rx = -14; g.brow = 5; mouth = 'open'; rate = 34; }
        else { view.spin = 0; g.aL = -34; g.eL = 14; g.aR = -30 + sin(t * 8) * 9; g.eR = -96; g.lean = -5; g.head = s * 4; eyes = 'eHappy'; mouth = 'cat'; flush = 0.14; tint = '#ff8a9a'; }
      } else if (a === 'soi') { // rình rồi ngửa cổ hú
        const k = Math.min(1, Math.max(0, (u - 0.35) / 0.35)) * (u > 3.4 ? Math.max(0, 1 - (u - 3.4) / 0.3) : 1); view.noCarry = true; g.aL = 60 - 130 * k; g.eL = 70 - 40 * k; g.aR = -60 + 130 * k; g.eR = -70 + 40 * k; g.lean = 8 - 14 * k; g.head = 6 - 20 * k; g.hip = HIP + 10 - 9 * k; g.lx = 13; g.rx = -14; g.lookY = -k; g.brow = 6; eyes = k > 0.6 ? 'eShut' : 'eOpen'; mouth = k > 0.4 ? 'o' : 'open'; rate = 30;
      } else if (a === 'thosan') { // đưa tù và lên thổi
        const k = Math.min(1, u / 0.35), h = sin(t * 30) * (u % 1 > 0.3 ? 1 : 0); view.spin = 20 * k; g.aL = 34 * k; g.eL = 112 * k; g.aR = -40; g.eR = -74; g.lean = -5 * k + h * 0.5; g.head = -5 * k + h * 0.7; g.hip = HIP + 4; eyes = 'eSquint'; mouth = 'o'; flush = 0.16; tint = '#ff8a9a'; rate = 26;
      } else if (a === 'danh') { // bổ gậy tới trước (nhìn ngang)
        const k = u < 0.14 ? 0 : Math.min(1, (u - 0.14) / 0.1); g.aL = 158 - k * 88; g.eL = 8; g.aR = 120 - k * 60; g.eR = 20; view.spin = 128 - k * 44; g.lean = -8 + k * 20; g.head = -k * 6; g.lx = 12 + k * 8; g.rx = -14; g.hip = HIP + 5 + k * 5; g.brow = 6; mouth = 'open'; rate = 40;
      } else if (a === 'do') { view.spin = u * 1000; g.aL = 86 + s * 4; g.eL = 4; g.aR = 60; g.eR = 30; g.lean = -7; g.lx = 15; g.rx = -14; g.hip = HIP + 8; g.brow = 6; mouth = 'smirk'; // xoay gậy đỡ lửa
      } else if (a === 'cao') { const k = Math.abs(sin(u * 7)); g.aL = 140 - k * 70; g.eL = 14; g.aR = 70 + k * 70; g.eR = 14; g.lean = 12; g.lx = 14; g.rx = -15; g.hip = HIP + 7; g.brow = 5; mouth = 'open'; g.wing = 1; rate = 34;
      } else if (a === 'ne') { const k = Math.min(1, u / 0.16); g.lean = -20 * k; g.head = 8 * k; g.aL = 60 + 60 * k; g.eL = 20; g.aR = 40 + 50 * k; g.eR = 20; g.lx = 17; g.ly = -10 * k; g.la = -14; g.rx = -6; g.hip = HIP + 4; eyes = u < 0.3 ? 'eSquint' : 'eOpen'; mouth = 'o'; rate = 34;
      } else if (a === 'mualua') { // múa dải lụa: tay lượn sóng, thỉnh thoảng xoay một vòng
        const z = t * 2.1, m = sin(z), n = cos(z); back = u % 3.6 > 2.5 && u % 3.6 < 3.2; rate = 10; g.aL = -96 + m * 42; g.eL = -14 + n * 26; g.aR = 96 + m * 42; g.eR = 14 + n * 26; g.lean = m * 8; g.head = -m * 9; g.sway = -n * 7; g.hem = -m * 10; g.hip = HIP + 3 - Math.abs(n) * 5; g.lx = -5; g.rx = 5; if (m > 0.2) { g.ry = -12 * m; g.ra = -14 * m; } else if (m < -0.2) { g.ly = 12 * m; g.la = -14 * m; } eyes = 'eHappy'; mouth = 'cat'; g.wing = 0.85 + 0.15 * n;
      } else if (a === 'dumua') { // che ô, cán ô tựa trên vai
        const m = sin(t * 1.6); view.umb = true; view.noCarry = true; rate = 10; g.hip = HIP + 1 + m; g.lx = -3; g.rx = 4; g.aL = -52; g.eL = -76; g.aR = 16 + m * 4; g.eR = 34; g.lean = m * 1.6; g.head = 3 + m * 2; g.lookY = -0.6; mouth = 'cat'; if (u % 7 > 5.2) eyes = 'eHappy';
      } else if (a === 'hung') { // ngửa tay hứng tuyết, hứng lá
        const m = sin(t * 2.2); view.noCarry = true; rate = 10; g.hip = HIP + 2 + m; g.lx = -6; g.rx = 6; g.aL = -34 + m * 5; g.eL = -58; g.aR = 34 + m * 5; g.eR = 58; g.head = m * 6; g.lookY = -1; g.lookX = m * 0.8; mouth = 'open'; if (u % 3.4 > 2.2) { eyes = 'eHappy'; mouth = 'cat'; } g.wing = 0.85 + 0.12 * m;
      } else if (a === 'neplanh') { // co ro, run cầm cập
        const m = sin(t * 36); view.noCarry = true; rate = 24; g.hip = HIP + 9; g.lx = 6; g.rx = -6; g.aL = 44; g.eL = 112; g.aR = -44; g.eR = -112; g.lean = m * 1.5; g.head = 5 - m * 1.4; eyes = u % 2.4 < 1.3 ? 'eSquint' : 'eOpen'; mouth = 'wave'; g.brow = -2; g.ant = -10; g.wing = 0.5; flush = 0.12; tint = '#ff8a9a';
      } else if (a === 'chayda') { // chạy tại chỗ lấy đà
        const h = u * 3.4, L = foot(h), R = foot(h + 0.5), w = cos(h * PI2); g.lx = L.x; g.ly = L.y * 1.3; g.la = L.a; g.rx = R.x; g.ry = R.y * 1.3; g.ra = R.a; g.hip = HIP + 3 + 3 * cos(h * PI2 * 2); g.lean = 11; g.aL = -w * 60; g.eL = 62; g.aR = w * 60; g.eR = 62; g.head = -5; g.brow = 4; mouth = 'open'; rate = 40;
      } else if (a === 'rutmai') { // thu mình vào mai, lát sau bật dậy
        const k = u < 3 ? Math.min(1, u / 0.35) : Math.max(0, 1 - (u - 3) / 0.18); kneel = k > 0.5; view.noCarry = true; g.hip = HIP + 4 + 34 * k; g.lean = 10 * k; g.head = 14 * k - (1 - k) * 5; g.aL = 40 * k - 130 * (1 - k); g.eL = 112 * k; g.aR = -40 * k + 130 * (1 - k); g.eR = -112 * k; eyes = k > 0.5 ? (u % 1.6 > 1.1 ? 'eOpen' : 'eShut') : 'eHappy'; mouth = k > 0.5 ? 'small' : 'open'; rate = 26; if (k > 0.5) { g.lean += sin(t * 5) * 2; }
      } else if (a === 'thoisao') { // thổi sáo ngang miệng
        const m = sin(t * 2.4); view.spin = 26 + m * 3; rate = 14; g.aL = 32; g.eL = 118 + m * 3; g.aR = -24; g.eR = -122 + sin(t * 9) * 5; g.lean = m * 4; g.head = m * 5; g.sway = -m * 4; g.hip = HIP + 3 + m; g.lx = -4; g.rx = 5; eyes = 'eShut'; mouth = 'o';
      } else if (a === 'xoay') { // xoay váy từng vòng
        const m = sin(t * 3.4); back = u % 1.7 > 1.05 && u % 1.7 < 1.6; view.noCarry = true; rate = 12; g.aL = -70 + m * 10; g.eL = -10; g.aR = 70 + m * 10; g.eR = 10; g.lean = m * 5; g.head = -m * 5; g.sway = -m * 8; g.hem = -m * 11; g.hip = HIP + 1 - Math.abs(m) * 4; g.lx = -4; g.rx = 4; if (m > 0.3) { g.ry = -10 * m; g.ra = -14 * m; } eyes = 'eHappy'; mouth = 'open';
      } else if (a === 'tanghoa') { // cúi mình đưa bông hoa
        const k = Math.min(1, u / 0.6), m = sin(t * 2.6); view.spin = -34 * k + m * 4; g.aL = -82 * k; g.eL = -6; g.aR = -26 * k; g.eR = -92 * k; g.lean = -7 * k; g.head = 6 * k + m * 2; g.hip = HIP + 9 * k; g.lx = 14; g.rx = -12; eyes = u % 3 > 1.6 ? 'eHappy' : 'eOpen'; mouth = 'cat'; flush = 0.14; tint = '#ff8a9a';
      } else if (a === 'vay') { const m = sin(t * 8); view.noCarry = true; g.aL = 18; g.eL = 20; g.aR = 128 + m * 8; g.eR = 14 + m * 24; g.head = m * 3; g.hip = HIP + 2; mouth = 'open'; eyes = u % 2 > 1.2 ? 'eHappy' : 'eOpen'; // giơ tay vẫy
      } else if (a === 'chaden') { // một tay cầm đèn, một tay chà
        const m = sin(t * 15); view.spin = 8 + m * 3; g.aL = 30; g.eL = 72; g.aR = -34 + m * 9; g.eR = -72 - m * 12; g.lean = 3; g.head = 7; g.lookY = 1; g.hip = HIP + 5; eyes = 'eOpen'; mouth = 'cat'; rate = 30;
      } else if (a === 'thanden') { // khoanh tay bập bềnh trên làn khói
        const m = sin(t * 2.2), hi = u % 4 > 2.6; view.khoi = true; rate = 10; g.hip = HIP - 4 + m * 5; g.lean = m * 3; g.head = -3 - m * 3; if (hi) { g.aL = -128; g.eL = 4 + m * 8; g.aR = 128; g.eR = 4 + m * 8; eyes = 'eHappy'; mouth = 'open'; } else { view.noCarry = true; g.aL = 34; g.eL = 82; g.aR = -34; g.eR = -82; mouth = 'smirk'; g.brow = 5; }
      } else if (a === 'muakiem') { // ba đường kiếm vòng cung rồi giơ thẳng lên trăng
        if (u < 3.9) { const w = u % 1.3, up = w < 0.5, k = up ? w / 0.5 : Math.min(1, (w - 0.5) / 0.2), e = k * k * (3 - 2 * k), v = up ? e : 1 - e; g.aL = -44 - 116 * v; g.eL = 4; view.spin = -96 + 84 * v; g.aR = 30 + 46 * (1 - v); g.eR = 34; g.lean = (up ? 1 : -1) * 4 * e - (1 - v) * 6; g.hip = HIP + 9 - 6 * v; g.lx = 15; g.rx = -15; g.sway = (1 - v) * 7; g.brow = 5; mouth = up ? 'smirk' : 'open'; rate = 42; }
        else { view.spin = -20; g.aL = -146; g.eL = -6; g.aR = 40; g.eR = 74; g.head = -5; g.lean = -3; g.hip = HIP; eyes = 'eStar'; mouth = 'open'; }
      } else if (a === 'phunlua') { // chỉ tay ra lệnh cho rồng con
        const k = Math.min(1, u / 0.3), m = sin(t * 26) * (u > 0.7 && u < 3 ? 1 : 0); g.aL = -30; g.eL = 84; g.aR = 92 * k; g.eR = 2; g.lean = -4 * k + m * 0.6; g.head = -3; g.lookX = -0.8; g.lx = 13; g.rx = -14; g.hip = HIP + 6; g.brow = 5; mouth = 'open';
      } else if (a === 'nantuyet') { // quỳ xuống vỗ tuyết
        const m = sin(t * 9); kneel = true; view.noCarry = true; g.hip = 265; g.lean = 6 + m; g.head = 6; g.aL = 58 + m * 16; g.eL = 24; g.aR = 74 - m * 16; g.eR = 20; g.lookY = 1; g.lookX = 0.7; mouth = 'cat';
      } else if (a === 'khoc') { // quỳ ôm mặt khóc
        const h = sin(t * 11) * (sin(t * 1.7) > -0.2 ? 1 : 0.2); kneel = true; view.noCarry = true; g.hip = 265 + h * 0.8; g.lean = 3; g.head = 9 + h * 1.6; g.aL = 40; g.eL = 118 + h * 3; g.aR = -40; g.eR = -118 - h * 3; eyes = 'eShut'; mouth = 'wave'; g.brow = -3; g.ant = -14; flush = 0.14; tint = '#ff8a9a';
      } else if (a === 'medusa') { const k = Math.min(1, u / 0.5); view.spin = 0; g.aL = 26 + k * 34; g.eL = 14; g.aR = 96 * k; g.eR = 26; g.lean = k * 4 + sin(t * 26) * (u < 1.6 ? 1.5 : 0); g.brow = 7; mouth = u > 0.6 ? 'cat' : 'smirk'; g.head = s * 2;
      } else if (a === 'holy') { back = u % 3 > 1 && u % 3 < 2; g.aL = 46 + s * 14; g.eL = 100; g.aR = -46 + s * 14; g.eR = -100; g.lean = s * 8; g.head = -s * 9; g.hip = HIP + 6 - Math.abs(q) * 7; eyes = 'eHappy'; mouth = 'cat'; g.wing = 0.8 + 0.2 * s; if (s > 0) { g.rx = -2; g.ry = -12 * s; }
      } else if (a === 'but') { const k = sin(t * 3); g.aL = -30; g.eL = 50; g.aR = 128 + k * 14; g.eR = 14 + k * 12; g.head = k * 4; eyes = 'eHappy'; mouth = 'open';
      } else { const k = Math.min(1, u / 0.4); view.spin = -6 + s * 5; g.aL = -78 * k; g.eL = 6; g.aR = 30; g.eR = 60; g.head = s * 5; g.hip = HIP + 6 + s; eyes = 'eHappy'; mouth = 'open'; } // mời quả thị, mời táo
    } else if (state === 'cuoichoi') { // ngồi trên chổi
      const s = sin(t * 3); sideOn = true; view.spin = 74 + s * 3; g.hip = HIP; g.lean = 12 + s * 2; g.aL = 34; g.eL = 14; g.aR = 40; g.eR = 14; g.lx = 24; g.ly = -22; g.la = 26; g.rx = 14; g.ry = -20; g.ra = 30; g.head = -8 + s * 2; g.wing = 0.8 + 0.15 * sin(t * 20); mouth = 'open'; eyes = 'eHappy';
    } else if (state === 'tungbanh') { // tung bánh quy lên rồi đớp
      const s = sin(t * 5); g.hip = HIP + 3 + Math.abs(s); g.lx = 8; g.rx = -9; g.aR = -40; g.eR = -70;
      if (u < 1) { const k = Math.min(1, u / 0.85); g.aL = 60 - k * 40; g.eL = 60 + k * 20; g.hip += k * 9; g.lookY = 0.6; mouth = 'cat'; }
      else if (u < 2.5) { g.aL = 150; g.eL = 10; g.lookY = -1; g.head = -5; g.lean = -3; g.hip = HIP + 1; mouth = 'open'; eyes = 'eOpen'; rate = 26; }
      else if (u < 3.9) { mouth = sin(t * 17) > 0 ? 'small' : 'cat'; eyes = 'eHappy'; g.aL = 40; g.eL = 106; g.aR = -40; g.eR = -106; g.head = s * 3; }
      else { mouth = 'open'; eyes = 'eStar'; g.aL = 150 + s * 12; g.eL = 16; g.aR = -40; g.eR = -76; g.head = s * 5; }
    } else if (state === 'nhac') { // nhảy theo nhạc: c.gr = { ph: nhịp, en: độ sôi động }, mỗi nhịp đổi bên một lần
      const q = c.gr || { ph: t * 2, en: 0.4 }, b = q.ph * Math.PI, s = sin(b), hop = Math.abs(cos(b)), e = 0.55 + 0.6 * q.en, st = c.style || 0; rate = 24;
      g.hip = HIP + 7 - hop * 6 * e; g.lean = s * 6 * e; g.head = -s * 11 * e; g.sway = -s * 5; g.hem = -s * 9 * e; g.ant = s * 16; g.wing = 0.88 + 0.14 * hop; g.lx = -7; g.rx = 7; eyes = q.en > 0.45 ? 'eHappy' : 'eOpen'; mouth = q.en > 0.6 ? 'open' : 'cat';
      if (st === 0) { g.aL = -22 + s * 26; g.eL = 34; g.aR = 22 + s * 26; g.eR = 34; } // đung đưa
      else if (st === 1) { g.head = cos(b) * 13; g.lean = s * 9 * e; g.hip = HIP + 9 - hop * 9; g.aL = -48; g.eL = 84; g.aR = 48; g.eR = -84 + 100; } // lắc đầu vòng vòng
      else if (st === 2) { g.aL = -128 - hop * 20; g.eL = -12; g.aR = 128 + hop * 20; g.eR = 12; if (s > 0) { g.rx = 15; g.ry = -9 * s; g.ra = -18 * s; } else { g.lx = -15; g.ly = 9 * s; g.la = -18 * s; } } // hai tay lên trời
      else if (st === 3) { const u1 = s > 0; g.aL = u1 ? -138 : -30; g.eL = u1 ? -6 : 46; g.aR = u1 ? 30 : 138; g.eR = u1 ? 46 : 6; } // chỉ tay chéo
      else { g.aL = 52 + hop * 14; g.eL = 58 + hop * 26; g.aR = -52 - hop * 14; g.eR = -58 - hop * 26; } // vỗ tay theo nhịp
    } else if (state === 'gather') { // đội giỏ chạy hứng sao
      if (c.move) { const ph = (c.dist || 0) / CYCLE, L = foot(ph), R = foot(ph + 0.5); rate = 40; g.lx = L.x; g.ly = L.y; g.la = L.a; g.rx = R.x; g.ry = R.y; g.ra = R.a; g.hip = HIP + 2.5 + 3 * cos(ph * PI2 * 2 - 0.7); g.lean = 5; g.sway = 4 * sin(ph * PI2); } else g.hip = HIP + 2 + sin(t * 6);
      g.aL = -136; g.eL = -12; g.aR = 136; g.eR = 12; g.head = -4; g.lookY = -1; mouth = 'cat'; g.wing = 0.85 + 0.15 * sin(t * 12);
    } else if (state === 'glide') { // lao đi trong không trung
      const s = sin(t * 20); g.lean = 15; g.head = -11; g.aL = 66 + s * 3; g.eL = 12; g.aR = 80 - s * 3; g.eR = 8; g.lx = -15; g.ly = -9 + s * 2; g.la = 42; g.rx = -8; g.ry = -15 - s * 2; g.ra = 34; g.wing = 0.72 + 0.36 * sin(t * 36); g.ant = -20; mouth = 'open'; rate = 18;
    } else if (state === 'talk') {
      const s = sin(t * 5); g.aL = 28 + s * 16; g.eL = 62 + s * 12; g.aR = 24 - s * 12; g.eR = 30; g.head = s * 3; g.hip = HIP + 1 + Math.abs(s) * 1.2; mouth = 'cat';
    } else if (state === 'hifive') {
      eyes = 'eHappy'; mouth = 'open'; g.aR = 104; g.eR = 20; g.aL = -36; g.eL = 40; g.lean = 5; g.hip = HIP - 1; rate = 26;
    } else if (state === 'hug') {
      const s = sin(t * 4); eyes = 'eHappy'; mouth = 'cat'; g.aL = 74; g.eL = 14; g.aR = 84; g.eR = 10; g.lean = 7 + s; g.head = 6 + s * 3; flush = 0.14; tint = '#ff8a9a';
    } else if (state === 'reach') { // há miệng chờ món ăn
      const s = sin(t * 9); mouth = c.open > 0.55 ? 'open' : c.open > 0.15 ? 'o' : 'cat'; g.aL = 44 + s * 6; g.eL = 66; g.aR = 74 - s * 6; g.eR = 40; g.head = -g.lookY * -5; g.hip = HIP + 2 + s * 1.5; if (c.open > 0.55) eyes = 'eHappy';
    } else if (state === 'dua') { // đưa tay cho bạn: c.hand là góc tay phải
      const s = sin(t * 5); rate = 26; g.aR = c.hand === undefined ? 82 : c.hand; g.eR = 5; g.aL = -18 + s * 3; g.eL = 24; g.lean = 3; g.head = s * 2; g.hip = HIP + 1 + Math.abs(s); mouth = 'cat'; if (c.vui) { eyes = 'eHappy'; mouth = 'open'; }
      if (c.move) { const ph = (c.dist || 0) / CYCLE, L = foot(ph), R = foot(ph + 0.5); rate = 40; g.lx = L.x; g.ly = L.y; g.la = L.a; g.rx = R.x; g.ry = R.y; g.ra = R.a; g.hip = HIP + 2.5 + 3 * cos(ph * PI2 * 2 - 0.7); g.lean = 6; g.sway = 4 * sin(ph * PI2); }
    } else if (state === 'chocma') { // bị chọc má
      const k = Math.exp(-u * 3) * sin(u * 26); rate = 24; eyes = u < 0.6 ? 'eSquint' : 'eOpen'; mouth = u < 0.6 ? 'o' : 'small'; flush = 0.3; tint = '#ff8a9a'; g.head = -9 + k * 5; g.lean = -3; g.aR = 34; g.eR = 104; g.aL = -14; g.eL = 24; g.brow = -3;
    } else if (state === 'phung') { // phụng phịu, khoanh tay
      const s = sin(t * 3); eyes = sin(t * 1.4) > 0.3 ? 'eOpen' : 'eShut'; mouth = 'frown'; flush = 0.26; tint = '#ff8a9a'; g.aL = 44; g.eL = 98; g.aR = -40; g.eR = -98; g.head = -8 + s * 2; g.hip = HIP + 2 + s; g.brow = 5; g.lookX = -1; g.ant = -12;
    } else if (state === 'culet') { // bị cù, cười ngặt nghẽo
      const s = sin(t * 17), q = sin(t * 6.3); rate = 30; eyes = 'eHappy'; mouth = 'open'; flush = 0.2; tint = '#ff8a9a'; g.lean = q * 9 + s * 2; g.head = -q * 8 + s * 3; g.hip = HIP + 8 + Math.abs(s) * 3; g.aL = 40 + s * 8; g.eL = 100; g.aR = -36 + s * 8; g.eR = -100; g.lx = -6; g.rx = 6 + q * 4; g.ant = s * 16; g.wing = 0.8 + 0.25 * s;
    } else if (state === 'offer') {
      g.aR = 84; g.eR = 6; g.aL = -16; g.eL = 24; g.lean = 4; eyes = 'eHappy'; mouth = 'cat';
    } else { // đứng
      const br = sin(t * 2.2); g.hip = HIP + 1 + br * 0.9; g.aL = -12 - br * 2; g.aR = 13 + br * 2; g.head = sin(t * 0.9) * 2.5; g.hem = sin(t * 1.4) * 1.5; g.lx = -2; g.rx = 2;
    }

    if (t > blinkAt + 0.13) blinkAt = t + 1.4 + Math.random() * 3.6;
    if (eyes === 'eOpen' && t > blinkAt) eyes = 'eShut';
    if (kneel) { legs = false; g.lx = g.rx = 0; } view.kneel = kneel;
    view.side = sideOn; view.back = back; view.legs = legs; view.prop = prop; view.flush = flush; view.tint = tint;
    if (talking === 2 || (talking === true && sin(t * 17) > 0)) mouth = mouth === 'open' ? 'o' : 'open';

    if (c.gr && state !== 'nhac' && ['idle', 'sit', 'kneel', 'ledge', 'read', 'watch'].includes(state)) { const b = c.gr.ph * Math.PI, e = 0.5 + 0.5 * c.gr.en; g.head += sin(b) * 6 * e; g.lean += sin(b) * 2 * e; if (!kneel) g.hip += Math.abs(cos(b)) * 1.6 * e; } // ngồi yên thì chỉ gật gù
    if (c.khoi) view.khoi = true; const k = 1 - Math.exp(-rate * dt);
    for (const n in g) cur[n] += (g[n] - cur[n]) * (n === 'lookX' || n === 'lookY' ? 1 - Math.exp(-8 * dt) : k);
    render(eyes, mouth);
  }

  const view = { back: false, legs: true, prop: false, flush: 0, tint: '#ff5a5a' }, shown = {};
  const show = (id, on) => { if (shown[id] !== on) { shown[id] = on; if (p[id]) p[id].style.display = on ? '' : 'none'; } };
  let sanOn = false, lung = {}, profOn = false, bhOn = false, headA = ['', ''];
  let blush = 0, yaw = 0, armBack = false, side = 0, tilt = 0, lean = -20;
  const MOUTH = {
    chew: 'M116 143 q9 9 18 0 q-9 -4 -18 0z', frown: 'M116 148 q9 -8 18 0', tongue: 'M114 143 q11 -7 22 0 q-3 2 -5 2 q2 12 -5 12 q-6 0 -5 -11 q-4 0 -7 -3z',
    smirk: 'M118 143 q8 6 15 -2', small: 'M121 145 q4 2 8 0', cat: 'M114 142 q5 6 10 0 q5 6 10 0', wave: 'M112 146 q4 -6 8 0 q4 6 8 0 q4 -6 8 0',
    o: 'M120 144 a5 6 0 1 0 10 0 a5 6 0 1 0 -10 0z', open: 'M114 139 h22 q0 15 -11 15 q-11 0 -11 -15z'
  };
  let front = false;
  function bone(id, x, y, a1, l1, a2, l2) {
    const st = 1 + 0.55 * Math.min(1, Math.max(0, (Math.abs(a1) - 55) / 60)); l1 *= st; l2 *= st; // tay dài ra khi giơ cao để không khuất sau đầu
    const kx = x + sin(a1 * rad) * l1, ky = y + cos(a1 * rad) * l1, ex = kx + sin((a1 + a2) * rad) * l2, ey = ky + cos((a1 + a2) * rad) * l2;
    const d = `M${f(x)} ${f(y)} L${f(kx)} ${f(ky)} L${f(ex)} ${f(ey)}`; A(id, 'd', d); A(id + 'O', 'd', d); A(id.replace('arm', 'cuff'), 'transform', `translate(${f(ex)} ${f(ey)}) rotate(${f(-(a1 + a2))})`); return [ex, ey];
  }
  function leg(id, bid, hx, hy, ax, ay, ang) {
    const L = 27.5; let dx = ax - hx, dy = ay - hy, d = Math.hypot(dx, dy) || 1; const m = Math.min(d, 2 * L - 0.3);
    dx /= d; dy /= d; ax = hx + dx * m; ay = hy + dy * m;
    const h = Math.sqrt(L * L - m * m / 4), kx = hx + dx * m / 2 + dy * h, ky = hy + dy * m / 2 - dx * h; // gối luôn gập ra trước
    const s = `M${f(hx)} ${f(hy)} Q${f(kx)} ${f(ky)} ${f(ax)} ${f(ay)}`; A(id, 'd', s); A(id + 'O', 'd', s);
    A(bid, 'transform', `translate(${f(ax)} ${f(ay)}) rotate(${f(ang)})`);
    // bề ngang của chân ở phần nằm trong váy, để váy bị chân đẩy ra
    let lo = 1e9, hi = -1e9; const hem = cur.hip + 13;
    for (let i = 0; i <= 8; i++) { const t = i / 8, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d2 = t * t, y = a * hy + b * ky + d2 * ay; if (y <= hem) { const x = a * hx + b * kx + d2 * ax; lo = Math.min(lo, x); hi = Math.max(hi, x); } }
    return [lo, hi];
  }
  /* ---- Vật lý cho tóc, váy, dây ----
     Mỗi điểm mềm có chỗ gắn (a) và vị trí nghỉ (r) trong khung thân hoặc đầu. Điểm bị kéo về vị trí nghỉ bằng lò xo,
     chịu quán tính khi nhân vật tăng/giảm tốc, sức cản gió khi di chuyển, và treo theo hướng trọng lực thật. */
  const P = {}, soft = X.soft.map((q) => ({ k: 200, c: 11, hang: 0.3, maxA: 45, min: 0.975, max: 1.015, air: 6, mass: 0.6, sway: 0, flare: 0, leg: 0, ...q }));
  for (const q of soft) P[q.id] = q;
  let sideSim = false;
  let root = null, env = { x: 0, y: 0, rot: 0 }, simDt = 0, acc = 0;
  const turn = (x, y, a) => [x * cos(a * rad) - y * sin(a * rad), x * sin(a * rad) + y * cos(a * rad)];
  const wrap = (a) => ((a + 180) % 360 + 360) % 360 - 180, clamp = (v, m) => Math.max(-m, Math.min(m, v));
  function toBody(fr, x, y, c) {
    if (fr === 'head') { const h = turn(x - 122, y - 162, c.head); x = h[0] + 122; y = h[1] + 162; }
    const u = turn(x - 120, y - HIP, c.lean); return [u[0] + 120, u[1] + c.hip];
  }
  function fromBody(fr, x, y, c) {
    const u = turn(x - 120, y - c.hip, -c.lean); x = u[0] + 120; y = u[1] + HIP;
    if (fr === 'head') { const h = turn(x - 122, y - 162, -c.head); x = h[0] + 122; y = h[1] + 162; }
    return [x, y];
  }
  function simulate(c, legLo, legHi) {
    const first = !root; if (first) root = { x: env.x, y: env.y, rot: env.rot, vx: 0, vy: 0, w: 0 };
    const dt = simDt;
    let ax = 0, ay = 0;
    if (dt > 0) {
      const lp = 1 - Math.exp(-28 * dt), ox = root.vx, oy = root.vy;
      root.vx += (clamp((env.x - root.x) / dt, 3500) - root.vx) * lp; root.vy += (clamp((env.y - root.y) / dt, 3500) - root.vy) * lp;
      root.w += (clamp(wrap(env.rot - root.rot) / dt, 900) - root.w) * lp;
      ax = clamp((root.vx - ox) / dt, 9000); ay = clamp((root.vy - oy) / dt, 9000);
      root.x = env.x; root.y = env.y; root.rot = env.rot;
    }
    // gia tốc và gió đổi sang hệ của thân
    const A2 = turn(ax, ay, -env.rot), W = turn(clamp(root.vx, 900), clamp(root.vy, 900), -env.rot);
    acc = Math.min(acc + dt, 0.05); const h = 1 / 240, steps = first ? 0 : Math.floor(acc / h); acc -= steps * h;
    for (const q of soft) {
      if (q.v === 'side' && !sideSim) { q.x = undefined; continue; }
      const a = toBody(q.f, q.a[0], q.a[1], c), v = [q.r[0] - q.a[0], q.r[1] - q.a[1]], len = Math.hypot(v[0], v[1]);
      const fr = c.lean + (q.f === 'head' ? c.head : 0), tilt = clamp(wrap(-env.rot - fr) * q.hang, q.maxA), tv = turn(v[0], v[1], fr + tilt);
      let tx = a[0] + tv[0], ty = a[1] + tv[1];
      tx += c.sway * q.sway;
      if (q.leg && Math.abs(env.rot) < 60) {
        const push = q.leg < 0 ? Math.min(0, legLo - 11 - tx) : Math.max(0, legHi + 11 - tx), m = clamp(push, 34) * Math.abs(q.leg); tx += m; ty -= Math.abs(m) * 0.22;
      }
      if (first || q.x === undefined || q.bx === undefined) { q.bx = tx; q.by = ty; q.vx = q.vy = 0; q.pa = a; }
      const pa = q.pa, tl = Math.hypot(tx - a[0], ty - a[1]) || len; // vải không giãn: giữ chiều dài
      for (let i = 1; i <= steps; i++) {
        const e = i / steps, px = pa[0] + (a[0] - pa[0]) * e, py = pa[1] + (a[1] - pa[1]) * e;
        const ex = tx - (a[0] - px) - q.bx, ey = ty - (a[1] - py) - q.by;
        q.vx += (q.k * ex - q.c * q.vx - A2[0] * q.mass - q.air * W[0] + q.flare * q.k * ey) * h;
        q.vy += (q.k * ey - q.c * q.vy - A2[1] * q.mass - q.air * W[1]) * h;
        q.bx += q.vx * h; q.by += q.vy * h;
        const dx = q.bx - px, dy = q.by - py, d = Math.hypot(dx, dy) || 1, lim = d < tl * q.min ? tl * q.min : d > tl * q.max ? tl * q.max : 0;
        if (lim) { const nx = dx / d, ny = dy / d, vn = q.vx * nx + q.vy * ny; q.bx = px + nx * lim; q.by = py + ny * lim; q.vx -= vn * nx; q.vy -= vn * ny; }
        const da = wrap(Math.atan2(dy, dx) / rad - Math.atan2(ty - a[1], tx - a[0]) / rad); // không cho gập quá mức
        if (Math.abs(da) > q.maxA + 20) { const g = turn(tx - a[0], ty - a[1], clamp(da, q.maxA + 20)); q.bx = px + g[0]; q.by = py + g[1]; q.vx *= 0.5; q.vy *= 0.5; }
        if (Math.abs(env.rot) < 30 && q.by > GROUND - 2) { q.by = GROUND - 2; q.vy = Math.min(0, q.vy); }
      }
      if (steps) q.pa = a;
      const o = fromBody(q.f, q.bx, q.by, c); q.x = o[0]; q.y = o[1]; q.dx = o[0] - q.r[0]; q.dy = o[1] - q.r[1];
    }
  }

  const mix = (a, b, k) => a + (b - a) * k;
  function render(eyes, mouth) {
    // Góc ngang: 0 = nhìn chếch ra ngoài, 1 = nhìn hẳn sang bên. Nửa đầu mặt trượt về phía trước, nửa sau đổi sang hình nhìn nghiêng.
    const sg = view.side ? 1 : 0; if (side !== sg) side = sg > side ? Math.min(1, side + simDt / 0.24) : Math.max(0, side - simDt / 0.24);
    const sk = side * side * (3 - 2 * side), prof = sk >= 0.5, slim = mix(1, 0.8, sk);
    const c = cur, up = `translate(0 ${f(c.hip - HIP)}) rotate(${f(c.lean)} 120 ${HIP})`;
    A('up', 'transform', up); A('upBack', 'transform', up);
    const hr = `rotate(${f(c.head)} 122 162)`; A('head', 'transform', hr); A('hairBack', 'transform', hr);
    if (X.antL) { A('antL', 'transform', `rotate(${f(-c.ant)} ${X.antL})`); A('antR', 'transform', `rotate(${f(c.ant * 0.9)} ${X.antR})`); }
    if (p.wingL) A('wingL', 'transform', `translate(${f(mix(108, 106, sk))} 188) rotate(${f(c.hem * 0.5 + sk * 6)}) scale(${f(c.wing)} 1)`);
    if (p.wingR) A('wingR', 'transform', `translate(${f(mix(134, 112, sk))} ${f(mix(188, 184, sk))}) rotate(${f(c.hem * 0.5 + sk * 20)}) scale(${f(mix(-0.82, 0.86, sk) * c.wing)} 0.95)`);
    let h = bone('armL', mix(101, 117, sk), 177, c.aL, 19, c.eL, 19); A('handL', 'cx', f(h[0])); A('handL', 'cy', f(h[1])); if (carry) { const on = !view.hold && !view.prop && !view.noCarry; show('carry', on); if (on) { lean += ((prof ? 16 : -20) + c.aL * 0.16 - lean) * 0.2; A('carry', 'transform', `translate(${f(h[0])} ${f(h[1])}) rotate(${f(view.spin === undefined ? lean : view.spin)})${prof ? '' : ' scale(-1 1)'}`); } } if (view.hold) { tilt += ((view.holdTilt || 0) - tilt) * 0.18; A('hold', 'transform', view.gunRot !== undefined ? `translate(${f(h[0])} ${f(h[1] - view.gunUp)}) scale(-1 1) rotate(${f(view.gunRot)}) translate(-12 0)` : `translate(${f(h[0] + 4)} ${f(h[1] - 3)}) rotate(${f(view.hold === 'gun' ? 90 - c.aL - c.eL : view.hold === 'fan' ? 180 - c.aL - c.eL : tilt)})`); }
    h = bone('armR', mix(144, 127, sk), 177, c.aR, 19, c.eR, 19); A('handR', 'cx', f(h[0])); A('handR', 'cy', f(h[1])); show('hFanR', view.hold === 'fan'); if (view.hold === 'fan') A('hFanR', 'transform', `translate(${f(h[0])} ${f(h[1])}) rotate(${f(180 - c.aR - c.eR)})`);
    // Xoay người: y chạy từ 0 (nhìn thẳng) tới 1 (quay lưng). Tóc sau quét vòng qua đầu theo đường kinh tuyến, mặt trượt về phía khuất.
    const goal = view.back ? 1 : 0; if (yaw !== goal) yaw = goal > yaw ? Math.min(goal, yaw + simDt / 0.5) : Math.max(goal, yaw - simDt / 0.5);
    const y = yaw * yaw * (3 - 2 * yaw), behind = y > 0.5;
    const wantFront = !behind && !prof && (c.aR > 70 || view.prop || view.kneel); if (wantFront !== front) { front = wantFront; (front ? p.up : p.upBack).append(p.armRg); }
    if (behind !== armBack) { armBack = behind; if (behind) p.upBack.append(p.armLg); else if (front) p.up.insertBefore(p.armLg, p.armRg); else p.up.append(p.armLg); } // quay lưng thì hai tay ở phía trước, bị thân che
    if (y > 0 && y < 1) {
      const e = 122 - Math.cos(y * Math.PI) * 78, b = 122 + (e - 122) * 0.86, m = `M122 14 C${f(e)} 26 ${f(e)} 80 ${f(e)} 108 C${f(e)} 140 ${f(b)} 160 ${f(b)} 186`;
      A('clipH', 'd', `${m} H-60 V14Z`); A('seam', 'd', `M122 38 C${f(122 + (e - 122) * 0.94)} 44 ${f(e)} 84 ${f(e)} 108 C${f(e)} 134 ${f(b)} 148 ${f(b)} 158`);
      A('clipB', 'd', `M-80 120 H${f(60 + y * 190)} V300 H-80Z`); A('face', 'transform', `translate(${f(y * 96)} 0) translate(124 0) scale(${f(1 - y * 0.5)} 1) translate(-124 0)`);
    } else { A('clipH', 'd', 'M-80 -40 H330 V320 H-80Z'); A('clipB', 'd', 'M-80 -40 H330 V320 H-80Z'); A('face', 'transform', sk ? `translate(${f(sk * 40)} 0) translate(124 0) scale(${f(1 - sk * 0.3)} 1) translate(-124 0)` : ''); }
    show('seam', y > 0.04 && y < 0.78);
    const hipShift = c.hip + 3, lx = sin(c.lean * rad) * 0;
    const e1 = leg('legR', 'bootR', mix(134, 126, sk) + lx, hipShift, mix(134, 126, sk) + c.rx, GROUND - ANK + c.ry, c.ra);
    const e2 = leg('legL', 'bootL', mix(110, 118, sk) + lx, hipShift, mix(110, 118, sk) + c.lx, GROUND - ANK + c.ly, c.la);
    A('bodyG', 'transform', sk ? `translate(122 0) scale(${f(slim)} 1) translate(-122 0)` : '');
    if (view.kneel && c.hip > 252) { e1[0] = prof ? 100 : 92; e1[1] = prof ? 150 : 152; }
    sideSim = sk > 0.02; simulate(c, 122 + (Math.min(e1[0], e2[0]) - 122) / slim, 122 + (Math.max(e1[1], e2[1]) - 122) / slim); X.draw(A, f, hang(P, c.hip), c, sk); if (outfit && outfit.gown) drawGown(P, c.hip, sk); if (prof) X.drawSide(A, f, P, c);
    for (const e of ['eOpen', 'eShut', 'eHappy', 'eDizzy', 'eSquint', 'eStar']) { show(e, y < 0.98 && e === eyes); show('s' + e.slice(1), prof && e === eyes); }
    if (prof !== profOn) { profOn = prof; ponUp(); p.wLung.innerHTML = (prof ? lung.s : lung.f) || ''; } show('wLung', y < 0.5);
    if (behind !== bhOn) { bhOn = behind; p.wHead.innerHTML = headA[behind ? 1 : 0]; }
    if (pon) { show('wPon', y < 0.5); const k = P.k2 ? clamp(P.k2.x - P.k2.r[0], 16) : 0; A('wPon', 'transform', `translate(0 160) skewX(${f(-k * 0.5)}) translate(0 -160)`); }
    show('umb', view.umb && !prof); if (view.umb) { const q = [parseFloat(p.handL.getAttribute('cx')), parseFloat(p.handL.getAttribute('cy'))]; A('umb', 'transform', `translate(${f(q[0])} ${f(q[1])}) rotate(${f(14 + sin(simT += dtU) * 1.5)})`); }
    show('hdB', y > 0.02); show('bk', y > 0.02); show('fr', y < 0.5 && !prof); show('sd', prof); show('hdF', !prof); show('hdS', prof); show('hairBack', !prof); if (sk) A('hdS', 'transform', `translate(${f((sk - 1) * 18)} 0)`); show('brow', y < 0.3); show('mouth', y < 0.98); show('btn', y < 0.5); show('khoi', !!view.khoi); show('legs', !view.khoi && (view.legs || c.hip < 258)); show('knees', view.kneel && c.hip > 252 && !behind && !prof); show('kneesS', view.kneel && c.hip > 252 && prof); show('hCup', view.hold === 'cup'); show('hPot', view.hold === 'pot'); show('hGun', view.hold === 'gun'); show('hFlag', view.hold === 'flag'); show('hFan', view.hold === 'fan'); show('belt', view.belt && prof); show('beltGun', view.hold !== 'gun'); if (view.kneel) A('knees', 'transform', `translate(0 ${f((c.hip - 267) * 0.3)})`); show('prop', view.prop && !behind && !prof); show('propS', view.prop && prof);
    if (view.prop && prof) A('propS', 'transform', `rotate(${f(c.prop)} 150 200)`); if (view.prop) A('prop', 'transform', `translate(124 197) rotate(${f(c.prop)}) scale(1.32) translate(-124 -206)`);
    blush += (view.flush - blush) * 0.15; A('flush', 'opacity', f(blush)); A('flushS', 'opacity', f(blush)); if (view.flush) { A('flush', 'fill', view.tint); A('flushS', 'fill', view.tint); }
    A('iris', 'transform', `translate(${f(c.lookX * 3)} ${f(c.lookY * 2.5)})`); A('brow', 'transform', `translate(0 ${f(c.brow)})`); A('irisS', 'transform', `translate(${f(c.lookX * 1.6)} ${f(c.lookY * 3)})`); A('browS', 'transform', `translate(0 ${f(c.brow)})`); A('mouthS', 'd', MOUTH[mouth]); A('mouthS', 'fill', /^(open|o|tongue|chew)$/.test(mouth) ? '#d8636d' : 'none');
    A('mouth', 'd', MOUTH[mouth]); A('mouth', 'fill', /^(open|o|tongue|chew)$/.test(mouth) ? '#d8636d' : 'none');
  }
  render('eOpen', 'smirk'); root = null; for (const q of soft) q.x = undefined;
  let H = 200; const ponUp = () => { p.wPon.innerHTML = pon ? (profOn ? pon.s + p.wNeckS.innerHTML : pon.f + p.wNeck.innerHTML) : ''; };
  return {
    el: svg, wear(w = {}) { // w: { dau, mat, co } = mã phụ kiện
      const I = ITEMS.WEAR, get = (k) => I[w[k]] || {}, h = get('dau'), m = get('mat'), n = get('co'), c = get('tay'), g = get('chan'), side = (o, t) => (o.f ? `<g transform="${t}">${o.f}</g>` : '');
      const top = !h.f || m.top ? m.t || '' : '', topS = !h.f || m.top ? m.ts || '' : ''; headA = [(h.f || '') + top, (h.b || h.f || '') + (m.noback ? '' : m.back || top)]; p.wHead.innerHTML = headA[bhOn ? 1 : 0]; p.wHeadS.innerHTML = topS + (h.s ? h.s : h.sx ? side(h, h.sx) : side(h, 'translate(114 0) scale(.88 1) translate(-120 0)'));
      sanOn = !!g.san; p.san.innerHTML = g.san || ''; lung = get('lung'); p.wLungB.innerHTML = lung.b || ''; p.wLung.innerHTML = (profOn ? lung.s : lung.f) || ''; const ao = get('ao'); if (!ao.outfit) p.wAoB.innerHTML = ''; dressUp(ao.outfit || null); p.bootL.innerHTML = p.bootR.innerHTML = (ao.outfit && ao.outfit.gown ? ao.outfit.hem2 : '') + ((g.san ? '' : g.f) || (ao.outfit && ao.outfit.shoe) || dyed(X.boot)); carry = c.f || ''; p.carry.innerHTML = carry; p.wFace.innerHTML = m.f || ''; p.wFaceS.innerHTML = m.s || ''; p.wNeck.innerHTML = (n.f || '') + (m.n || ''); p.wNeckB.innerHTML = n.b || n.f || ''; p.wNeckS.innerHTML = (m.ns || '') + (n.s ? n.s : side(n, 'translate(125 0) scale(.72 1) translate(-122 0)')); pon = ao.pon || null; if (pon) p.wAoB.innerHTML = pon.b; ponUp();
    }, umb([a, b, k]) { p.umb.innerHTML = `<path d="M0 14 V-196" stroke-width="8"/><path d="M0 14 V-196" stroke="#c98f4a" stroke-width="3"/><path d="M-104 -146 Q-88 -214 0 -222 Q88 -214 104 -146 Q86 -160 69 -146 Q52 -160 35 -146 Q17 -160 0 -146 Q-17 -160 -35 -146 Q-52 -160 -69 -146 Q-86 -160 -104 -146Z" fill="${a}"/><path d="M-35 -147 Q-34 -196 0 -221 Q34 -196 35 -147 Q17 -160 0 -146 Q-17 -160 -35 -147Z" fill="${k}"/><path d="M-92 -166 Q-74 -198 -38 -210" fill="none" stroke="${b}" stroke-width="4"/><path d="M0 -222 v-9" stroke-width="6"/><g fill="${b}" stroke-width="2"><circle cx="-62" cy="-176" r="6"/><circle cx="62" cy="-176" r="6"/><circle cx="0" cy="-182" r="7"/></g>`; }, gun(svg) { p.hGun.innerHTML = p.beltGun.innerHTML = svg; }, pose, soft: P, flip(e) { side = Math.min(side, 0.3); if (root) { root.x = e.x; root.vx *= -1; env = e; for (const q of soft) q.vx += clamp(root.vx, 300) * -0.6; } }, cycle: () => CYCLE * H / 300, size: () => ({ w: H * 0.62, h: H * X.top }), lieHalf: () => H * 0.24,
    xau: (r, l) => { for (const k of ['xRoi', 'xRoiS']) p[k].style.display = r ? '' : 'none'; for (const k of ['xLem', 'xLemS']) p[k].style.display = l ? '' : 'none'; }, hands: () => [p.handL, p.handR].map((e) => { const r = e.getBoundingClientRect(); return r.width ? { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 } : null; }), // vị trí thật của hai bàn tay trên màn hình
    setHeight(h) { H = h; svg.style.height = h + 'px'; svg.style.width = h * 260 / 300 + 'px'; svg.style.marginBottom = -h * 0.03 + 'px'; }
  };
};
