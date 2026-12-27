// Lật thẻ trí nhớ: người chơi đấu với NPC theo lượt. NPC cưỡi mây bay tới tận thẻ để lật.
const CARD_LV = {
  de: { label: 'Dễ', cols: 4, rows: 3, see: 0.45, forget: 0.28, slip: 0.25, stars: 5, stat: 'the_de' },
  tb: { label: 'Trung Bình', cols: 4, rows: 4, see: 0.72, forget: 0.1, slip: 0.08, stars: 10, stat: 'the_tb' },
  kho: { label: 'Khó', cols: 5, rows: 4, see: 0.96, forget: 0.015, slip: 0, stars: 20, stat: 'the_kho' }
};
const CARD_BACK = `<svg viewBox="0 0 80 100" width="100%" height="100%"><g stroke="#3b2c33" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><rect x="7" y="7" width="66" height="86" rx="8" fill="none" stroke="#f9d9a6"/><path d="M46 28 a17 17 0 1 0 12 28 a14 14 0 1 1 -12 -28z" fill="#f2bf4b"/><path d="M16 74 q-1 -9 8 -8 q4 -8 12 -3 q8 -6 13 2 q10 -2 10 8 q-5 5 -12 2 q-8 5 -15 0 q-9 4 -16 -1z" fill="#fff3e0"/></g></svg>`;
const cards = {
  on: false, lv: null, deck: [], open: [], turn: 'ban', score: { ban: 0, npc: 0 }, mem: null, at: 0, plan: null, doneTill: 0, npc: null,
  start(key) {
    const lv = CARD_LV[key]; if (!lv || this.on) return; stopGames();
    const pool = [...Object.keys(FOODS).map((k) => [k, FOODS[k][0], FOODS[k][1]]), ...Object.keys(ITEMS.BAG).map((k) => ['b' + k, ITEMS.BAG[k][0], ITEMS.BAG[k][1]])].filter((c) => c[0] !== 'bvole').sort(() => Math.random() - 0.5).slice(0, lv.cols * lv.rows / 2);
    const order = [...pool, ...pool]; for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    Object.assign(this, { on: true, lv, open: [], turn: 'ban', score: { ban: 0, npc: 0 }, mem: new Map(), at: T + 0.9, plan: null, doneTill: 0, npc: pets[0], ended: false });
    const gap = 10, h = Math.min((innerHeight * 0.74 - gap * lv.rows) / lv.rows, 132), w = h * 0.8, W = lv.cols * (w + gap) - gap, V = lv.rows * (h + gap) - gap, x0 = (innerWidth - W) / 2, y0 = Math.max(78, (innerHeight - V) / 2 + 14);
    this.rect = [x0 - 14, y0 - 14, x0 + W + 14, y0 + V + 14]; const b = this.board = document.createElement('div'); b.className = 'board'; b.style.cssText = `left:${x0 - 14}px;top:${y0 - 14}px;width:${W + 28}px;height:${V + 28}px`;
    this.deck = order.map(([id, name, svg], i) => {
      const x = 14 + (i % lv.cols) * (w + gap), y = 14 + Math.floor(i / lv.cols) * (h + gap), e = document.createElement('div'); e.className = 'card'; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;animation-delay:${i * 28}ms`;
      e.innerHTML = `<div class="in"><div class="back">${CARD_BACK}</div><div class="front"><svg viewBox="0 0 48 48" width="74%"><g ${st}>${svg}</g></svg></div></div>`; b.append(e);
      return { i, id, name, el: e, up: false, done: false, x: x0 - 14 + x + w / 2, y: y0 - 14 + y + h / 2, w, h };
    });
    document.body.append(b); $('hud').classList.add('on');
    const p = this.npc; if (!BUSY.includes(p.state)) this.seat(p); p.say('latthe');
  },
  seat(p) { p.interrupt(); p.chaseEnd = 0; p.perch = null; p.soft = false; p.after = null; p.vx = p.vy = 0; p.set('card'); p.cardPose = 'idle'; this.home(p); },
  home(p) { const side = this.rect[0] > p.H * 0.75 ? -1 : 1; p.goto = { x: clampTo(side < 0 ? this.rect[0] - p.H * 0.42 : this.rect[2] + p.H * 0.42, p.half, innerWidth - p.half), y: Math.min(FLOOR(), (this.rect[1] + this.rect[3]) / 2 + p.H * 0.6) }; p.cardFace = side < 0 ? 1 : -1; },
  move(p, dt) { // NPC bay nhẹ nhàng tới chỗ cần đến
    const g = p.goto, ox = p.x; p.x = approach(p.x, g.x, 5.5, dt); p.y = approach(p.y, g.y + Math.sin(T * 2.2) * 5, 5.5, dt); const v = (p.x - ox) / Math.max(dt, 0.001); p.vx = v; p.dist += Math.abs(v) * dt;
    if (Math.abs(v) > 60) p.dir = v > 0 ? 1 : -1; else p.dir = p.cardFace; p.cardSide = Math.abs(v) > 60 || p.cardPose === 'offer';
  },
  close() { if (this.board) this.board.remove(); this.board = null; this.deck = []; this.open = []; },
  stop() { if (!this.on) return; this.on = false; this.close(); $('hud').classList.remove('on'); const p = this.npc; if (p && p.state === 'card') p.floatDown('idle'); },
  flip(c) {
    c.up = true; c.el.classList.add('up'); this.open.push(c); emit('star', 1, c.x, c.y, 10);
    if (Math.random() < this.lv.see) this.mem.set(c.i, c.id); // NPC nhìn thấy và có thể nhớ
    if (this.open.length === 2) this.at = T + (this.open[0].id === this.open[1].id ? 0.55 : 1.15);
  },
  click(x, y) {
    if (!this.on || this.ended || this.turn !== 'ban' || this.open.length >= 2 || T < this.at && !this.open.length) return;
    const c = this.deck.find((k) => !k.done && !k.up && Math.abs(x - k.x) < k.w / 2 + 3 && Math.abs(y - k.y) < k.h / 2 + 3); if (c) this.flip(c);
  },
  known() { const by = {}; for (const [i, id] of this.mem) if (!this.deck[i].done && !this.deck[i].up) (by[id] = by[id] || []).push(this.deck[i]); return by; },
  choose() { // NPC chọn thẻ theo trí nhớ của mình
    const by = this.known(), free = this.deck.filter((c) => !c.done && !c.up), first = this.open[0];
    if (first) { const m = by[first.id]; if (m && Math.random() >= this.lv.slip) return m[0]; const un = free.filter((c) => !this.mem.has(c.i)); return pick(un.length ? un : free); }
    const pair = Object.values(by).find((l) => l.length > 1); if (pair && Math.random() >= this.lv.slip) return pair[0];
    const un = free.filter((c) => !this.mem.has(c.i)); return pick(un.length ? un : free);
  },
  step(dt) {
    if (!this.on) { if (this.doneTill && T > this.doneTill) { this.doneTill = 0; if (!playing()) $('hud').classList.remove('on'); } return; }
    const p = this.npc, h = $('hud').children; if (p.state !== 'card' && !BUSY.includes(p.state)) this.seat(p);
    if (this.ended) { if (T > this.at) { this.on = false; this.close(); if (p.state === 'card') p.floatDown(this.score.npc > this.score.ban ? 'dance' : this.score.npc < this.score.ban ? 'tired' : 'happy'); this.doneTill = T + 2; } return; }
    h[0].textContent = this.lv.label; h[1].textContent = `Bạn ${this.score.ban} : ${this.score.npc} ${p.label}`; h[2].textContent = this.turn === 'ban' ? 'Lượt của bạn' : `${p.label} đang nghĩ...`; this.board.classList.toggle('wait', this.turn !== 'ban');
    if (this.open.length === 2) { if (T >= this.at) this.settle(); return; }
    if (this.turn === 'npc' && p.state === 'card') {
      if (!this.plan) { if (T < this.at) return; const c = this.choose(); this.plan = { c, t: T + rand(0.75, 1.15) }; p.cardPose = 'idle'; const left = c.x > innerWidth / 2 ? -1 : 1; p.goto = { x: clampTo(c.x + left * (c.w * 0.5 + p.H * 0.3), p.half, innerWidth - p.half), y: Math.min(FLOOR(), c.y + p.H * 0.42) }; p.cardFace = c.x > p.goto.x ? 1 : -1; }
      else if (T > this.plan.t) { const c = this.plan.c; p.cardPose = 'offer'; this.plan = null; this.at = T + 0.45; this.flip(c); }
    }
  },
  settle() {
    const [a, b] = this.open, p = this.npc, me = this.turn === 'ban', hit = a.id === b.id; this.open = [];
    if (hit) {
      for (const c of [a, b]) { c.done = true; c.el.classList.add('done', me ? 'me' : 'npc'); this.mem.delete(c.i); emit(me ? 'star' : 'heart', 4, c.x, c.y, c.w * 0.4); }
      this.score[this.turn]++; emit('text', 1, (a.x + b.x) / 2, (a.y + b.y) / 2, 2, a.name); if (me) { chibi.task('cap', 1); p.cardPose = 'idle'; p.say('thekhen', { mon: a.name }, false); } else { p.cardPose = 'yum'; p.say('thedung', { mon: a.name }, false); }
      this.at = T + 0.7; if (this.deck.every((c) => c.done)) this.finish(); return; // lật trúng thì được đi tiếp
    }
    for (const c of [a, b]) { c.up = false; c.el.classList.remove('up'); } for (const i of [...this.mem.keys()]) if (Math.random() < this.lv.forget) this.mem.delete(i);
    if (!me && Math.random() < 0.6) p.say('thesai', {}, false); this.turn = me ? 'npc' : 'ban'; this.at = T + (me ? 0.35 : 0.2); p.cardPose = 'idle'; if (!me) this.home(p);
  },
  finish() {
    const { ban, npc } = this.score, p = this.npc, win = ban > npc, tie = ban === npc, s = win ? this.lv.stars : tie ? Math.ceil(this.lv.stars / 2) : 2, h = $('hud').children; this.ended = true; chibi.task('van', 'the'); this.at = T + 3.6; this.home(p); p.cardPose = win ? 'tired' : 'yum';
    h[0].textContent = win ? 'Bạn thắng!' : tie ? 'Hoà!' : `${p.label} thắng!`; h[1].textContent = `Bạn ${ban} : ${npc} ${p.label}`; h[2].textContent = `+${s} ★`; wallet(s); p.gain(win ? 5 : 3); p.say(win ? 'thethua' : tie ? 'thehoa' : 'thethang');
    if (win) { chibi.stat(this.lv.stat, 1); for (let i = 0; i < 3; i++) emit('star', 6, rand(this.rect[0], this.rect[2]), rand(this.rect[1], this.rect[3]), 60); }
  }
};
// Bảng báo khi đạt thành tựu
const toasts = [];
chibi.onMark((m) => { toasts.push(m); });
function stepToast() {
  const e = $('toast'); if (toasts.now) { if (T > toasts.now) { toasts.now = 0; e.classList.remove('on'); toasts.gap = T + 0.5; } return; }
  if (!toasts.length || T < (toasts.gap || 0) || !pets.length) return; if ((toasts[0].daily && playing()) || (duo.now && duo.now.name.startsWith('vo_'))) return; // việc hằng ngày thì đợi hết ván mới báo
  const m = toasts.shift(), it = ITEMS.WEAR[m.item]; toasts.now = T + (m.daily ? 4.5 : 6);
  if (m.bond) {
    const [vb, art] = it ? [it.vb, it.f] : ['0 0 48 48', '<path d="M24 42 Q4 26 8 14 Q14 2 24 14 Q34 2 40 14 Q44 26 24 42Z" fill="#ff5f7e"/>']; e.innerHTML = `<svg viewBox="${vb}" width="74" height="60" stroke="#33304a" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" fill="none">${art}</svg><div><b></b><span></span></div>`;
    e.querySelector('b').textContent = m.title || `${m.label}: bậc ${m.name}`; e.querySelector('span').textContent = m.back ? m.text : `${m.title ? 'Nhận được' : 'Mở khoá'} ${m.text}`; e.classList.add('on'); const p = pets.find((k) => k.id === m.npc); if (p) emit('heart', 7, p.x, p.y - p.ph * 0.7, p.H * 0.4); return;
  }
  if (m.daily) {
    e.innerHTML = '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#33304a" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><rect x="4" y="4" width="16" height="17" rx="3" fill="#fde6d8"/><path d="M9 2.500h6v3H9z" fill="#ee8259"/><path d="M8 13.500l3 3 5.500-6" stroke="#c2343a" stroke-width="2.600"/></svg><div><b></b><span></span></div>';
    e.querySelector('b').textContent = m.all ? 'Xong hết việc hôm nay!' : 'Xong một việc hôm nay'; e.querySelector('span').textContent = `${m.name}  +${m.stars} ★` + (m.all ? `, thưởng thêm ${m.bonus} ★` : ''); e.classList.add('on');
    const p = pets[0]; if (m.all && !p.stay && !focus.on && !p.script && CALM.includes(p.state)) { p.interrupt(); p.set('dance', 4); } if (!focus.on) p.say(m.all ? 'xonghet' : 'xongviec', {}, m.all); return;
  }
  e.innerHTML = `<svg viewBox="${it.vb}" width="74" height="60" stroke="#33304a" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" fill="none">${it.f}</svg><div><b></b><span></span></div>`;
  e.querySelector('b').textContent = `${m.id.startsWith('dip') ? 'Quà ngày đặc biệt' : 'Thành tựu'}: ${m.name}`; e.querySelector('span').textContent = `Nhận được ${it.name}  +${m.stars} ★`; e.classList.add('on');
  const p = pets[0]; if (!p.stay && !p.trip && !playing() && !focus.on && !BUSY.includes(p.state)) { p.interrupt(); p.set('happy', 3); } p.say('thanhtuu', { mon: it.name });
}
