// Màn chào lần đầu: chỉ ba thao tác chính, làm tới đâu qua bước tới đó. Không bấm gì thì tự qua, không chặn việc khác.
const CHUOT = (left, right, move) => `<svg viewBox="0 0 48 48" width="44" height="44" stroke="#33304a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"><g class="${move ? 'keo' : 'nhan'}"><rect x="12" y="6" width="24" height="34" rx="12" fill="#fff"/><path d="M12 20 V18 A12 12 0 0 1 24 6 V20Z" fill="${left ? '#ff8f7a' : '#fff'}"/><path d="M36 20 V18 A12 12 0 0 0 24 6 V20Z" fill="${right ? '#ff8f7a' : '#fff'}"/><path d="M12 20 H36"/></g></svg>`;
const DAN = [
  { say: 'dan1', text: 'Bấm chuột trái vào mình', art: CHUOT(1, 0), done: 'click' },
  { say: 'dan2', text: 'Giữ chuột trái, kéo mình lên rồi thả', art: CHUOT(1, 0, 1), done: 'drag' },
  { say: 'dan3', text: 'Bấm chuột phải vào mình để mở menu', art: CHUOT(0, 1), done: 'menu' }
];
const guide = {
  on: false, i: 0, el: null, wait: 0,
  start() { if (this.on || !pets.length) return; this.on = true; this.i = -1; this.wait = T; this.next = 0; const e = this.el = document.createElement('div'); e.id = 'dan'; document.body.append(e); },
  show(i) { this.i = i; this.next = 0; this.till = T + 40; const s = DAN[i], p = pets[0]; if (!s) { this.finish(); return; } this.el.innerHTML = `${s.art}<div><small></small><b></b></div>`; this.el.querySelector('small').textContent = `${i + 1}/${DAN.length}`; this.el.querySelector('b').textContent = s.text; this.el.classList.add('on'); p.tell('happy', 2, s.say); },
  did(what, p) { if (!this.on || this.next || !DAN[this.i] || DAN[this.i].done !== what || (p && p !== pets[0])) return; this.el.classList.remove('on'); this.next = T + (what === 'drag' ? 3.2 : 2.6); emit('star', 7, pets[0].x, pets[0].y - pets[0].H * 0.7, pets[0].H * 0.4); },
  finish() { const p = pets[0]; this.stop(); if (p) p.tell('happy', 3, 'dan4'); chibi.guided(); },
  stop() { this.on = false; if (this.el) this.el.remove(); this.el = null; },
  step() {
    if (!this.on) return; const p = pets[0]; if (!p) { this.stop(); return; }
    if (this.i < 0) { if (p.greeted && T > this.wait + 4.5 && !playing() && CALM.includes(p.state)) this.show(0); return; }
    const busy = playing() || focus.on || p.state === 'away'; this.el.style.visibility = busy ? 'hidden' : ''; if (busy) { this.till = Math.max(this.till, T + 12); return; } p.nextTrip = Math.max(p.nextTrip, T + 60);
    if (this.next ? T > this.next && !['drag', 'fly', 'fall', 'getup', 'splat'].includes(p.state) : T > this.till) { this.show(this.i + 1); if (!this.on) return; }
    const w = this.el.offsetWidth, right = p.x + p.half + w + 16 < innerWidth, x = right ? p.x + p.half + 4 : p.x - p.half - w - 4; this.el.style.transform = `translate(${clampTo(x, 4, innerWidth - w - 4)}px, ${clampTo(p.y - p.H * 0.62, 4, innerHeight - 70)}px)`;
  }
};
