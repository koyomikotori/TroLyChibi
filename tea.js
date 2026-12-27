// Tiệc trà: hai NPC quỳ đối diện nhau bên bàn trà. Người chơi có thể kéo bánh thả lên bàn.
const tea = {
  on: false, items: [], served: null, nextAuto: 240, x: 0, y: 0, H: 200, born: 0, cups: null, held: null,
  svg: `<svg viewBox="0 0 200 96" width="100%" style="overflow:visible"><g ${st}>
    <path d="M30 62 L24 94 M170 62 L176 94" stroke-width="13"/><path d="M30 62 L24 93 M170 62 L176 93" stroke="#8a4f36" stroke-width="7"/>
    <path d="M10 52 H190 Q196 52 194 60 Q192 66 184 66 H16 Q8 66 6 60 Q4 52 10 52Z" fill="#a8623f"/><path d="M14 57 H186" stroke="#c98558" stroke-width="3"/>
    <path d="M78 52 H122 L118 47 H82Z" fill="#f4efe6"/>
    <g data-t="pot"><path d="M84 46 Q78 22 100 21 Q122 22 116 46Z" fill="#5f9d8f"/><path d="M116 34 Q128 32 131 22" fill="none" stroke-width="9"/><path d="M116 34 Q128 32 131 22" fill="none" stroke="#5f9d8f" stroke-width="4.500"/><path d="M85 28 Q70 24 72 36 Q74 44 85 42" fill="none" stroke-width="4"/><path d="M90 21 H110" stroke-width="5"/><circle cx="100" cy="16" r="4" fill="#f2bf4b"/><path d="M93 34 q4 -5 7 0 q4 -5 7 0" stroke="#d5efe6" fill="none"/></g>
    <g data-t="c0"><path d="M-10 -14 H10 Q10 0 0 0 Q-10 0 -10 -14Z" fill="#f4efe6"/><path d="M-8 -11 H8" stroke="#a9763c" stroke-width="3"/></g><g data-t="c1"><path d="M-10 -14 H10 Q10 0 0 0 Q-10 0 -10 -14Z" fill="#f4efe6"/><path d="M-8 -11 H8" stroke="#a9763c" stroke-width="3"/></g>
    <g fill="none" stroke="#fff" stroke-width="3.500" opacity=".85"><path data-t="s0"/><path data-t="s1"/></g></g></svg>`,
  open(a, b, count) {
    this.close(); const e = this.el = document.createElement('div'); e.className = 'tea'; e.innerHTML = this.svg; document.body.append(e); this.part = {}; e.querySelectorAll('[data-t]').forEach((k) => { this.part[k.dataset.t] = k; });
    Object.assign(this, { on: true, a, b, born: T, served: null, cups: [{ x: 76, show: true }, { x: 124, show: true }] }); this.place();
    const ids = []; while (ids.length < count) { const id = !ids.some((k) => BAD.includes(k)) && Math.random() < 0.15 ? pick(['khoqua', 'hanh', 'thuoc']) : pick(GOOD); if (!ids.includes(id)) ids.push(id); }
    const z = a.H * 0.27; this.items = ids.map((id, i) => ({ id, size: z, el: foodEl(id, z), dx: (i - (count - 1) / 2) * z * 1.5, ph: i * 1.7, x: this.x, y: this.y - a.H * 0.4 }));
  },
  close() { if (this.el) this.el.remove(); this.el = null; for (const i of this.items) i.el.remove(); this.items = []; this.on = false; this.held = null; this.served = null; if (grab && grab.tea) grab = null; },
  place() { const { a, b } = this; this.H = a.H; this.x = (a.x + b.x) / 2; this.y = a.y; },
  hit(x, y) { return this.items.find((i) => Math.hypot(x - i.x, y - i.y) < i.size * 0.62) || null; },
  // thả bánh lên bàn thì mời cả hai, thả chỗ khác thì bánh bay về
  drop(i) { this.held = null; if (Math.abs(i.x - this.x) < this.H * 0.55 && i.y > this.y - this.H * 0.75) { this.items.splice(this.items.indexOf(i), 1); this.served = i; i.el.style.zIndex = 5; } },
  step(dt) {
    if (!this.on) return; this.place(); const H = this.H, W = H * 0.64, k = Math.min(1, (T - this.born) / 0.25), pop = k < 1 ? k * (1.25 - 0.25 * k) : 1;
    this.el.style.width = W + 'px'; this.el.style.transform = `translate(${this.x - W / 2}px, ${this.y - W * 0.48}px) scale(${pop})`;
    this.part.pot.style.display = this.potOut ? 'none' : '';
    this.cups.forEach((c, i) => { c.at = c.at === undefined ? c.x : approach(c.at, c.x, 7, dt); const e = this.part['c' + i]; e.setAttribute('transform', `translate(${c.at} 52)`); e.style.display = c.show ? '' : 'none'; });
    [0, 1].forEach((i) => { const x = 94 + i * 12, s = Math.sin(T * 2.4 + i * 2) * 4; this.part['s' + i].setAttribute('d', this.potOut ? '' : `M${x} 8 q${s} -7 0 -13 q${-s} -7 0 -13`); });
    for (const i of this.items) {
      if (i === this.held) { i.x = mouse.x; i.y = mouse.y; } else { i.x = approach(i.x, clampTo(this.x + i.dx, 40, innerWidth - 40), 6, dt); i.y = approach(i.y, Math.max(40, this.y - H * 1.42) + Math.sin(T * 2 + i.ph) * 7, 6, dt); }
      i.el.style.transform = `translate(${i.x}px, ${i.y}px) translate(-50%,-50%) scale(${i === this.held ? 1.15 : 1})`;
    }
    if (this.served) { const i = this.served; i.x = approach(i.x, this.x, 12, dt); i.y = approach(i.y, this.y - W * 0.3, 12, dt); i.el.style.transform = `translate(${i.x}px, ${i.y}px) translate(-50%,-50%) scale(.85)`; }
  }
};
// Chờ một lúc, nhưng nếu có bánh vừa được đặt lên bàn thì dừng lại ăn trước
function* teaPause(sec) {
  const end = T + sec; while (T < end) { yield () => T >= end || !!tea.served; if (tea.served) yield* teaEat(); }
}
function* teaEat() {
  const { a, b, served: it } = tea, z = it.size * 0.62; a.teaMode = b.teaMode = 'look'; yield 0.55;
  tea.served = null; it.el.remove(); const bits = [a, b].map((p) => ({ p, el: foodEl(it.id, z) })), t0 = T, x0 = tea.x, y0 = tea.y - tea.H * 0.2;
  try { yield () => { const k = Math.min(1, (T - t0) / 0.5); for (const q of bits) { const m = q.p.mouth(); q.p.open = 1; q.el.style.transform = `translate(${x0 + (m.x - x0) * k}px, ${y0 + (m.y - y0) * k - Math.sin(k * Math.PI) * tea.H * 0.2}px) translate(-50%,-50%) scale(${1 - k * 0.45})`; } return k >= 1; }; } finally { for (const q of bits) q.el.remove(); }
  a.teaMode = b.teaMode = 'chew'; yield 1.1; let first = true, last = '';
  for (const p of [a, b]) {
    const t = TASTE[p.id] || TASTE.linhnhi, bad = t.bad.includes(it.id), love = t.love.includes(it.id), mon = FOODS[it.id][0]; p.teaMode = bad ? 'yuck' : love ? 'yum' : 'nice'; for (const o of [a, b]) if (o !== p) o.hideBubble(first ? 0 : 500);
    const kind = bad ? 'do' : love ? 'thich' : 'ngon'; if (kind !== last) p.say(kind, { mon }); last = kind; emit(bad ? 'puff' : love ? 'heart' : 'star', love ? 5 : 3, p.x, p.y - p.ph * 0.8, p.H * 0.25); if (!bad) p.gain(love ? 2 : 1); if (bad || love || first) yield 1.3; first = false;
  }
  chibi.task('banh', 1); yield 0.6; a.teaMode = b.teaMode = 'idle';
}
SCENES.tea = function* (a, b) {
  yield* meet(a, b, a.H * 1.04); const count = tea.many ? 3 : 1; tea.many = false;
  try {
    tea.open(a, b, count); tea.potOut = false; a.teaMode = b.teaMode = 'idle'; a.hold = b.hold = ''; a.set('tea'); b.set('tea'); emit('dust', 5, tea.x, tea.y - 4, a.H * 0.25); yield 0.7;
    const left = a.x < b.x, mine = left ? 0 : 1, near = left ? 24 : 176, far = left ? 176 : 24;
    a.say('moitra', { ten: b.label });
    // chủ tiệc rót chén thứ nhất rồi đẩy sang cho khách, sau đó rót cho mình
    for (const [c, to] of [[1 - mine, far], [mine, near]]) { tea.cups[c].x = near; yield 0.5; tea.potOut = true; a.hold = 'pot'; a.teaMode = 'pour'; yield 1.35; a.hold = ''; tea.potOut = false; a.teaMode = 'idle'; tea.cups[c].x = to; yield 0.45; }
    for (const c of tea.cups) c.show = false; a.hold = b.hold = 'cup'; yield* teaPause(0.9);
    const sip = function* (...ps) { for (const p of ps) p.teaMode = 'sip'; yield 1.5; for (const p of ps) { p.teaMode = 'idle'; emit('heart', 1, p.x, p.y - p.ph * 0.85, 8); } };
    yield* sip(a, b); a.hideBubble(0); b.say('uongtra', { ten: a.label }); yield* teaPause(2.4);
    if (tea.items.length) { { const p = pick([a, b]); (p === a ? b : a).hideBubble(0); p.say('xinbanh'); } yield* teaPause(3); }
    for (let r = 0; r < 2; r++) {
      for (const [p, line] of chatFor(a, b, r ? 'trochuyen' : 'trochuyentra')) { const o = p === a ? b : a; p.teaMode = 'talk'; o.teaMode = 'idle'; o.hideBubble(120); const d = p.speak(line, 'noi'); yield* teaPause(Math.max(1.6, d - 0.4)); p.teaMode = 'idle'; }
      yield* sip(...(Math.random() < 0.5 ? [a, b] : [pick([a, b])])); yield* teaPause(count > 1 ? 3 : 1);
    }
    if (count > 1 && tea.items.length) yield* teaPause(5);
    a.hold = b.hold = ''; for (const [c, x] of [[mine, near], [1 - mine, far]]) { tea.cups[c].x = tea.cups[c].at = x; tea.cups[c].show = true; } a.hideBubble(0); b.say('hettra', { ten: a.label }); yield* teaPause(1.8);
  } finally { tea.close(); a.hold = b.hold = ''; }
  chibi.task('tra', 1); a.set('happy'); b.set('happy'); a.gain(1); b.gain(1); yield 1.3;
};
