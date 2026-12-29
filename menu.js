const $ = (id) => document.getElementById(id);
const ICON = {
  jump: '<path d="M12 15V3m0 0L7.500 7.500M12 3l4.500 4.500M5 20q7-4 14 0"/>',
  dance: '<path d="M9 17V5l10-2v12"/><circle cx="6.500" cy="17" r="2.500"/><circle cx="16.500" cy="15" r="2.500"/>',
  happy: '<path d="M8 12V6.500a1.500 1.500 0 013 0V11m0-1V4.500a1.500 1.500 0 013 0V11m0-4.500a1.500 1.500 0 013 0V14a7 7 0 01-7 7c-3 0-4-1.500-6-5l-1-2a1.500 1.500 0 012.500-1.500L8 14"/><path d="M19.500 3q2 1.500 2 4"/>',
  stretch: '<circle cx="12" cy="7" r="2.500"/><path d="M5 3l5 8v5l-2 5M19 3l-5 8v5l2 5"/>',
  sit: '<path d="M4 13h16v4H4zM6 17v4m12-4v4M7 13V8q5-4 10 0v5"/>',
  sleep: '<path d="M20 14A8.500 8.500 0 119.500 4 7 7 0 0020 14zM15 4h5l-5 5h5"/>'
};
ICON.food = '<path d="M4 11h16q0 8-8 8t-8-8zM8 7q-1.500-2 0-4m4 4q-1.500-2 0-4m4 4q-1.500-2 0-4"/>';
ICON.tag = '<path d="M5 3l6 15 2.300-6.200L19.500 9.500zM15 15l5 5"/>';
ICON.stars = '<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>';
ICON.cards = '<rect x="3" y="6" width="11" height="15" rx="2"/><path d="M10 3h8a2 2 0 012 2v11M8.500 11v5M6 13.500h5"/>';
ICON.gun = '<path d="M3 7h17v5H11l-1 3H8l-1.500 5H3l2-8H3zM11 12v2.500h3.500"/>';
let dressing = null, slot = 'dau', pickLv = false;
const LEVELS = [['Mới quen', 0], ['Quen biết', 40], ['Bạn bè', 120], ['Thân thiết', 280], ['Tri kỷ', 600]];
ICON.rieng = '<path d="M12 20L3 11a12 12 0 0 1 18 0zM12 20L8 8M12 20l4-12"/>';
const ACTS = [['jump', 'Nhảy lên'], ['dance', 'Nhảy múa'], ['happy', 'Vẫy tay'], ['stretch', 'Vươn vai'], ['sit', 'Ngồi'], ['sleep', 'Ngủ']];
const RANGES = [['amLuong', 'Âm lượng', 0, 1, 0.05, (v) => Math.round(v * 100) + '%'], ['chieuCao', 'Kích thước', 120, 420, 10, (v) => v + ' px'], ['tocDo', 'Tốc độ đi', 20, 200, 5, (v) => v]];
let D = null, tab = 'play';
const set = (key, value) => { D.cfg[key] = value; chibiMenu.send('set', { key, value }); };
const el = (tag, attrs, html) => { const e = document.createElement(tag); for (const k in attrs) k === 'on' ? e.addEventListener(k === 'on' ? attrs.on[0] : k, attrs.on[1]) : e.setAttribute(k, attrs[k]); if (html !== undefined) e.innerHTML = html; return e; };
const text = (e, s) => { e.textContent = s; return e; };

