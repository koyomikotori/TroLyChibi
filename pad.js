let held = false;
chibi.onCur((on) => document.body.classList.toggle('gun', on));
const up = () => { if (held) { held = false; document.body.classList.remove('held'); chibi.pad('up'); } };
addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  held = true; document.body.classList.add('held');
  try { document.body.setPointerCapture(e.pointerId); } catch {} // vẫn nhận sự kiện khi chuột ra khỏi cửa sổ nhỏ
  chibi.pad('down');
});
addEventListener('pointerup', (e) => { if (e.button === 0) up(); });
addEventListener('pointercancel', up);
addEventListener('pointermove', (e) => { if (held && !(e.buttons & 1)) up(); });
addEventListener('dblclick', () => chibi.pad('dbl'));
addEventListener('contextmenu', (e) => { e.preventDefault(); up(); chibi.pad('menu'); });
addEventListener('dragstart', (e) => e.preventDefault());
