// Vòng lặp chính, chuột, nhắc nhở
let grab = null, trail = [];
chibi.onPtr((p) => {
  if (!pets.length) return;
  if (p.type === 'move') {
    const now = performance.now(), dt = Math.max(8, now - (mouse.ms || 0)) / 1000; mouse.ms = now;
    const k = dt > 0.2 ? 0 : 0.5; mouse.vx = mouse.vx * (1 - k) + (p.x - mouse.x) / dt * k; mouse.vy = mouse.vy * (1 - k) + (p.y - mouse.y) / dt * k; if (dt > 0.2) mouse.vx = mouse.vy = 0;
    if (Date.now() - (mouse.wall || Date.now()) > 300000 && !playing() && !focus.on && !fest.on && !world.busy && !world.full) for (const q of pets) q.welcome();
    mouse.x = p.x; mouse.y = p.y; mouse.moved = T; mouse.wall = Date.now(); onMove(p);
  } else if (p.type === 'down') onDown(p);
  else if (p.type === 'up') { if (grab) { onMove(p); onUp(); } }
  else if (p.type === 'dbl') { const q = !choi.at(p.x, p.y) && !choi.cam && !juke.hit(p.x, p.y) && !thucung.at(p.x, p.y) && petAt(p.x, p.y); if (q && !food.on && !focus.on) q.dbl(); }
});
const petAt = (x, y) => [...pets].reverse().find((p) => !['hang', 'hunt', 'away', 'card', 'duel', 'cau'].includes(p.state) && p.hit(x, y));
const onHud = (x, y) => { if (!playing()) return false; const r = $('hudx').getBoundingClientRect(); return x > r.left - 6 && x < r.right + 6 && y > r.top - 6 && y < r.bottom + 6; };
function onDown(e) {
  trail = [];
  if (nho.hit(e.x, e.y)) { nho.down(e.x, e.y); return; }
  if (onHud(e.x, e.y)) { stopGames(); return; }
  if (nha.down(e.x, e.y)) return;
  if (choi.down(e.x, e.y)) return;
  if (ban.down(e.x, e.y)) return;
  if (vuon.down(e.x, e.y)) return;
  if (cau.on && cau.inside(e.x, e.y)) { grab = { cau: true }; cau.down(e.x, e.y); return; }
  if (gun.on && gun.inside(e.x, e.y)) { gun.shoot(e.x, e.y); return; }
  if (food.on) { const it = food.hit(e.x, e.y); if (it) { food.held = it; grab = { item: it }; return; } }
  if (cards.on) { const b = cards.rect; if (e.x > b[0] && e.x < b[2] && e.y > b[1] && e.y < b[3]) { cards.click(e.x, e.y); return; } }
  if (tea.on) { const it = tea.hit(e.x, e.y); if (it) { tea.held = it; grab = { item: it, tea: true }; return; } }
  if (juke.hit(e.x, e.y)) { grab = { juke: true, sx: e.x, sy: e.y, dx: juke.x - e.x, dy: juke.y - e.y, moved: false }; return; } if (thucung.down(e.x, e.y)) return; const p = petAt(e.x, e.y); if (p && !playing() && !focus.on && !tea.on && p.handAt(e.x, e.y)) { ban.catchHand(p, e.x, e.y); return; } if (p) grab = { pet: p, sx: e.x, sy: e.y, dx: p.x - e.x, dy: p.y - e.y, moved: false }; else if (!vuon.down(e.x, e.y, true)) nha.down(e.x, e.y, true);
}
function onMove(e) {
  const now = performance.now(); trail.push({ t: now, x: e.x, y: e.y }); trail = trail.filter((q) => now - q.t < 110);
  if (!grab) { if (!juke.hit(e.x, e.y)) for (const p of pets) p.hover(e.x, e.y); return; }
  if (grab.cau || grab.tay) return;
  if (grab.choi) { choi.drag(e.x, e.y); return; }
  if (grab.nha) { nha.drag(e.x, e.y); return; }
  if (grab.vuon) { vuon.drag(e.x, e.y); return; }
  if (grab.juke) { if (!grab.moved && Math.hypot(e.x - grab.sx, e.y - grab.sy) > 6) grab.moved = true; if (grab.moved) juke.drag(e.x + grab.dx, e.y + grab.dy); return; }
  const p = grab.pet; if (!p) return;
  if (!grab.moved && Math.hypot(e.x - grab.sx, e.y - grab.sy) > 6) { grab.moved = true; p.grabStart(); }
  if (grab.moved) { const nx = e.x + grab.dx, d = nx - p.x; if (Math.abs(d) > 3) p.dir = d > 0 ? 1 : -1; p.swing = clampTo(p.swing + d * 0.45, -38, 38); p.x = nx; p.y = Math.min(FLOOR(), e.y + grab.dy); }
}
function onUp() {
  const g = grab; grab = null; const now = performance.now(), q = trail.filter((k) => now - k.t < 110), a = q[0], b = q[q.length - 1]; let vx = 0, vy = 0;
  if (q.length > 1 && b.t - a.t > 8) { vx = (b.x - a.x) / (b.t - a.t) * 1000; vy = (b.y - a.y) / (b.t - a.t) * 1000; }
  if (g.cau) { cau.up(); return; }
  if (g.tay) { ban.up(); return; }
  if (g.choi) { choi.up(g, vx, vy); return; }
  if (g.nha) { nha.up(g); return; }
  if (g.vuon) { vuon.up(g); return; }
  if (g.juke) { if (g.moved) juke.toss(vx, vy); else juke.click(); return; }
  if (g.tea) { if (tea.held === g.item) tea.drop(g.item); return; }
  if (g.item) { const i = g.item; if (food.held === i) { food.held = null; i.vx = clampTo(vx, -1800, 1800); i.vy = clampTo(vy, -1800, 1800); i.toss = 1.4; i.move = 'arc'; i.t = Math.min(i.t, i.life - 3); } return; }
  g.pet.lastTouch = T; g.pet.pat.n = 0; if (g.moved) g.pet.letGo(vx, vy); else g.pet.click(g.sx, g.sy); guide.did(g.moved ? 'drag' : 'click', g.pet);
}
// Các vùng cần nhận chuột; cửa sổ nhỏ của tiến trình chính sẽ nhảy tới vùng đang nằm dưới con trỏ
function sendBoxes() {
  if (vangMat) { chibi.box({ boxes: nho.el ? [elBox(nho.el).map(Math.round)] : [], held: -1, aim: -1, perch: [], focus: 0, food: false, dang: [] }); return; }
  if (!pets.length) return; const boxes = [], r = (b) => b.map(Math.round); let held = -1; if (nho.el) boxes.push(r(elBox(nho.el))); if (grab && grab.nha) { held = boxes.length; boxes.push(r([mouse.x - 30, mouse.y - 30, mouse.x + 30, mouse.y + 30])); } for (const b of nha.boxes()) boxes.push(r(b)); if (grab && grab.choi) held = boxes.length; if (grab && grab.bong) boxes.push(r([mouse.x - 30, mouse.y - 30, mouse.x + 30, mouse.y + 30])); for (const b of choi.boxes()) boxes.push(r(b)); for (const b of ban.boxes()) boxes.push(r(b)); if (grab && grab.vuon) held = boxes.length; for (const b of vuon.boxes()) boxes.push(r(b));
  if (playing()) { const h = $('hudx').getBoundingClientRect(); boxes.push(r([h.left - 6, h.top - 6, h.right + 6, h.bottom + 6])); }
  if (cards.on) boxes.push(r(cards.rect));
  let aim = -1; if (gun.on) { aim = boxes.length; boxes.push(r(gun.rect)); }
  if (cau.on) { aim = boxes.length; if (grab && grab.cau) held = boxes.length; boxes.push(r(cau.rect)); }
  if (food.on) { for (const i of [...food.items].reverse()) { if (grab && grab.item === i) held = boxes.length; const s = i.size * 0.62; boxes.push(r([i.x - s, i.y - s, i.x + s, i.y + s])); } }
  if (tea.on) for (const i of tea.items) { if (grab && grab.item === i) held = boxes.length; const s = i.size * 0.62; boxes.push(r([i.x - s, i.y - s, i.x + s, i.y + s])); }
  if (juke.on) { if (grab && grab.juke) held = boxes.length; boxes.push(r(juke.box())); } // hộp nhạc nằm trước NPC nên được ưu tiên
  for (const b of thucung.boxes()) boxes.push(r(b));
  for (const p of [...pets].reverse()) { if (['hang', 'hunt', 'away', 'gather', 'card', 'duel', 'cau'].includes(p.state)) continue; /* đang đuổi hoặc bám chuột thì không chắn cú bấm của người dùng */ if (grab && (grab.pet === p || grab.tay === p)) held = boxes.length; boxes.push(r(p.box())); }
  for (const b of vuon.boxes(true)) boxes.push(r(b)); // thân cây xếp sau cùng để không giành cú bấm vào NPC
  for (const b of nha.boxes(true)) boxes.push(r(b));
  chibi.box({ boxes, held, aim, perch: pets.map((p) => p.perch).filter(Boolean), focus: focus.on ? Math.ceil(focus.left) : 0, food: food.on, dang: [sky.on, fest.on && fest.id, duo.now && duo.now.name, ban.now && 'ban_' + ban.now.kind, vuon.d && vuon.d.hien && 'vuon'].filter(Boolean) });
}
function setWorld(w) {
  Object.assign(world, w);
}
chibi.onWorld(setWorld);
chibi.onPerch((list) => { // cửa sổ đang đứng bị kéo đi: mang nhân vật theo
  for (const m of list) { const w = world.wins.find((k) => k.id === m.id); if (!w) continue; const dx = m.x - w.x, dy = m.y - w.y; if (!dx && !dy) continue;
    for (const p of pets) if (p.perch === m.id && !BUSY.slice(0, 4).includes(p.state)) { p.x += dx; p.target += dx; p.swing = clampTo(p.swing + dx * 0.2, -20, 20); }
    w.x = m.x; w.y = m.y; w.segs = w.segs.map(([a, b]) => [a + dx, b + dx]); }
});