function showTab(t) {
  tab = t;
  for (const id of ['play', 'who', 'shop', 'col', 'set']) $(id).hidden = id !== t;
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === t));
  size();
}
const size = () => chibiMenu.send('size', Math.ceil($('panel').offsetHeight + 28));
function seg(id, key, opts, after) {
  $(id).replaceChildren(...opts.map(([v, label]) => text(el('button', { 'aria-pressed': D.cfg[key] === v, on: ['click', () => { set(key, v); seg(id, key, opts, after); if (after) after(v); }] }), label)));
}
const dang = (id) => (D.dang && D.dang.includes(id) ? { 'aria-pressed': true, title: 'Đang diễn ra, bấm lần nữa để dừng' } : {});
let noiGo = '', noiMsg = '', noiL = null; // ô gõ tên thành phố
function renderNoi() {
  const box = $('noi'), n = D.noi || {}, o = n.noiO, out = [];
  if (o) {
    const row = el('div', { class: 'bday' }); row.append(text(el('span', {}), n.troi ? `${o.ten}: ${n.troi.do}°C, ${n.troi.ta}` : n.loi ? `${o.ten}: chưa hỏi được, tạm chọn ngẫu nhiên` : D.cfg.thoiTiet ? `${o.ten}: đang hỏi…` : `${o.ten}: đang tắt thời tiết`), text(el('button', { on: ['click', () => { noiL = null; noiMsg = noiGo = ''; D.noi = {}; set('noiO', null); renderNoi(); size(); }] }), 'Bỏ')); out.push(row, text(el('p', { class: 'hint' }), 'Nguồn: Open-Meteo.com (CC BY 4.0), 30 phút cập nhật một lần.'));
  } else {
    const f = el('form', { class: 'bday noi' }), i = el('input', { type: 'text', maxlength: 60, placeholder: 'Tên thành phố', 'aria-label': 'Thành phố của bạn' }); i.value = noiGo; i.oninput = () => { noiGo = i.value; };
    f.append(i, text(el('button', { type: 'submit' }), 'Tìm')); f.onsubmit = (e) => { e.preventDefault(); noiGo = i.value.trim(); if (noiGo.length < 2) return; noiL = null; noiMsg = 'Đang tìm…'; chibiMenu.send('timnoi', noiGo); renderNoi(); size(); }; out.push(f);
    if (noiL) out.push(Object.assign(el('div', { class: 'chips small' }), { id: 'noil' })), out[1].append(...noiL.map((k) => text(el('button', { on: ['click', () => { noiL = null; noiMsg = noiGo = ''; D.noi = { noiO: k }; set('noiO', k); renderNoi(); size(); }] }), k.phu ? `${k.ten} (${k.phu})` : k.ten)));
    out.push(text(el('p', { class: 'hint' }), noiMsg || 'Chọn thành phố để mưa, tuyết theo thời tiết thật. Chỉ khi đó ứng dụng mới dùng mạng.'));
  }
  box.replaceChildren(...out);
}
chibiMenu.onTroi((n) => { if (!D || noiL || document.activeElement === $('noi').querySelector('input')) return; D.noi = n; renderNoi(); size(); });
chibiMenu.onNoi((r) => { if (r.q !== noiGo) return; noiL = r.l && r.l.length ? r.l : null; noiMsg = r.loi ? 'Không kết nối được mạng. Thử lại sau nhé.' : noiL ? 'Bấm vào nơi của bạn.' : 'Không thấy nơi này. Thử gõ không dấu hoặc tên thành phố lớn gần đó.'; renderNoi(); size(); });
{ // giấy nhớ
  const MOC = [[5, '5 phút nữa'], [10, '10 phút nữa'], [15, '15 phút nữa'], [30, '30 phút nữa'], [60, '1 tiếng nữa'], [120, '2 tiếng nữa'], [0, 'Vào lúc…']], hm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  $('nhot').replaceChildren(...MOC.map(([v, l]) => text(el('option', { value: v }), l))); $('nhot').value = 15; $('nhot').onchange = () => { const o = $('nhot').value === '0'; $('nhog').hidden = !o; if (o && !$('nhog').value) $('nhog').value = hm(new Date(Date.now() + 3600000)); size(); };
  $('nhof').onsubmit = (e) => { e.preventDefault(); const chu = $('nhoc').value.trim(); if (!chu) { $('nhoc').focus(); return; } let luc = Date.now() + $('nhot').value * 60000; if ($('nhot').value === '0') { const m = /^(\d\d):(\d\d)/.exec($('nhog').value); if (!m) { $('nhog').focus(); return; } const d = new Date(); d.setHours(+m[1], +m[2], 0, 0); if (d <= Date.now()) d.setDate(d.getDate() + 1); luc = +d; } $('nhoc').value = ''; chibiMenu.send('nho', { chu, luc }); };
  window.renderNho = () => { const l = D.dan || [], full = l.length >= 12; $('nhof').querySelector('button').disabled = full; $('nhol').replaceChildren(...l.map((k) => { const d = new Date(k.luc), r = el('div', { class: 'bday' }), s = el('span', {}, '<b></b> '); s.firstChild.textContent = d.toDateString() === new Date().toDateString() ? hm(d) : `${hm(d)} ngày ${d.getDate()}/${d.getMonth() + 1}`; s.append(k.chu); r.append(s, text(el('button', { on: ['click', () => chibiMenu.send('nhobo', k.id)] }), 'Bỏ')); return r; }), ...(full ? [text(el('p', { class: 'hint' }), 'Đã đủ 12 tờ, bỏ bớt mới dặn thêm được.')] : [])); };
  chibiMenu.onNho((l) => { if (!D) return; D.dan = l; renderNho(); size(); });
}
function render() {
  renderNho(); $('vbbox').hidden = !D.chars.some((c) => !c.drawn && D.cast.includes(c.id)); /* NPC vẽ sẵn thì bấm thẳng vào tay; chỉ NPC bằng ảnh mới cần nút */ $('voiban').replaceChildren(...[['tay', 'Nắm tay'], ['dap', 'Đập tay'], ['oan', 'Oẳn tù tì']].map(([a, label]) => text(el('button', { ...dang('ban_' + a), on: ['click', () => chibiMenu.send('act', ['ban', a])] }), label)));
  const cur = D.chars.find((c) => c.id === D.cfg.nhanVat) || D.chars[0];
  $('name').textContent = cur.label;
  const pts = cur.pts, lv = LEVELS.reduce((k, l, i) => (pts >= l[1] ? i : k), 0), nx = LEVELS[lv + 1], from = LEVELS[lv][1];
  $('aff').innerHTML = `<b></b><span>${nx ? `${pts} / ${nx[1]} ♥` : `${pts} ♥`}</span><div class="bar"><i style="width:${nx ? (pts - from) / (nx[1] - from) * 100 : 100}%"></i></div>`; $('aff').firstChild.textContent = LEVELS[lv][0]; $('aff').title = 'Xem quà theo bậc thân thiết'; $('aff').onclick = () => { showTab('col'); $('col').scrollTop = 0; };
  $('feed').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON.food}</svg><span>Cho ăn</span>`; $('feed').onclick = () => chibiMenu.send('act', 'food');
  $('tag').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON.tag}</svg><span>Đuổi bắt</span>`; $('tag').onclick = () => chibiMenu.send('act', 'tag');
  $('stars').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON.stars}</svg><span>Hứng sao</span>`; $('stars').onclick = () => chibiMenu.send('act', 'stars');
  $('gun').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON.gun}</svg><span>Đấu súng</span>`; $('gun').onclick = () => chibiMenu.send('act', 'gun');
  $('cau').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21L17 3M17 3v9M14.500 14.500a2.500 2.500 0 1 0 5 0c0-1.500-1.200-2-2.500-2.500M4 12c2-2 4.500-2 6 0c-1.500 2-4 2-6 0zM4 12l-2-1.800v3.600z"/></svg><span>Câu cá</span>'; $('cau').onclick = () => chibiMenu.send('act', 'cau');
  $('photo').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/></svg><span>Chụp ảnh</span>`; $('photo').onclick = () => chibiMenu.send('act', 'photo');
  $('nhipb').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h5V5l6 7l-6 7v-4H4zM19 5v14"/></svg><span>Nhịp điệu</span>'; $('nhipb').onclick = () => chibiMenu.send('act', 'nhip');
  $('vuonb').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V11M12 13q-7 0-8-8q8 0 8 8q0-6 7-7q0 7-7 9M5 21h14"/></svg><span>Vườn cây</span>'; { const v = !!(D.vuon && D.vuon.hien); $('vuonb').setAttribute('aria-pressed', v); $('vuonb').title = v ? 'Cất vườn đi, cây vẫn lớn' : 'Mở vườn cây'; } $('vuonb').onclick = () => chibiMenu.send('act', 'vuon');
  $('nhab').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5M3 12h18v4H3zM5 16v4M19 16v4"/></svg><span>Đồ đặt</span>'; $('nhab').title = 'Mua ghế, võng, lều, bếp để bày trên thanh taskbar'; $('nhab').onclick = () => chibiMenu.send('act', 'nha');
  $('tuib').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2M9.500 14h5"/></svg><span>Túi đồ</span>'; $('tuib').title = 'Đưa đồ ăn, ném bóng, chải tóc cho NPC'; $('tuib').onclick = () => chibiMenu.send('act', 'tui');
  $('juke').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/></svg><span>Hộp nhạc</span>'; $('juke').onclick = () => chibiMenu.send('act', 'nhac');
  $('cards').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON.cards}</svg><span>Lật thẻ</span>`; $('cards').setAttribute('aria-expanded', pickLv); $('cards').onclick = () => { pickLv = !pickLv; $('lv').hidden = !pickLv; $('cards').setAttribute('aria-expanded', pickLv); size(); };
  $('lv').hidden = !pickLv; $('lv').replaceChildren(...[['de', 'Dễ'], ['tb', 'Trung Bình'], ['kho', 'Khó']].map(([v, label]) => text(el('button', { on: ['click', () => chibiMenu.send('act', ['cards', v])] }), label)));
  renderDay(); renderShop(); renderMarks();
  $('fh').textContent = D.focus ? `Đang tập trung, còn ${Math.ceil(D.focus / 60)} phút` : 'Cùng tập trung';
  $('focus').replaceChildren(...(D.focus ? [['unfocus', 0, 'Dừng lại']] : [['focus', 15, '15 phút'], ['focus', 25, '25 phút'], ['focus', 50, '50 phút']]).map(([a, v, label]) => text(el('button', { on: ['click', () => chibiMenu.send('act', [a, v])] }), label)));
  const mates = D.chars.filter((c) => c !== cur), on = D.cfg.banDongHanh, full = on.length >= 3;
  $('mates').replaceChildren(...mates.map((c) => text(el('button', { 'aria-pressed': on.includes(c.id), ...(full && !on.includes(c.id) ? { disabled: '' } : {}), on: ['click', () => { D.cfg.banDongHanh = on.includes(c.id) ? on.filter((k) => k !== c.id) : [...on, c.id]; chibiMenu.send('mate', c.id); render(); }] }), c.label)));
  $('duobox').hidden = !on.length;
  $('goive').replaceChildren(text(el('button', { on: ['click', () => chibiMenu.send('act', 'goive')] }), 'Gọi về giữa màn hình'));
  renderVo();
  $('duos').replaceChildren(...[['tea', 'Tiệc trà'], ['chat', 'Trò chuyện'], ['hifive', 'Đập tay'], ['dance', 'Cùng múa'], ['hug', 'Ôm'], ['tag', 'Đuổi bắt'], ['gift', 'Tặng quà'], ...(D.cast.length > 2 ? [['hopmat', 'Cả nhóm: Họp mặt'], ['tungcon', 'Cả nhóm: Tung còn'], ['lansong', 'Cả nhóm: Làn sóng']] : [])].map(([a, label]) => text(el('button', { ...dang(a), on: ['click', () => chibiMenu.send('act', ['duo', a])] }), label)));
  $('acts').replaceChildren(...ACTS.map((a) => (a[0] === 'stretch' && D.chars.some((c) => c.drawn && (c.bac >= 2 || ITEMS.setOf(c.wear)) && D.cast.includes(c.id)) ? ['rieng', 'Biểu diễn'] : a)).map(([id, label]) => el('button', { on: ['click', () => chibiMenu.send('act', id)] }, `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg><span>${label}</span>`)));
  $('chars').replaceChildren(...D.chars.map((c) => text(el('button', { 'aria-pressed': c === cur, title: c.label, on: ['click', () => { D.cfg.banDongHanh = D.cfg.banDongHanh.map((k) => (k === c.id ? D.cfg.nhanVat : k)); D.cfg.nhanVat = c.id; chibiMenu.send('char', c.id); render(); }] }), c.label)));
  seg('giong', 'giong', [['liulo', 'Kiểu Nhật'], ['liulo-viet', 'Kiểu Việt'], ['file', 'mp3'], ['tat', 'Tắt']], (v) => { if (v !== 'tat') chibiMenu.send('try'); });
  seg('nhac', 'nhacNghiMoiPhut', [[0, 'Tắt'], [30, '30 phút'], [45, '45 phút'], [60, '1 giờ']]);
  $('ranges').replaceChildren(...RANGES.map(([key, label, min, max, step, fmt]) => {
    const row = el('label', { class: 'row' }), out = el('output', {}), inp = el('input', { type: 'range', min, max, step });
    const paint = () => { out.textContent = fmt(+inp.value); inp.style.setProperty('--v', (inp.value - min) / (max - min) * 100 + '%'); };
    inp.value = D.cfg[key]; paint();
    inp.addEventListener('input', () => { set(key, +inp.value); paint(); });
    if (key === 'amLuong') inp.addEventListener('change', () => chibiMenu.send('try'));
    row.append(text(el('span', {}), label), inp, out); return row;
  }));
  const togs = [['dungYen', 'Đứng yên một chỗ'], ['baoGio', 'Báo khi sang giờ mới'], ['thoiTiet', 'Thỉnh thoảng có mưa, tuyết, lá rơi'], ['quanTam', 'Nhắc ngủ, báo pin yếu, rủ bạn chơi']];
  if (D.windows) togs.push(['cuaSo', 'Leo lên cửa sổ đang mở']);
  togs.push(['nhinCung', 'Xem cùng khi gõ phím, chơi game']);
  if (String(D.cfg.nhanVat).startsWith('anh')) togs.push(['anhNhinSangTrai', 'Ảnh gốc nhìn sang trái']);
  if (D.login !== null) togs.push(['login', 'Khởi động cùng Windows']);
  $('togs').replaceChildren(...togs.map(([key, label]) => {
    const on = () => (key === 'login' ? D.login : !!D.cfg[key]);
    const b = el('button', { class: 'tog', role: 'switch', 'aria-checked': on() }, `<span>${label}</span><i></i>`);
    b.addEventListener('click', () => { if (key === 'login') { D.login = !D.login; chibiMenu.send('login', D.login); } else set(key, !D.cfg[key]); b.setAttribute('aria-checked', on()); });
    return b;
  }));
  $('skies').replaceChildren(text(el('span', { class: 'try' }), 'Gọi thử:'), ...[['mua', 'Mưa'], ['tuyet', 'Tuyết'], ['la', 'Lá rơi'], ['hoa', 'Hoa đào']].map(([id, label]) => text(el('button', { ...dang(id), on: ['click', () => chibiMenu.send('act', ['troi', id])] }), label)));
  renderNoi();
  { // sinh nhật: chọn đủ ngày và tháng mới lưu; chọn dấu gạch để bỏ
    const [d, m] = String(D.cfg.sinhNhat || '').split('/').map(Number), opts = (e, n, v, f) => { e.replaceChildren(...[0, ...Array.from({ length: n }, (_, i) => i + 1)].map((k) => text(el('option', { value: k }), k ? f(k) : '–'))); e.value = v || 0; };
    opts($('bd'), 31, d, (k) => k); opts($('bm'), 12, m, (k) => 'tháng ' + k);
    const save = () => { let a = +$('bd').value; const b = +$('bm').value; if (a && b) { a = Math.min(a, new Date(2024, b, 0).getDate()); $('bd').value = a; } if ((a && b) || (!a && !b) || D.cfg.sinhNhat) set('sinhNhat', a && b ? `${a}/${b}` : ''); }; $('bd').onchange = $('bm').onchange = save;
    $('fests').replaceChildren(text(el('span', { class: 'try' }), 'Xem thử:'), ...[['nammoi', 'Năm mới'], ['tet', 'Tết'], ['trungthu', 'Trung thu'], ['halloween', 'Halloween'], ['noel', 'Giáng sinh'], ['sinhnhat', 'Sinh nhật']].map(([id, label]) => text(el('button', { ...dang(id), title: 'Xem thử', on: ['click', () => chibiMenu.send('act', ['fest', id])] }), label)));
  }
  { // sao lưu: chọn một bản cũ rồi bấm hai lần để khôi phục
    const l = D.luu || [], when = (t) => { const d = new Date(t), n = new Date(), day = (k) => new Date(k.getFullYear(), k.getMonth(), k.getDate()).getTime(), ago = Math.round((day(n) - day(d)) / 864e5), hm = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false }); return `${ago === 0 ? 'Hôm nay' : ago === 1 ? 'Hôm qua' : `${d.getDate()}/${d.getMonth() + 1}`} ${hm}`; };
    const sel = el('select', { 'aria-label': 'Chọn bản sao lưu' }), b = text(el('button', {}), 'Khôi phục'), idle = `Tự lưu mỗi 10 phút và khi thoát, giữ 10 ngày gần nhất.`; let sure = 0;
    sel.append(...(l.length ? l.map((q) => text(el('option', { value: q.id }), `${when(q.luc)}: ${q.sao} ★, ${q.mon} món`)) : [text(el('option', {}), 'Chưa có bản nào')])); b.disabled = !l.length; $('bakn').textContent = idle;
    const calm = () => { clearTimeout(sure); sure = 0; b.className = ''; b.textContent = 'Khôi phục'; $('bakn').textContent = idle; }; sel.onchange = calm;
    b.onclick = () => { if (sure) { calm(); chibiMenu.send('restore', sel.value); return; } b.className = 'sure'; b.textContent = 'Chắc chưa?'; $('bakn').textContent = 'Bấm lần nữa để quay về bản này. Dữ liệu hiện tại được cất thành một bản riêng, trợ lý sẽ tự mở lại.'; sure = setTimeout(calm, 6000); };
    $('bak').replaceChildren(sel, b);
  }
  $('links').replaceChildren(...[['dan', 'Xem lại hướng dẫn'], ['img', 'Thư mục ảnh'], ['fit', 'Thư mục trang phục'], ['snd', 'Thư mục giọng'], ['txt', 'Sửa lời thoại'], ['bak', 'Thư mục sao lưu'], ['reload', 'Nạp lại'], ['quit', 'Thoát trợ lý']].map(([id, label]) => text(el('button', { on: ['click', () => id === 'dan' ? chibiMenu.send('act', 'dan') : chibiMenu.send('do', id)] }), label)));
  { const m = D.may || {}; $('may').textContent = !m.win ? '' : m.doc ? `Tình trạng: đọc được cửa sổ, luôn nằm trên cùng${m.tren ? ` (đã tự giành lại ${m.tren} lần)` : ''}.` : 'Tình trạng: chưa đọc được cửa sổ nên NPC không leo lên được. Chạy từ mã nguồn thì gõ lại npm install.'; }
  size();
}
function renderDay() { // việc hôm nay: bấm vào dòng nào thì làm luôn việc đó
  const list = D.ngay.viec.map((v) => ({ ...ITEMS.DAILY.find((d) => d.id === v.id), co: +v.co || 0 })), n = list.filter((t) => t.co >= t.need).length, all = n === list.length;
  const go = (g) => { const [a, b] = g.split(':'); if (a === 'tab') showTab(b); else if (a === 'lv') { pickLv = true; $('lv').hidden = false; $('cards').setAttribute('aria-expanded', true); size(); } else chibiMenu.send('act', b ? [a, a === 'focus' ? +b : b] : a); };
  $('day').replaceChildren(el('h2', {}, all ? `<span>Xong hết việc hôm nay!</span><span>Đã xong ${D.soNgay} ngày</span>` : `<span>Việc hôm nay ${n}/${list.length}</span><span>Xong hết: +${ITEMS.DAILY_BONUS} ★</span>`), ...(all ? [text(el('div', {}), 'Sáng mai có việc mới nha.')] : list.map((t) => {
    const ok = t.co >= t.need, play = !ok && t.go && !(t.two && D.cast.length < 2), e = el(play ? 'button' : 'div', { class: ok ? 'ok' : '', ...(play ? { title: 'Bấm để làm ngay', on: ['click', () => go(t.go)] } : {}) }, '<i></i>');
    e.append(text(el('b', {}), t.name), text(el('em', {}), ok ? `+${ITEMS.DAILY_STARS} ★` : `${t.co}/${t.need}`)); return e;
  })));
}
function renderShop() {
  const here = D.chars.filter((c) => D.cast.includes(c.id)), who = here.find((c) => c.id === dressing) || here.find((c) => c.drawn) || here[0]; dressing = who.id;
  $('bal').textContent = `★ ${D.sao} sao`;
  $('dress').replaceChildren(...(here.length > 1 ? here : []).map((c) => text(el('button', { 'aria-pressed': c === who, on: ['click', () => { dressing = c.id; renderShop(); size(); }] }), c.label)));
  const VB = { dau: '18 -12 204 106', mat: '62 98 126 46', co: '68 148 112 72' }, box = $('wear');
  $('slots').replaceChildren(...Object.entries(ITEMS.SLOTS).map(([k, label]) => text(el('button', { 'aria-pressed': k === slot, on: ['click', () => { slot = k; renderShop(); size(); }] }), label)));
  if (!who.drawn) { box.replaceChildren(text(el('p', { class: 'note' }), 'NPC bằng ảnh chưa mặc được phụ kiện.')); return; }
  const grid = el('div', { class: 'wear' });
  const rank = ([id, it]) => (it.npc ? who.own.includes(id) : D.owned.includes(id)) ? 0 : it.price || 9999; // có rồi, rồi tới món mua được từ rẻ đến đắt, cuối cùng là món thành tựu
  for (const [id, it] of Object.entries(ITEMS.WEAR).sort((x, y) => rank(x) - rank(y))) if (it.slot === slot && (!it.npc || it.npc === who.id)) {
    const own = it.npc ? who.own.includes(id) : D.owned.includes(id), on = who.wear[slot] === id, mark = ITEMS.MARKS.find((m) => m.item === id), b = el('button', { 'aria-pressed': on, title: !own && it.npc ? `${it.name}: mở ở bậc ${ITEMS.BOND_NAME[it.lv]}` : own || !mark ? it.name : `${it.name}: ${ITEMS.GAMES[mark.game]}, ${mark.goal.toLowerCase()}`, on: ['click', () => { if (!own && (mark || it.npc)) showTab('col'); else chibiMenu.send('wear', { npc: who.id, item: id }); }] }, `<svg viewBox="${it.vb || VB[slot]}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" fill="none">${it.icon || it.f}</svg>`);
    if (!own && !mark && !it.npc && D.sao < it.price) b.disabled = true; if (!own && (mark || it.npc)) b.classList.add('lock');
    b.append(text(el('span', {}), on ? 'Đang mặc' : own ? 'Mặc' : it.npc ? ITEMS.BOND_NAME[it.lv] : mark ? 'Thành tựu' : `★ ${it.price}`)); b.setAttribute('aria-label', it.name); grid.append(b);
  }
  box.replaceChildren(grid); if (D.tuLoi && D.tuLoi.length) box.append(text(el('p', { class: 'note' }), `Trang phục tự làm chưa đọc được: ${D.tuLoi.slice(0, 3).join('; ')}`));
}
function renderBond() { // quà theo bậc của từng NPC đang thả
  $('bond').replaceChildren(...D.chars.filter((c) => D.cast.includes(c.id)).flatMap((c) => {
    const h = el('h2', {}, '<span></span><span></span>'), list = el('div', { class: 'bond' }), next = ITEMS.BOND_AT[c.bac + 1]; h.firstChild.textContent = `Quà của ${c.label}`; h.lastChild.textContent = next ? `${c.pts}/${next} ♥` : `${c.pts} ♥`;
    for (let i = 1; i < 5; i++) { const own = ITEMS.BOND[c.id] && ITEMS.BOND[c.id][i], e = el('div', { class: c.bac >= i ? 'got' : '' }, '<i></i><p><b></b><span></span></p><em></em>'); e.querySelector('b').textContent = own || ITEMS.HABIT[i]; e.querySelector('span').textContent = own ? ITEMS.HABIT[i] : ''; e.querySelector('em').textContent = c.bac >= i ? ITEMS.BOND_NAME[i] : `${ITEMS.BOND_AT[i]} ♥`; list.append(e); } return [h, list];
  }));
}
function renderFish() { // sổ cá: chưa câu được thì chỉ thấy bóng
  const ids = Object.keys(SOCA.CA); $('cah').textContent = `Sổ cá: ${ids.filter((k) => D.ca[k]).length}/${ids.length}`;
  $('soca').replaceChildren(...ids.map((k) => { const q = D.ca[k], s = SOCA.CA[k], e = el('div', { class: q ? '' : 'none', title: q ? `${s.name}: ${q[0]} con` : `Chưa câu được, sống ở ${SOCA.VUNG[s.v].name}` }, `<svg viewBox="-110 -62 220 124">${SOCA.ve(k)}</svg><b></b><span></span>`); e.querySelector('b').textContent = q ? s.name : '???'; e.querySelector('span').textContent = q ? `${String(q[1]).replace('.', ',')} kg` : SOCA.VUNG[s.v].name; return e; }));
}
function renderVuon() { // sổ vườn: loại nào hái rồi thì hiện kích thước kỷ lục
  const v = D.vuon, ids = Object.keys(VUON.CAY); $('sovuon').hidden = !v; if (!v) return; $('vuonh').textContent = `Sổ vườn: ${ids.filter((k) => v.so[k]).length}/${ids.length}`;
  $('sov').replaceChildren(...ids.map((k) => { const q = v.so[k], c = VUON.CAY[k], e = el('div', { class: q ? '' : 'none', title: q ? `${c.ten}: ${q[0]} cây${q[2] ? `, ${q[2]} cây vàng` : ''}` : 'Chưa thu hoạch' }, `<svg viewBox="-70 -122 140 136">${VUON.ve(k, 2)}</svg><b></b><span></span>`); e.querySelector('b').textContent = c.ten; e.querySelector('span').textContent = q ? `${String(q[1]).replace('.', ',')} cm` : 'chưa có'; return e; }));
}
function renderSets() { // các bộ trang phục: món đã có thì sáng
  $('seth').textContent = `Bộ trang phục: ${D.bo.length}/${ITEMS.SETS.length}`;
  $('sets').replaceChildren(...ITEMS.SETS.map((q) => {
    const e = el('div', { class: D.bo.includes(q.id) ? 'got' : '', title: `Tiết mục: ${q.act}` }, '<p><b></b><span></span></p><div></div>'); e.querySelector('b').textContent = q.name; e.querySelector('span').textContent = q.act;
    e.lastChild.append(...q.need.map((k) => { const id = Array.isArray(k) ? k.find((j) => D.owned.includes(j)) || k[0] : k, it = ITEMS.WEAR[id], own = D.owned.includes(id); return el('button', { class: own ? '' : 'none', title: `${Array.isArray(k) ? 'Một bộ áo dài' : it.name}${own ? '' : it.price ? `, ★ ${it.price}` : `, thành tựu: ${(ITEMS.MARKS.find((m) => m.item === id) || {}).goal}`}`, on: ['click', () => { slot = it.slot; showTab('shop'); renderShop(); size(); }] }, `<svg viewBox="${it.vb || '18 -12 204 106'}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" fill="none">${it.icon || it.f}</svg>`); })); return e;
  }));
}
const vaiCua = (v) => [v.a, v.b, v.c].filter(Boolean), tenBo = (id) => ITEMS.SETS.find((q) => q.id === id).name;
let voMo = '', voVai = {}; // vở đang mở, và ai đóng vai gì
function renderVo() { // chọn vở, chọn vai; các bạn tự mặc rồi diễn, xong mặc lại đồ cũ
  const co = D.chars.filter((c) => c.drawn && D.cast.includes(c.id)), wears = Object.fromEntries(co.map((c) => [c.id, (ITEMS.setOf(c.wear) || {}).id]));
  $('vodien').replaceChildren(...ITEMS.PLAYS.map((v) => {
    const ks = vaiCua(v), mo = voMo === v.id, dangD = D.dang.includes('vo_' + v.id), box = el('div', { class: mo ? 'mo' : '' }), t = el('button', { class: 'ten', 'aria-expanded': mo, on: ['click', () => { voMo = mo ? '' : v.id; renderVo(); size(); const m = $('vodien').querySelector('.mo'); if (m) requestAnimationFrame(() => m.scrollIntoView({ block: 'nearest' })); }] }, '<b></b><span></span>'); t.firstChild.textContent = v.name; t.lastChild.textContent = dangD ? 'đang diễn' : D.vo.includes(v.id) ? `${ks.length} người, đã diễn` : `${ks.length} người`; box.append(t); if (!mo) return box;
    const in_ = el('div', { class: 'vai' }); box.append(in_); if (co.length < ks.length) { in_.append(text(el('p', { class: 'thieu' }), `Cần ${ks.length} NPC vẽ sẵn trên màn hình. Thả thêm ở phía trên nhé.`)); return box; }
    let vai = voVai[v.id]; if (!vai || vai.some((c) => !co.some((k) => k.id === c))) { vai = []; for (const k of ks) vai.push((co.find((c) => !vai.includes(c.id) && wears[c.id] === k) || {}).id); for (let i = 0; i < ks.length; i++) if (!vai[i]) vai[i] = co.find((c) => !vai.includes(c.id)).id; voVai[v.id] = vai; }
    ks.forEach((k, i) => { const l = el('label', {}), s = el('select', { on: ['change', (e) => { const n = e.target.value, j = vai.indexOf(n); if (j >= 0) vai[j] = vai[i]; vai[i] = n; renderVo(); }] }); s.append(...co.map((c) => text(el('option', { value: c.id }), c.label))); s.value = vai[i]; l.append(text(el('span', {}), tenBo(k)), s); in_.append(l); });
    const thieu = [...new Set(ks)].flatMap((k) => ITEMS.SETS.find((q) => q.id === k).need).filter((n) => !(Array.isArray(n) ? n : [n]).some((j) => D.owned.includes(j))).map((n) => (Array.isArray(n) ? n[0] : n));
    if (thieu.length) { const p = el('p', { class: 'thieu' }); p.append('Còn thiếu: '); [...new Set(thieu)].forEach((id, i) => { const it = ITEMS.WEAR[id]; if (i) p.append(', '); p.append(text(el('button', { on: ['click', () => { slot = it.slot; showTab('shop'); renderShop(); size(); }] }), it.slot === 'ao' && id.startsWith('aodai') ? 'một bộ áo dài' : it.name)); if (it.price) p.append(` (${it.price} ★)`); }); in_.append(p); }
    in_.append(text(el('button', { class: 'dien', ...(thieu.length ? { disabled: '' } : {}), on: ['click', () => chibiMenu.send('act', ['vo', { id: v.id, vai }])] }), dangD ? 'Dừng diễn' : 'Diễn')); return box;
  }));
}
function renderPlays() { // vở diễn chung: cần hai NPC mặc hai bộ
  $('voh').textContent = `Vở diễn chung: ${D.vo.length}/${ITEMS.PLAYS.length}`; const n = (id) => ITEMS.SETS.find((q) => q.id === id).name;
  $('vos').replaceChildren(...ITEMS.PLAYS.map((v) => { const e = el('div', { class: D.vo.includes(v.id) ? 'got' : '' }, '<p><b></b><span></span></p>'); e.querySelector('b').textContent = v.name; e.querySelector('span').textContent = v.a === v.b ? `Hai ${n(v.a)}` : vaiCua(v).map(n).join(', '); return e; }));
}
function renderMarks() {
  renderBond(); renderSets(); renderFish(); renderVuon(); renderPlays();
  $('marks').replaceChildren(...Object.entries(ITEMS.GAMES).flatMap(([g, label]) => {
    const list = ITEMS.MARKS.filter((m) => m.game === g), n = list.filter((m) => D.moc.includes(m.id)).length, grid = el('div', { class: 'marks' });
    for (const m of list) { const got = D.moc.includes(m.id), it = ITEMS.WEAR[m.item], v = Math.min(m.need, +D.chiSo[m.stat] || 0), e = el('div', { class: got ? 'got' : '', title: got ? `${m.name}: ${it.name}` : m.name }, `<svg viewBox="${it.vb}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" fill="none">${it.f}</svg>`); e.append(text(el('b', {}), got ? it.name : m.goal), text(el('i', {}), got ? 'Đã nhận' : `${v}/${m.need}`)); grid.append(e); }
    return [el('h2', {}, `<span>${label}</span><span>${n}/${list.length}</span>`), grid];
  }));
  const ids = Object.keys(ITEMS.BAG), have = ids.filter((k) => D.bag[k]); $('bagh').textContent = `Đồ NPC nhặt về: ${have.length}/${ids.length}`;
  $('bag').replaceChildren(...ids.map((k) => { const n = D.bag[k] || 0, e = el('div', { class: n ? '' : 'none', title: n ? ITEMS.BAG[k][0] : '???' }, `<svg viewBox="0 0 48 48" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${ITEMS.BAG[k][1]}</svg>`); if (n > 1) e.append(text(el('i', {}), '×' + n)); return e; }));
}
chibi.fits().then((l) => { ITEMS.nap(l); if (D) renderShop(); }); chibiMenu.onFits((l) => { ITEMS.nap(l); if (D) renderShop(); });
chibiMenu.onData((d) => { D = d; if (d.doiNguoi) { const cu = ['play', 'who', 'shop', 'col', 'set'].map((k) => [$(k), $(k).scrollTop]); render(); for (const [e, y] of cu) e.scrollTop = y; return; } renderDay(); renderShop(); renderMarks(); size(); });
document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
document.querySelectorAll('[data-do]').forEach((b) => b.addEventListener('click', () => chibiMenu.send('do', b.dataset.do)));
addEventListener('keydown', (e) => { if (e.key === 'Escape') chibiMenu.send('do', 'close'); });
// Kéo thanh tiêu đề để dời bảng menu
{
  const bar = document.querySelector('header'); let held = false;
  const drop = () => { if (held) { held = false; bar.classList.remove('held'); chibiMenu.send('drop'); } };
  bar.addEventListener('pointerdown', (e) => { if (e.button !== 0 || e.target.closest('button')) return; held = true; bar.classList.add('held'); try { bar.setPointerCapture(e.pointerId); } catch {} chibiMenu.send('grab'); });
  bar.addEventListener('pointermove', (e) => { if (held) { if (e.buttons & 1) chibiMenu.send('drag'); else drop(); } });
  bar.addEventListener('pointerup', drop); bar.addEventListener('pointercancel', drop);
  bar.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) chibiMenu.send('home'); });
}
chibiMenu.onOpen((d) => { document.documentElement.style.setProperty('--cao', Math.max(260, screen.availHeight - 160) + 'px'); D = d; tab = 'play'; pickLv = false; const p = $('panel'); p.style.animation = 'none'; render(); showTab('play'); void p.offsetWidth; p.style.animation = ''; });
