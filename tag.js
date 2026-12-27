// Mini game đuổi bắt: NPC đuổi theo con trỏ khắp màn hình. Né được 30 giây thì người chơi thắng.
const TAG_TIME = 30;
const tag = {
  on: false, phase: '', left: 0, count: 0, out: 0, tally: { ban: 0, npc: 0 }, doneTill: 0,
  start() {
    if (this.on) return; stopGames();
    Object.assign(this, { on: true, phase: 'count', count: 3.6, left: TAG_TIME, out: 0 });
    $('hud').classList.add('on'); for (const p of pets) { p.interrupt(); p.chaseEnd = 0; if (!BUSY.includes(p.state)) p.set('aim'); }
    pets[0].say('duoibatdau');
  },
  inside: () => mouse.x >= 0 && mouse.x <= innerWidth && mouse.y >= 0 && mouse.y <= innerHeight,
  // tốc độ tăng dần theo thời gian; càng đông NPC thì mỗi NPC chậm hơn một chút
  speed() { const k = 1 - this.left / TAG_TIME; return (300 + 300 * k) * clampTo(innerWidth / 1500, 0.8, 1.7) * [1, 1.62, 0.94, 0.6, 0.44][pets.length]; },
  agile: () => [1, 2.1, 1.15, 1, 0.9][pets.length] || 1, // ít NPC thì bẻ lái khéo và lao thường xuyên hơn
  step(dt) {
    if (!this.on) { if (this.doneTill && T > this.doneTill) { this.doneTill = 0; if (!playing()) $('hud').classList.remove('on'); } return; }
    const h = $('hud').children, big = $('big');
    if (this.phase === 'count') {
      this.count -= dt; const n = Math.ceil(this.count - 0.6); big.textContent = n > 0 ? n : 'Chạy!'; big.classList.add('on');
      h[0].textContent = TAG_TIME + 's'; h[1].textContent = 'Chuẩn bị'; h[2].textContent = 'Né con trỏ khỏi NPC!';
      for (const p of pets) if (['idle', 'walk', 'happy'].includes(p.state)) p.set('aim'); else if (p.state === 'aim') p.until = Infinity;
      if (this.count <= 0) { this.phase = 'run'; big.classList.remove('on'); for (const p of pets) if (!['drag', 'splat', 'fly', 'fall'].includes(p.state)) p.startHunt(Infinity, true); }
      return;
    }
    for (const p of pets) if (['idle', 'walk', 'sit', 'happy', 'kneel', 'aim', 'ledge'].includes(p.state)) p.startHunt(Infinity, true); // NPC mới thả vào hoặc vừa đứng dậy
    if (!this.inside()) { // trốn ra taskbar hoặc màn hình khác thì đồng hồ dừng
      this.out += dt; h[2].textContent = 'Quay lại màn hình chính nào!'; if (this.out > 12) this.stop(); return;
    }
    this.out = 0; this.left -= dt; h[0].textContent = Math.ceil(this.left) + 's'; h[1].textContent = `Bạn ${this.tally.ban} : ${this.tally.npc} NPC`; h[2].textContent = this.left < 10 ? 'Sắp thắng rồi!' : 'Né đi!';
    if (this.left <= 0) this.finish(null);
  },
  finish(catcher) {
    if (!this.on) return; const win = !catcher, lasted = TAG_TIME - Math.max(0, this.left); this.on = false;
    this.tally[win ? 'ban' : 'npc']++; chibi.tally({ ...this.tally }); chibi.task('duoi', 1); chibi.task('van', 'duoi');
    const pts = win ? 8 : 2 + Math.floor(lasted / 6), h = $('hud').children;
    h[0].textContent = win ? 'Bạn thắng!' : `${catcher.label} thắng!`; h[1].textContent = `+${pts} ♥  +${win ? 10 : 3} ★`; wallet(win ? 10 : 3); if (win) { chibi.stat('duoi_thang', 1); if (pets.length > 1) chibi.stat('duoi_dong', 1); } h[2].textContent = `Bạn ${this.tally.ban} : ${this.tally.npc} NPC`; this.doneTill = T + 5;
    for (const p of pets) {
      if (p === catcher) { p.set('hang', 2.6); p.say('duoithang'); emit('heart', 6, mouse.x, mouse.y, 26); emit('star', 6, mouse.x, mouse.y, 40); p.after = 'dance'; }
      else if (['hunt', 'aim'].includes(p.state)) p.floatDown(win ? 'tired' : 'happy');
      p.gain(pts, p !== catcher);
    }
    if (win) { const p = pets[0]; setTimeout(() => { if (pets.includes(p)) p.say('duoithua'); }, 500); }
  },
  stop() { if (!this.on) return; this.on = false; $('big').classList.remove('on'); $('hud').classList.remove('on'); for (const p of pets) if (['hunt', 'aim'].includes(p.state)) p.floatDown('idle'); }
};
