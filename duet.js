// Diễn chung theo bộ: hai NPC mặc đúng hai bộ của một vở thì diễn với nhau.
// Danh sách vở nằm trong items.js (PLAYS), lời thoại trong loi-thoai.json (các dòng bắt đầu bằng "vo").
const VAI = (v) => [v.a, v.b, v.c].filter(Boolean); // các vai của một vở
function ghepVai(v, l) { // tìm trong nhóm l ai đang mặc sẵn bộ của từng vai
  const r = []; for (const k of VAI(v)) { const p = l.find((q) => !r.includes(q) && q.suit && q.suit.id === k); if (!p) return null; r.push(p); } return [v, ...r];
}
const playOf = (...l) => { for (const v of ITEMS.PLAYS) if (VAI(v).length === l.length) { const r = ghepVai(v, l); if (r) return r; } return null; };
const findPlay = (who) => { for (const v of ITEMS.PLAYS) { const r = ghepVai(v, who ? [who, ...pets.filter((p) => p !== who)] : pets); if (r && (!who || r.includes(who))) return r; } return null; };
function startPlay(r) { // xuống đất hết rồi mới diễn, vì cần chỗ rộng
  const [v, ...q] = r, ok = () => q.every((p) => pets.includes(p) && !BUSY.includes(p.state) && !p.trip) && !playing() && !focus.on && !fest.on; if (!ok()) return false;
  for (const p of q) p.stay = null; if (!q.some((p) => p.perch)) return duo.play('vo_' + v.id, q);
  for (const p of q) if (p.perch) p.drop(); let n = 0; const go = () => { if (q.some((p) => p.perch) || !ok()) { if (++n < 8) setTimeout(go, 500); else coiDo(q); return; } if (ghepVai(v, q)) duo.play('vo_' + v.id, q); else coiDo(q); }; setTimeout(go, 1600); return true;
}
/* ---- Mượn trang phục diễn: mặc tạm, diễn xong mặc lại đồ cũ ---- */
const khoi = (p) => { emit('puff', 9, p.x, p.y - p.H * 0.5, p.H * 0.35); emit('star', 6, p.x, p.y - p.H * 0.6, p.H * 0.35); };
function coiDo(l) { for (const p of l) if (p.muon) { p.muon = null; p.dress(); khoi(p); } }
function dienVo(id, mac) { // mac: [{ npc, w }] theo thứ tự vai
  const v = ITEMS.PLAYS.find((k) => k.id === id), q = mac.map((m) => pets.find((p) => p.id === m.npc)); if (!v || q.some((p) => !p || !p.greeted) || new Set(q).size !== VAI(v).length) return false;
  stopGames(); if (ban.now) ban.end(true); if (duo.now) duo.now.cancel(); for (const p of q) if (p.trip || BUSY.includes(p.state)) return false;
  q.forEach((p, i) => { p.interrupt(); p.stay = null; p.chaseEnd = 0; p.set('happy', 1.2); const w = mac[i].w, da = VAI(v)[i] === (p.suit && p.suit.id); if (!da) { p.muon = w; p.dress(); khoi(p); } }); gunSound('go');
  setTimeout(() => { if (!startPlay([v, ...q])) coiDo(q); }, 900); return true;
}
const pose = (p, act, native = '') => { p.boAct = act; p.boPose = native; p.boDone = 99; p.set('bo'); };
const wait = (sec, fn) => { const t0 = T; return () => { const u = T - t0; if (fn) fn(Math.min(1, u / sec)); return u >= sec; }; };
const slide = (p, dx, sec) => { const [lo, hi] = p.range(), x0 = p.x, x1 = clampTo(x0 + dx, lo, hi); return wait(sec, (k) => { p.x = x0 + (x1 - x0) * (1 - (1 - k) ** 2); }); };
const both = (...fs) => () => fs.map((f) => f()).every(Boolean);
function* near(a, b, gap, room = gap) { // như meet, nhưng chừa chỗ cho cả vở
  const [lo, hi] = a.range(), r = Math.min(room, hi - lo), mid = clampTo((a.x + b.x) / 2, lo + r / 2, hi - r / 2), s = a.x < b.x ? -1 : 1, far = Math.abs((a.x + b.x) / 2 - mid) > 300 || Math.abs(a.x - b.x) > 700;
  a.walkTo(mid + s * gap / 2, far); b.walkTo(mid - s * gap / 2, far); yield still(a, b); face(a, b); a.set('idle'); b.set('idle'); yield 0.35;
}
function tumble(x0, x1, y, s) { // bụi cỏ lăn ngang qua giữa hai tay súng
  const k = Math.sign(x1 - x0), D = x1 - x0, hop = (i) => (i % 2 ? -46 * s : 0);
  flyEl(`<svg width="${56 * s}" height="${56 * s}" viewBox="-28 -28 56 56" style="display:block" fill="none" stroke-linecap="round"><path d="M-22 4 Q-26 -14 -10 -21 Q6 -28 18 -15 Q27 -2 20 13 Q10 26 -6 22 Q-20 18 -22 4Z" fill="#a87b42" stroke="#33304a" stroke-width="4"/><path d="M-17 6 Q-18 -12 -4 -16 Q12 -18 15 -3 Q15 12 0 14 Q-11 13 -10 1 Q-8 -8 2 -7 Q9 -4 5 4" stroke="#e0b878" stroke-width="2.600"/><path d="M-20 -6 Q-4 4 -8 20 M-6 -22 Q2 -8 20 -8 M20 8 Q6 6 -2 22 M-14 12 Q0 0 14 -16" stroke="#6f4d24" stroke-width="2.400"/><path d="M-22 -10 l-5 -4 M12 -21 l3 -6 M22 8 l5 3 M-10 22 l-3 5" stroke="#33304a" stroke-width="3"/></svg>`, `left:0;top:${y - 54 * s}px`,
    Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${x0 + D * i / 8}px, ${hop(i)}px) rotate(${k * i * 100}deg)`, easing: i % 2 ? 'ease-in' : 'ease-out' })), 2600);
}
const count = (n, x, y, size) => flyEl(String(n), `left:${x}px;top:${y}px;font:800 ${size}px/1 "Segoe UI",system-ui,sans-serif;color:#ffd34d;-webkit-text-stroke:${size * 0.09}px #33304a;paint-order:stroke fill`, [{ transform: 'translate(-50%,-50%) scale(1.8)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,-80%) scale(.9)', opacity: 0 }], 850);
SCENES.vo_dausung = function* (a, b) { // quay lưng, ba bước, bụi cỏ lăn qua, rút súng
  const H = a.H, [lo, hi] = a.range(), step = Math.min(H * 0.62, (hi - lo - H * 0.5) / 6);
  try {
    yield* near(a, b, H * 0.5, H * 0.5 + step * 6); for (const p of [a, b]) p.art.gun(`<g transform="scale(1.15)">${gunOf(p)}</g>`);
    a.set('talk'); a.say('vosungmo'); yield 2.3; const s = a.x < b.x ? -1 : 1; a.dir = s; b.dir = -s; a.set('idle'); b.set('idle'); yield 0.7;
    for (let i = 1; i <= 3; i++) { a.walkTo(a.x + s * step); b.walkTo(b.x - s * step); count(i, (a.x + b.x) / 2, a.y - H * 0.95, H * 0.42); gunSound('hit'); yield still(a, b); a.set('idle'); b.set('idle'); yield 0.3; }
    face(a, b); pose(a, '', 'duel'); pose(b, '', 'duel'); yield 0.6; { const p = Math.random() < 0.5 ? a : b, o = p === a ? b : a; tumble(p.x + p.dir * H * 0.5, o.x + o.dir * H * 0.5, a.y, H / 260); } yield 2.4 + Math.random() * 1.3;
    const win = Math.random() < 0.5 ? a : b, lose = win === a ? b : a;
    pose(win, '', 'aimgun'); win.kick = 1; corkShot(win, lose.x - lose.dir * -H * 0.12); emit('puff', 2, win.x + win.dir * H * 0.38, win.y - H * 0.44, 5); yield 0.1; pose(lose, '', 'aimgun'); yield 0.16;
    pose(lose, '', 'ouch'); emit('star', 8, lose.x, lose.y - H * 0.6, H * 0.25); gunSound('hit'); yield 0.8; pose(lose, '', 'giveup'); lose.say('vosungthua'); yield 1.3;
    pose(win, 'taysung'); win.since = T - 5.8; yield 1.9; lose.hideBubble(120); win.say('vosungthang'); yield 1.6; win.set('idle'); lose.set('idle');
    win.walkTo(lose.x + lose.dir * H * 0.8, true); yield still(win); face(win, lose); win.set('hifive'); lose.set('hifive'); yield 0.3; emit('star', 7, (win.x + lose.x) / 2, win.y - H * 0.55, 18); yield 0.9; win.set('happy'); lose.set('happy'); yield 1.4; reward('dausung');
  } finally { a.kick = b.kick = 0; }
};
SCENES.vo_daichien = function* (a, b) { // Tề Thiên đánh nhau với hồ ly, cuối cùng hoà
  const H = a.H; yield* near(a, b, H * 0.95, H * 3.4); a.set('talk'); a.say('vochienmo'); yield 2.4; b.set('talk'); a.set('idle'); a.hideBubble(120); b.say('vochiendap'); yield 2.4; a.hideBubble(100); b.hideBubble(500);
  const s = a.dir;
  for (let i = 0; i < 3; i++) { // mỗi hiệp: gậy bổ tới, hồ ly né; hồ ly phun lửa, Tề Thiên xoay gậy đỡ
    for (let j = 0; j < 2; j++) { pose(a, 'danh'); yield 0.16; pose(b, 'ne'); emit('star', 3, (a.x + b.x) / 2, a.y - H * 0.42, 12); gunSound('hit'); yield both(slide(a, s * H * 0.24, 0.42), slide(b, s * H * 0.24, 0.34)); }
    yield 0.15; pose(b, 'cao'); pose(a, 'do'); const x0 = b.x - s * H * 0.2; let next = 0;
    yield both(slide(a, -s * H * 0.5, 0.95), slide(b, -s * H * 0.5, 0.95), wait(0.95, (k) => { while (next < k * 14) { const q = next++ / 14; emit('foxfire', 1, x0 - s * H * 0.95 * (q % 0.5) * 2, b.y - H * (0.38 + 0.08 * Math.sin(q * 20)), 4); if (next % 3 === 0) emit('star', 1, a.x + s * H * 0.3, a.y - H * 0.4, 14); } }));
    if (i === 1) { a.say('vochiengiua'); }
  }
  pose(a, 'danh'); pose(b, 'cao'); yield both(slide(a, s * H * 0.12, 0.25), slide(b, -s * H * 0.12, 0.25)); emit('star', 14, (a.x + b.x) / 2, a.y - H * 0.5, H * 0.3); emit('dust', 8, (a.x + b.x) / 2, a.y - 5, H * 0.4); gunSound('boom');
  pose(a, 'ne'); pose(b, 'ne'); yield both(slide(a, -s * H * 0.45, 0.4), slide(b, s * H * 0.45, 0.4)); a.set('tired'); b.set('tired'); yield 2; b.set('talk'); a.hideBubble(120); b.say('vochienhoa'); yield 2.2;
  yield* near(a, b, H * 0.8); a.set('hifive'); b.set('hifive'); yield 0.3; emit('star', 7, (a.x + b.x) / 2, a.y - H * 0.55, 18); yield 0.9; a.set('happy'); b.set('happy'); yield 1.4; reward('daichien');
};
SCENES.vo_cungtrang = function* (a, b) { // Thạch Sanh gảy đàn, Hằng Nga múa rồi bay quanh
  const H = a.H; yield* near(a, b, H * 1.15, H * 3.4); a.set('talk'); a.say('vodanmo'); yield 2.2; b.set('happy'); a.hideBubble(120); b.say('vodandap'); yield 1.9; const [lo, hi] = a.range();
  a.boPose = ''; a.boAct = 'thachsanh'; a.boDone = 0; a.set('bo'); pose(b, 'mualua'); b.hideBubble(600); yield wait(7, () => { if (b.every('vo', 1 / 60, 0.22)) emit(Math.random() < 0.6 ? 'petal' : 'moon', 1, b.x, b.y - H * 0.7, H * 0.5); });
  const w = Math.min(H * 1.15, a.x - lo, hi - a.x); b.fly({ lift: 1.12, wob: 0.1, sp: 0.9, fx: 'petal', dur: 7.6 }); b.air.x = a.x; b.air.wide = Math.max(H * 0.4, w); yield () => b.state !== 'phantrang'; b.set('idle');
  yield* near(a, b, H * 0.85); a.set('talk'); b.hideBubble(120); a.say('vodanket'); yield 2; b.set('hug'); a.set('hug'); emit('heart', 6, (a.x + b.x) / 2, a.y - H * 0.95, H * 0.3); yield 2.2; reward('cungtrang');
};
SCENES.vo_butten = function* (a, b) { // Cô Tấm khóc, Ông Bụt hiện ra trong khói, hoá phép ra món ngon
  const H = a.H, taste = TASTE[b.id] || TASTE.linhnhi, id = pick(taste.love); let el = null;
  try {
    const [lo, hi] = b.range(), s = b.x - lo > hi - b.x ? -1 : 1, tears = (sec) => wait(sec, () => { if (b.every('vo', 1 / 60, 0.2)) emit('sweat', 1, b.x + b.dir * H * 0.045 + pick([-1, 1]) * H * 0.085 - 4, b.y - H * 0.42, 1); });
    b.dir = s; pose(b, 'khoc'); yield tears(0.8); b.say('vobutkhoc'); yield tears(2.2);
    emit('puff', 9, a.x, a.y - H * 0.35, H * 0.3); a.root.style.opacity = 0; a.hideBubble(0); yield tears(0.7); a.x = clampTo(b.x + s * H * 0.95, lo, hi); a.dir = -s; emit('puff', 12, a.x, a.y - H * 0.35, H * 0.35); emit('star', 8, a.x, a.y - H * 0.6, H * 0.4); a.root.style.opacity = ''; gunSound('go');
    a.set('talk'); b.hideBubble(120); a.say('vobuthoi'); yield tears(2.3); b.set('talk'); b.dir = s; a.hideBubble(120); b.say('vobutdap'); a.set('idle'); yield 2.4;
    a.boPose = ''; a.boAct = 'but'; a.boDone = 0; a.set('bo'); b.hideBubble(120); a.say('vobutphep', { mon: FOODS[id][0] }); b.set('idle'); yield 1.8; el = foodEl(id, H * 0.27); const x0 = (a.x + b.x) / 2, y0 = b.y - H * 1.02; emit('star', 10, x0, y0, 22);
    const put = (x, y, k) => { el.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%) scale(${k})`; }; yield wait(1, (k) => put(x0, y0 + Math.sin(k * 6) * 5, Math.min(1, k * 4))); b.set('reach'); const m = b.mouth(); yield wait(0.55, (k) => { b.open = 1; put(x0 + (m.x - x0) * k, y0 + (m.y - y0) * k * k, 1 - k * 0.5); }); el.remove();
    b.set('chew'); yield 1; react(b, id, false); a.set('happy'); yield 2; b.set('talk'); a.hideBubble(120); b.say('vobutcamon'); yield 1.9; yield* near(a, b, H * 0.5); a.set('hug'); b.set('hug'); emit('heart', 7, (a.x + b.x) / 2, a.y - H * 0.95, H * 0.3); yield 2.2; reward('butten');
  } finally { a.root.style.opacity = ''; if (el) el.remove(); }
};
function reward(id) { chibi.play(id); }

