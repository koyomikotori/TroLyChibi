// Bảng chọn bài của hộp nhạc
const $ = (id) => document.getElementById(id), MODES = [['ke', 'Lần lượt', 'M4 7h13l-3-3M4 17h13l-3 3'], ['mot', 'Lặp 1 bài', 'M5 11a6 6 0 0 1 6-5h7l-3-3M19 13a6 6 0 0 1-6 5H6l3 3'], ['tron', 'Ngẫu nhiên', 'M3 7h4l9 10h5l-3-3M3 17h4l3-3M14 9l2-2h5l-3-3']];
let D = { songs: [], am: 0.6, lap: 'ke' }, S = {}, seeking = false;
const mm = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, fill = (e) => e.style.setProperty('--v', (e.value - e.min) / (e.max - e.min) * 100 + '%');
function mark() { for (const b of $('list').querySelectorAll('button')) { const on = b.dataset.id === S.id; b.classList.toggle('on', on); b.firstChild.textContent = on ? (S.play ? '♪' : '‖') : b.dataset.n; } }
function list() {
  const keep = $('list').scrollTop; if (!D.songs.length) { const e = document.createElement('div'); e.className = 'none'; e.textContent = 'Chưa có bài nào. Bấm “Mở thư mục nhạc” rồi bỏ file mp3 vào, bài sẽ hiện ra ở đây.'; $('list').replaceChildren(e); }
  else $('list').replaceChildren(...D.songs.map((s, i) => { const b = document.createElement('button'), n = document.createElement('i'), t = document.createElement('span'); b.dataset.id = s.id; b.dataset.n = i + 1; b.title = s.name; t.textContent = s.name; if (s.dir) { const m = document.createElement('small'); m.textContent = s.dir; t.append(m); } b.append(n, t); b.onclick = () => chibiNhac.send(S.id === s.id ? 'phat' : 'bai', s.id); return b; }));
  const m = MODES.find((k) => k[0] === D.lap) || MODES[0]; $('mode').innerHTML = `<svg viewBox="0 0 24 24"><path d="${m[2]}"/></svg>`; $('mode').append(m[1]); $('mode').title = 'Hết bài thì làm gì'; $('vol').value = Math.round(D.am * 100); fill($('vol')); mark(); $('list').scrollTop = keep;
}
function state() {
  $('name').textContent = S.name || (D.songs.length ? 'Chọn một bài để nghe' : 'Chưa có bài nào'); $('err').textContent = S.err || ''; $('play').innerHTML = `<svg viewBox="0 0 24 24"><path d="${S.play ? 'M8 5v14M16 5v14' : 'M8 5v14l11-7z'}" ${S.play ? 'stroke-width="4.500"' : ''}/></svg>`; $('play').disabled = !D.songs.length;
  $('t').textContent = mm(S.t || 0); $('d').textContent = mm(S.dur || 0); if (!seeking) { $('seek').value = S.dur ? S.t / S.dur * 1000 : 0; fill($('seek')); } mark();
}
chibiNhac.onList((d) => { D = d; list(); state(); }); chibiNhac.onState((s) => { S = s; state(); });
$('x').onclick = () => chibiNhac.send('dong'); $('dir').onclick = () => chibiNhac.send('thumuc'); $('off').onclick = () => chibiNhac.send('cat'); $('play').onclick = () => chibiNhac.send('phat'); $('prev').onclick = () => chibiNhac.send('truoc'); $('next').onclick = () => chibiNhac.send('ke');
$('mode').onclick = () => { D.lap = MODES[(MODES.findIndex((k) => k[0] === D.lap) + 1) % 3][0]; chibiNhac.send('lap', D.lap); list(); }; $('vol').oninput = () => { D.am = $('vol').value / 100; fill($('vol')); chibiNhac.send('am', D.am); };
$('seek').oninput = () => { seeking = true; fill($('seek')); $('t').textContent = mm($('seek').value / 1000 * (S.dur || 0)); }; $('seek').onchange = () => { chibiNhac.send('tua', $('seek').value / 1000); setTimeout(() => { seeking = false; }, 300); };
addEventListener('keydown', (e) => { if (e.key === 'Escape') chibiNhac.send('dong'); });
