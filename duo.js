// Các NPC chơi với nhau (mỗi lần một cặp, riêng múa thì ai rảnh cũng vào). Mỗi màn là một chuỗi bước; bị nhấc lên, ném hay chuyển việc khác thì dừng ngay.
// Lời thoại lấy từ loi-thoai.json: "trochuyen:<npc>+<npc>" (thứ tự nào cũng được), không có thì dùng "trochuyen:chung"
function chatFor(a, b, kind = 'trochuyen') {
  const own = texts[`${kind}:${a.id}+${b.id}`] || texts[`${kind}:${b.id}+${a.id}`], ok = (l) => Array.isArray(l) && l.some((c) => Array.isArray(c) && c.length);
  const list = ok(own) ? own : texts[`${kind}:chung`]; if (!ok(list)) return [];
  let turn = 1; return pick(list.filter((c) => Array.isArray(c) && c.length)).map((row) => { // "ten: câu nói"; không ghi tên thì luân phiên
    const m = /^([^:]{1,60}(?::[^:\s][^:]*)?):\s+(.*)$/.exec(String(row)), who = m && (m[1] === a.id || m[1] === 'a' ? a : m[1] === b.id || m[1] === 'b' ? b : null);
    if (who) { turn = who === a ? 1 : 0; return [who, m[2]]; } const p = turn ? b : a; turn = turn ? 0 : 1; return [p, String(row)];
  });
}
const duo = {
  next: 12, now: null,
  free: (p) => !p.stay && CALM.includes(p.state) && !p.goal && !p.script && p.greeted && !p.wantWatch(),
  pair() { // chọn ngẫu nhiên một cặp đang rảnh, đứng cùng một chỗ
    if (this.now || focus.on || fest.on || juke.playing || sky.on || playing() || world.full) return null; const l = [];
    for (const a of pets) for (const b of pets) if (a !== b && a.perch === b.perch && this.free(a) && this.free(b)) l.push([a, b]);
    return l.length ? pick(l) : null;
  },
  step() {
    if (this.now) { this.now.step(); return; }
    if (T < this.next) return; const q = this.pair(); if (!q) { this.next = T + 2; return; }
    this.next = T + rand(22, 50) / Math.max(1, pets.length - 1); const r = playOf(...q) || findPlay(q[0]); if (r && r.slice(1).every((p) => this.free(p)) && T > (this.nextPlay || 0) && !world.busy && !cfg.dungYen) { this.nextPlay = T + rand(240, 420); if (startPlay(r)) return; } // mặc đúng bộ thì lâu lâu tự diễn chung
    if (!world.busy && Math.random() < 0.3) { const l = pets.filter((p) => p.perch === q[0].perch && this.free(p)); if (l.length > 2 && !q[0].perch) { this.play(pick(TRIO), l.slice(0, 3)); return; } } // đủ ba bạn thì chơi cả nhóm
    if (T > tea.nextAuto && !q[0].perch && !world.busy) { tea.nextAuto = T + rand(900, 1600); this.play('tea', q); return; }
    this.play(pick(['chat', 'chat', 'hifive', 'dance', 'hug', 'tag', 'gift']), q);
  },
  play(name, q) {
    const vo = name.startsWith('vo_') && ITEMS.PLAYS.find((v) => 'vo_' + v.id === name), n = TRIO.includes(name) || (vo && vo.c) ? 3 : 2; if (!SCENES[name] || pets.length < n || playing()) return false;
    if (this.now) this.now.cancel();
    if (!q) { // theo lệnh từ menu: gọi hai bạn bất kỳ không bận, xuống đất rồi chơi
      const l = pets.filter((p) => !BUSY.includes(p.state)).sort(() => Math.random() - 0.5).slice(0, n); if (l.length < n) return false; q = l;
      if (q.some((p) => p.perch !== q[0].perch)) { for (const p of q) if (p.perch) p.drop(); setTimeout(() => { if (q.every((p) => pets.includes(p) && !BUSY.includes(p.state))) this.play(name, q); }, 1800); return true; }
    }
    q = q.slice(0, n); for (const p of q) { p.interrupt(); p.chaseEnd = 0; }
    const gen = SCENES[name](...q); let wait = null, until = 0;
    const me = { name, cancel: () => { if (duo.now !== me) return; duo.now = null; try { gen.return(); } catch {} // chạy phần dọn dẹp của màn đang diễn
        for (const p of q) { p.script = null; p.goal = null; if (!BUSY.includes(p.state)) p.set('idle', rand(1, 2)); } },
      step: () => { if (wait && !wait() && T < until) return; const n = gen.next(); if (n.done) { me.cancel(); return; } const v = n.value; if (typeof v === 'number') { wait = () => false; until = T + v; } else { wait = v; until = T + 14; } } };
    for (const p of q) p.script = me; this.now = me; return true;
  }
};
const face = (a, b) => { a.dir = b.x > a.x ? 1 : -1; b.dir = -a.dir; };
const still = (...ps) => () => ps.every((p) => p.state !== 'walk');
function* meet(a, b, gap) { // đi lại gần nhau
  const [lo, hi] = a.range(), mid = clampTo((a.x + b.x) / 2, lo + gap / 2, Math.max(lo + gap / 2, hi - gap / 2)), s = a.x < b.x ? -1 : 1;
  a.walkTo(mid + s * gap / 2, Math.abs(a.x - b.x) > 700); b.walkTo(mid - s * gap / 2, Math.abs(a.x - b.x) > 700);
  yield still(a, b); face(a, b); a.set('idle'); b.set('idle'); yield 0.35;
}
const SCENES = {
  *chat(a, b) {
    yield* meet(a, b, a.H * 0.85);
    for (const [p, line] of chatFor(a, b)) { const o = p === a ? b : a; p.set('talk'); o.set('idle'); o.hideBubble(120); const d = p.speak(line, 'noi'); yield Math.max(1.5, d - 0.5); }
    a.set('happy', 9); b.set('happy', 9); yield 1.2; for (const p of [a, b]) p.gain(0, false);
  },
  *hifive(a, b) { yield* meet(a, b, a.H * 0.8); a.set('hifive'); b.set('hifive'); yield 0.3; emit('star', 7, (a.x + b.x) / 2, a.y - a.H * 0.55, 18); a.say('daptay', { ten: b.label }); yield 1; a.set('happy'); b.set('happy'); yield 1.4; },
  *dance(a, b) { yield* meet(a, b, a.H * 1.0); a.set('dance'); b.set('dance'); a.say('mua'); for (const p of pets) if (p !== a && p !== b && duo.free(p)) p.set('dance', 6.3); yield 6.5; a.set('happy'); b.set('happy'); yield 1; },
  *welcome(a, b) { yield* meet(a, b, a.H * 0.85); a.set('happy'); a.say('npcmoi', { ten: b.label }); yield 1.9; b.set('talk'); a.set('idle'); b.say('npcchao', { ten: a.label }); yield 1.8; a.set('hifive'); b.set('hifive'); yield 0.3; emit('star', 7, (a.x + b.x) / 2, a.y - a.H * 0.55, 18); yield 1.1; },
  *hug(a, b) { yield* meet(a, b, a.H * 0.5); a.set('hug'); b.set('hug'); emit('heart', 6, (a.x + b.x) / 2, a.y - a.H * 0.95, a.H * 0.3); b.say('om', { ten: a.label }); yield 2.8; },
  *tag(a, b) {
    yield* meet(a, b, a.H * 0.9); b.say('dobat', { ten: a.label }); b.set('happy'); yield 1.1;
    for (let i = 0; i < 3; i++) { const [lo, hi] = a.range(), far = b.x < (lo + hi) / 2 ? Math.min(hi, b.x + 620) : Math.max(lo, b.x - 620); b.walkTo(far, true); yield 0.35; a.walkTo(far - Math.sign(far - a.x) * a.H * 0.75, true); yield still(b); }
    yield still(a); face(a, b); a.set('happy'); b.set('tired'); a.say('batduoc', { ten: b.label }); emit('star', 4, b.x, b.y - b.ph, 20); yield 2.2;
  },
  *gift(a, b) { // tặng món ăn
    yield* meet(a, b, a.H * 0.95); const taste = TASTE[b.id] || TASTE.linhnhi, id = Math.random() < 0.78 ? pick([...taste.love, ...taste.like]) : pick(taste.bad), el = foodEl(id, a.H * 0.24);
    try {
      a.set('offer'); a.say('tangqua', { ten: b.label, mon: FOODS[id][0] }); const put = (k) => { const x0 = a.x + a.dir * a.H * 0.33, m = b.mouth(); el.style.transform = `translate(${x0 + (m.x - x0) * k}px, ${a.y - a.H * 0.42 + (m.y - a.y + a.H * 0.42) * k}px) translate(-50%,-50%) scale(${1 - k * 0.5})`; };
      const t0 = T; yield () => { put(0); return T - t0 > 1.3; }; const t1 = T; b.set('reach'); yield () => { b.open = 1; put(Math.min(1, (T - t1) / 0.5)); return T - t1 > 0.5; };
    } finally { el.remove(); }
    b.set('chew'); yield 1; react(b, id, false); yield 2; a.set(taste.bad.includes(id) ? 'idle' : 'happy'); if (taste.bad.includes(id)) a.say('tangsai', { ten: b.label, mon: FOODS[id][0] }); yield 1.6;
  },
  *comfort(a, b) { yield () => a.state === 'idle' || a.state === 'sulk'; if (a.perch !== b.perch) return; b.walkTo(a.x + (b.x > a.x ? 1 : -1) * a.H * 0.7, true); yield still(b); face(a, b); b.set('talk'); b.say('hoitham', { ten: a.label }); yield 1.8; b.set('hug'); a.set('hug'); emit('heart', 4, (a.x + b.x) / 2, a.y - a.H * 0.9, 24); yield 1.8; }
};
// Va vào nhau khi bị ném: cả hai cùng ngã như ky bowling
function collide() {
  for (const p of pets) for (const o of pets) {
    if (p === o || p.state !== 'fly' || Math.hypot(p.vx, p.vy) < 450 || ['drag', 'fly', 'fall', 'splat', 'hang'].includes(o.state) || T - (o.hitAt || -9) < 1.5) continue;
    if (Math.abs(p.x - o.x) < o.H * 0.42 && Math.abs((p.y - p.H / 2) - (o.y - o.H / 2)) < o.H * 0.7) {
      o.hitAt = T; o.interrupt(); o.perch = null; o.dir = p.vx > 0 ? 1 : -1; o.vx = p.vx * 0.6; o.vy = -420; o.spin = 320; o.bounced = false; o.y -= 2; o.set('fly'); o.say('nem'); p.vx *= -0.3; emit('star', 8, (p.x + o.x) / 2, o.y - o.H / 2, 26);
    }
  }
}