/* ---------- Nhắc nhở ---------- */
let lastHour = new Date().getHours(), lastRemind = Date.now();
setInterval(() => {
  const p = pets[0]; if (!p || vangMat || BUSY.includes(p.state) || playing() || fest.on) return; const h = new Date().getHours();
  if (h !== lastHour) { lastHour = h; if (cfg.baoGio && !focus.on && !world.full) { p.tell('happy', 2.5, 'gio', { gio: h }); return; } }
  if (cfg.nhacNghiMoiPhut > 0 && !focus.on && !world.full && Date.now() - lastRemind > cfg.nhacNghiMoiPhut * 60000) { lastRemind = Date.now(); p.tell('happy', 3, 'nhac'); }
}, 5000);

/* ---------- Khởi động ---------- */
function onAct(name, arg) {
  if (!pets.length || vangMat) return; if (name === 'nhac') { juke.toggle(); return; }
  if (name === 'vuon') { vuon.bat(); return; }
  if (name === 'tui') { choi.bat(); return; }
  if (name === 'nha') { nha.bat(); return; }
  if (!['voice', 'cheese', 'fest'].includes(name)) for (const p of pets) p.stay = null; // lệnh mới thay lệnh cũ
  if (name === 'ban') { if (ban.now && ban.now.kind === arg) ban.end(true); else ban.start(arg); return; }
  if (name === 'dan') { guide.stop(); guide.start(); return; }
  if (name === 'voice') { pets[0].say('cham', {}, true, true); return; }
  if (name === 'food') { food.start(); return; }
  if (name === 'tag') { tag.start(); return; }
  if (name === 'stars') { stars.start(); return; }
  if (name === 'fest') { if (fest.on && fest.id === arg) { fest.stop(); return; } // bấm lần nữa thì tắt
    fest.show(arg, true); return; }
  if (name === 'cheese') { const p = pets[0]; if (!playing() && !focus.on && !fest.on && !p.script && CALM.includes(p.state)) { p.tell('happy', 2.5, 'chupanh'); } return; }
  if (name === 'cau') { cau.start(); return; }
  if (name === 'gun') { gun.start(); return; }
  if (name === 'cards') { cards.start(arg); return; }
  if (name === 'focus') { focus.start(clampTo(+arg || 25, 0.05, 180)); return; }
  if (name === 'unfocus') { focus.stop(false); return; }
  if (name === 'goive') { if (playing()) stopGames(); if (duo.now) duo.now.cancel(); pets.forEach((p, i) => { if (grab && grab.pet === p) return; p.y = p.H * 1.2; p.home(innerWidth / 2 + (i - (pets.length - 1) / 2) * p.H * 0.95); }); return; }
  if (name === 'troi') { if (sky.on === arg) { sky.stop(); return; } if (TROI[arg]) { if (playing()) stopGames(); if (duo.now) duo.now.cancel(); sky.start(arg, true); } return; }
  if (name === 'vo' && arg && arg.mac) { if (duo.now && duo.now.name === 'vo_' + arg.id) { duo.now.cancel(); return; } if (dienVo(arg.id, arg.mac)) { duo.nextPlay = T + 300; chibi.task('ru', 1); } return; }
  if (name === 'vo') { if (duo.now && duo.now.name.startsWith('vo_')) { duo.now.cancel(); return; } const r = findPlay(); if (r && startPlay(r)) { duo.nextPlay = T + 300; chibi.task('ru', 1); } return; }
  if (name === 'duo') { if (duo.now && duo.now.name === arg) { duo.now.cancel(); return; } if (arg === 'tea') tea.many = true; if (duo.play(arg)) chibi.task('ru', 1); return; }
  if (name === 'dance') chibi.task('mua', 1); stopGames(); for (const p of pets) p.act(name);
}
let vangMat = false; // đang chơi ở cửa sổ riêng: cả nhóm vào sân khấu hết, bên ngoài không còn ai
function diVang(v) {
  if (v === vangMat) return; if (v) { stopGames(); if (grab) grab = null; for (const p of pets) { p.interrupt(); p.trip = null; p.dropGift(); p.hush(); p.bubble.classList.remove('on'); p.stay = null; if (!BUSY.includes(p.state)) p.set('idle', 1); emit('dust', 9, p.x, p.y - p.H * 0.35, p.H * 0.3); } }
  if (v) { choi.dong(); choi.xoaRu(); nha.dong(); nha.xong(); } vangMat = v; document.body.classList.toggle('vang', v); if (!v) { for (const p of pets) { if (['away', 'stroll', 'hunt', 'hang', 'drag'].includes(p.state)) { p.set('idle'); p.home(clampTo(p.x, p.H, innerWidth - p.H)); } emit('dust', 9, p.x, p.y - p.H * 0.35, p.H * 0.3); if (!BUSY.includes(p.state)) p.set('happy', 1.8); p.lastTouch = T; } duo.next = T + 20; }
}
let stepAll = () => {};
(async () => {
  ITEMS.nap(await chibi.fits()); const data = await chibi.load(); cfg = data.cfg; fest.done = data.le || {}; texts = data.texts; food.best = data.best || 0; cau.so = data.ca || {}; cau.best = data.trum || 0; choi.ky = data.bong || 0; gun.qua = data.sung || [0, 0]; if (data.tally) Object.assign(tag.tally, data.tally); Object.assign(world, data.world || {});
  sounds = data.sounds.map((s) => ({ ...s, event: eventOf(s.name) }));
  const born = async (c) => {
    const art = c.id === 'lunette' ? createLunette() : c.id === 'mai' ? createMai() : c.id === 'linhnhi' || !c.images.length ? createLinhNhi() : await createImageArt(c.images) || createLinhNhi();
    const p = new Pet(c.id, c.label, art); p.pts = c.pts || 0; p.dress(c.wear || {}); return p;
  };
  for (const [i, c] of data.chars.entries()) { const p = await born(c); p.x = innerWidth * (0.74 - i * 0.17); p.y = innerHeight * 0.55 - i * 90; pets.push(p); }
  let queue = Promise.resolve();
  chibi.onCast((ids) => { queue = queue.then(async () => { // thả thêm / cho về
    for (const p of pets.filter((k) => !ids.includes(k.id))) { p.interrupt(); if (grab && grab.pet === p) grab = null; pets.splice(pets.indexOf(p), 1); emit('dust', 9, p.x, p.y - p.H * 0.3, p.H * 0.3); p.remove(); }
    for (const id of ids) if (!pets.some((k) => k.id === id)) {
      const p = await born(await chibi.char(id)); p.x = clampTo(pets[0].x + (pets[0].x > innerWidth / 2 ? -1 : 1) * rand(260, 460), p.half, innerWidth - p.half); p.y = -10; pets.push(p); if (focus.on || playing()) p.greeted = true;
      setTimeout(() => { if (!pets.includes(p)) return; const o = pets.find((k) => k !== p && !k.perch && duo.free(k)); if (o && p.perch === o.perch && !BUSY.includes(p.state) && !focus.on && !playing()) duo.play('welcome', [o, p]); }, 5200);
    }
  }).catch((e) => console.error(e)); });
  chibi.onConfig((c) => { cfg = c; if (c.thoiTiet === false && sky.on && !sky.forced) sky.stop(); for (const p of pets) { p.art.setHeight(p.H); if (p.audio) p.audio.volume = c.amLuong; p.voice.volume(c.amLuong); if (c.giong === 'tat') p.hush(); if (!c.cuaSo && p.perch) p.drop(); } });
  sky.know(data.troi); chibi.onTroi((t) => sky.know(t));
  chibi.onAct(onAct); chibi.onMusic((c, v) => juke.command(c, v));
  chibi.onDay(() => { const p = pets[0]; if (!p || !p.greeted || fest.on || playing() || focus.on || world.full || world.busy || p.script || p.talking() || !CALM.includes(p.state)) return; chibi.task('bao'); p.tell('happy', 3, 'nhiemvu'); });
  chibi.onWear((id, w, slot) => { const p = pets.find((k) => k.id === id); if (p && p.art.wear) { const old = p.suit; p.dress(w); if (p.suit && p.suit !== old && !playing() && !focus.on && !fest.on && !BUSY.includes(p.state) && !p.trip) { p.interrupt(); p.stay = null; p.set('happy', 1.6); setTimeout(() => { if (pets.includes(p) && p.suit && !playing() && !focus.on && !BUSY.includes(p.state)) { const r = findPlay(p) || findPlay(pets.find((k) => k !== p && playOf(k, p))); if (r && startPlay(r)) { duo.nextPlay = T + 300; return; } p.interrupt(); p.perform(p.suit.id); } }, 1300); return; } if (ITEMS.WEAR[w[slot]] && !playing() && !focus.on && !BUSY.includes(p.state) && !p.trip) { p.tell('happy', 2, 'macdo', { mon: ITEMS.WEAR[w[slot]].name }); } } });
  chibi.onMenu(() => { ban.target = petAt(mouse.x, mouse.y) || null; guide.did('menu'); }); nho.add(data.nho || []); chibi.onNho((l) => nho.add(l)); deY.start(data.vang); if (data.vuon) vuon.nap(data.vuon); if (data.nha) nha.nap(data.nha); chibi.onVang(diVang); if (data.choi) setTimeout(() => diVang(true), 300); if (data.moi) guide.start();
  if (data.error) setTimeout(() => { if (pets[0]) pets[0].speak('File loi-thoai.json bị gõ sai chỗ nào đó, tạm dùng lời mặc định nha!', 'noi'); }, 7000);
  stepAll = (dt) => {
    if (vangMat) { nho.step(); vuon.step(dt); return; }
    T += dt; stepFx(dt); if (performance.now() - (mouse.ms || 0) > 80) mouse.vx = mouse.vy = 0;
    focus.step(); food.step(dt); tag.step(dt); stars.step(dt); cards.step(dt); gun.step(dt); cau.step(dt); fest.step(dt); juke.step(dt); stepToast(); duo.step(); tea.step(dt); sky.step(dt); guide.step(); ban.step(dt); choi.step(dt); nha.step(dt); thucung.step(dt); nho.step(); deY.step(); vuon.step(dt);
    for (const p of pets) { if (p.state === 'drag' && !(grab && grab.pet === p)) { p.vx = p.vy = 0; p.set('fall'); } p.step(dt); p.rescue(dt); }
    collide(); for (const p of pets) p.draw();
  };
  let prev = performance.now();
  const frame = (now) => { const dt = clampTo((now - prev) / 1000, 0, 0.05); prev = now; try { stepAll(dt); sendBoxes(); } catch (e) { console.error(e); } };
  const loop = (now) => { requestAnimationFrame(loop); frame(now); }; requestAnimationFrame(loop);
  setInterval(() => { const now = performance.now(); if (now - prev > 250) frame(now); }, 50); // trình duyệt ngừng cấp khung thì tự chạy
})();
