const { app, BrowserWindow, Tray, Menu, ipcMain, screen, shell, nativeImage, powerMonitor, clipboard, ClipboardItem, protocol, session } = require('electron');
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
const meteo = require('./thoitiet.js');
protocol.registerSchemesAsPrivileged([{ scheme: 'nhac', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);

const BASE = process.env.CHIBI_BASE || (app.isPackaged ? path.dirname(process.execPath) : __dirname);
const DIR_IMG = path.join(BASE, 'nhan-vat');
const DIR_SND = path.join(BASE, 'giong-noi');
const FILE_CFG = path.join(BASE, 'cai-dat.json');
const FILE_TXT = path.join(BASE, 'loi-thoai.json');
const DIR_PIC = path.join(BASE, 'anh-ky-niem');
const DIR_MUS = path.join(BASE, 'nhac'), MUSIC = { '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.flac': 'audio/flac' };
const FILE_AFF = path.join(BASE, 'than-thiet.json');
const { Backup, writeSafe } = require('./backup.js');
const SOCA = require('./ca.js');
const VUON = require('./cay.js');
const DODAT = require('./dodat.js'), VETHU = require('./thu.js');
const DIR_BAK = path.join(BASE, 'sao-luu'), bak = new Backup(DIR_BAK); let restored = 0;
const outfit = require('./outfit.js');
const { nap, WEAR, BAG, MARKS, SLOTS, GAMES, PLAYS, PLAY_STARS, SETS, SET_STARS, setOf, BOND_AT, BOND_NAME, BOND, HABIT, DAILY, DAILY_STARS, DAILY_BONUS } = require('./items.js');
const { visibleSegments, createReader } = require('./world.js');

// Một file lời thoại duy nhất. Bản cập nhật có tình huống mới thì tự thêm dòng còn thiếu vào file của người dùng, không đụng tới dòng đã có.
function textFile(d) {
  const J = JSON.stringify, line = (v) => (Array.isArray(v) && Array.isArray(v[0]) ? '[\n' + v.map((c) => '    ' + J(c).replaceAll('","', '", "')).join(',\n') + '\n  ]' : Array.isArray(v) ? '[' + v.map((x) => J(x)).join(', ') + ']' : J(v));
  return '{\n' + Object.keys(d).map((k, i) => (k[0] === '#' && i ? '\n' : '') + '  ' + J(k) + ': ' + line(d[k])).join(',\n') + '\n}\n';
}
function loadTexts() {
  const base = readJson(path.join(__dirname, 'loi-thoai.json'), {}); let raw = null;
  try { raw = fs.readFileSync(FILE_TXT, 'utf8').replace(/^\uFEFF/, ''); } catch {}
  let mine = {};
  if (raw !== null) { try { mine = JSON.parse(raw); if (!mine || typeof mine !== 'object' || Array.isArray(mine)) throw new Error('sai cấu trúc'); } catch (e) { return { texts: base, error: true }; } } // gõ sai cú pháp: không ghi đè, chỉ dùng tạm lời mặc định
  if (raw === null || Object.keys(base).some((k) => !(k in mine))) {
    const all = {}; for (const k in base) all[k] = k in mine ? mine[k] : base[k]; for (const k in mine) if (!(k in all)) all[k] = mine[k];
    try { fs.writeFileSync(FILE_TXT + '.tmp', textFile(all)); fs.renameSync(FILE_TXT + '.tmp', FILE_TXT); } catch (e) { console.error(e); }
    mine = all;
  }
  return { texts: mine, error: false };
}
const DEFAULTS = {
  chieuCao: 200,        // chiều cao nhân vật (px)
  tocDo: 70,            // tốc độ đi (px/giây)
  amLuong: 0.8,         // 0 -> 1
  sinhNhat: '',         // ngày/tháng, ví dụ '15/8'; để trống thì thôi
  amNhac: 0.6,          // âm lượng hộp nhạc, 0 tới 1
  nhipTre: 0,           // độ trễ của loa hoặc tai nghe trong game nhịp (mili giây)
  lapNhac: 'ke',        // hết bài: 'ke' = bài kế, 'mot' = lặp một bài, 'tron' = ngẫu nhiên
  viTriMenu: null,      // { x, y } góc dưới bên trái của menu sau khi kéo, null = cạnh con trỏ
  giong: 'liulo',       // 'liulo' (líu lo kiểu Nhật), 'liulo-viet', 'file' (mp3 trong giong-noi), 'tat'
  dungYen: false,       // true = không tự đi lại
  anhNhinSangTrai: false, // true nếu ảnh gốc nhìn sang trái
  thoiTiet: true,        // thỉnh thoảng có mưa, tuyết, lá rơi quanh NPC
  noiO: null,           // thành phố để xem thời tiết thật (chọn trong Cài đặt); null = không dùng mạng
  nhanVat: 'linhnhi',   // 'linhnhi', 'lunette', 'mai', 'anh' hoặc 'anh:<tên thư mục con>'
  banDongHanh: [],      // các NPC thả thêm (tối đa 3)
  cuaSo: true,          // leo và ngồi lên cửa sổ đang mở
  nhinCung: true,       // ngồi xem cùng khi bạn gõ phím hoặc chơi game
  xoaNen: true,         // tự xoá nền một màu của ảnh
  nhacNghiMoiPhut: 45,  // 0 = tắt
  baoGio: true,
  quanTam: true         // nhắc ngủ khi khuya, báo khi pin yếu
};

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); }
  catch { return fallback; }
}
function loadCfg() {
  const raw = bak.load(FILE_CFG, 'cai').data || {};
  if (raw.giong === undefined) { // nâng cấp từ bản cũ
    if (raw.tatTieng) raw.giong = 'tat';
    else { try { if (fs.readdirSync(DIR_SND).some((n) => /\.(mp3|wav|ogg|m4a)$/i.test(n))) raw.giong = 'file'; } catch {} }
  }
  delete raw.tatTieng;
  raw.banDongHanh = (Array.isArray(raw.banDongHanh) ? raw.banDongHanh : raw.banDongHanh ? [raw.banDongHanh] : []).filter((v) => typeof v === 'string').slice(0, 3);
  if (raw.noiO !== undefined && !meteo.hop(raw.noiO)) delete raw.noiO;
  return { ...DEFAULTS, ...raw };
}
let cfg = loadCfg();
function saveCfg() {
  writeSafe(FILE_CFG, cfg);
}

const MIME = {
  '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4'
};
function loadDir(dir, kind) {
  let names = [];
  try { names = fs.readdirSync(dir).sort(); } catch { return []; }
  const out = [];
  for (const n of names) {
    const ext = path.extname(n).toLowerCase();
    if (!MIME[ext] || !MIME[ext].startsWith(kind)) continue;
    try {
      const b64 = fs.readFileSync(path.join(dir, n)).toString('base64');
      out.push({ name: path.basename(n, path.extname(n)).toLowerCase(), ext, url: `data:${MIME[ext]};base64,${b64}` });
    } catch (e) { console.error(e); }
  }
  return out;
}

// Nhân vật bằng ảnh: ảnh đặt thẳng trong nhan-vat, hoặc mỗi thư mục con là một nhân vật
function imageChars() {
  const list = [], isImg = (n) => (MIME[path.extname(n).toLowerCase()] || '').startsWith('image');
  try {
    const ents = fs.readdirSync(DIR_IMG, { withFileTypes: true });
    if (ents.some((e) => e.isFile() && isImg(e.name))) list.push({ id: 'anh', label: 'Ảnh trong nhan-vat', dir: DIR_IMG });
    for (const e of ents) {
      if (!e.isDirectory()) continue;
      const dir = path.join(DIR_IMG, e.name);
      if (fs.readdirSync(dir).some(isImg)) list.push({ id: 'anh:' + e.name, label: e.name, dir });
    }
  } catch (e) { console.error(e); }
  return list;
}
const affIn = bak.load(FILE_AFF, 'du'); let aff = affIn.data || {}, affTimer = 0; if (affIn.luc) restored = affIn.luc; // file hỏng hoặc mất thì lấy từ bản sao lưu
if (!aff || typeof aff !== 'object') aff = {};
for (const k of ['mac', 'tui', 'chiSo']) if (!aff[k] || typeof aff[k] !== 'object' || Array.isArray(aff[k])) aff[k] = {};
if (!Array.isArray(aff.do)) aff.do = []; aff.do = aff.do.filter((k) => WEAR[k] || String(k).startsWith('tu:')); // món tự làm lỡ thiếu ảnh thì vẫn giữ quyền sở hữu
aff.sao = Math.max(0, Math.round(+aff.sao || 0));
if (!aff.diem || typeof aff.diem !== 'object') aff.diem = {};
function saveAff() { clearTimeout(affTimer); affTimer = 0; writeSafe(FILE_AFF, aff); }
const backup = (extra) => bak.save(aff, cfg, extra);
function restore(id) { // về một bản cũ: cất bản hiện tại trước, rồi mở lại ứng dụng cho sạch
  const d = bak.read(String(id)); if (!d || !backup(true)) return; clearTimeout(affTimer); affTimer = 0; leaving = true; if (!writeSafe(FILE_AFF, d.du)) { leaving = false; return; } app.relaunch(); app.exit(0);
}
let leaving = false;
const lateAff = () => { if (!affTimer) affTimer = setTimeout(saveAff, 1500); };
function charData(id) { const c = allChars().find((k) => k.id === id) || allChars()[0]; return { id: c.id, label: c.label, images: c.dir ? loadDir(c.dir, 'image') : [], pts: +aff.diem[c.id] || 0, wear: wearOf(c.id) }; }
if (!Array.isArray(aff.moc)) aff.moc = [];
if (aff.chiSo.an_diem === undefined && aff.kyLucChoAn) aff.chiSo.an_diem = +aff.kyLucChoAn || 0; // tính cả thành tích có từ trước
if (aff.chiSo.duoi_thang === undefined && aff.duoiBat) aff.chiSo.duoi_thang = +aff.duoiBat.ban || 0;
if (aff.chiSo.sung_thang === undefined) aff.chiSo.sung_thang = +aff.chiSo.sung_tran || 0;
function checkMarks() { // trao món độc quyền khi vừa chạm mốc
  aff.chiSo.tui = Object.keys(BAG).filter((k) => aff.tui[k]).length; let any = false;
  for (const m of MARKS) {
    if (aff.moc.includes(m.id) || (+aff.chiSo[m.stat] || 0) < m.need) continue; any = true; aff.moc.push(m.id); if (!aff.do.includes(m.item)) aff.do.push(m.item);
    const set = MARKS.filter((k) => k.game === m.game), full = set.length > 1 && set.every((k) => aff.moc.includes(k.id)), stars = 10 + (full ? 50 : 0); aff.sao += stars; // đủ bộ của một mini game thì thưởng thêm
    const id = isDrawn(cfg.nhanVat) ? cfg.nhanVat : null, slot = WEAR[m.item].slot; if (id && !wearOf(id)[slot]) { aff.mac[id] = { ...wearOf(id), [slot]: m.item }; win.webContents.send('wear', id, wearOf(id), ''); checkSet(id); }
    win.webContents.send('mark', { id: m.id, name: m.name, item: m.item, stars, full });
  }
  if (any) saveAff();
}
// Việc hằng ngày. Ngày mới bắt đầu lúc 4 giờ sáng để thức khuya không bị mất việc đang làm dở.
const dayKey = () => { const d = new Date(); d.setHours(d.getHours() - 4); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
function daily() {
  const n = aff.ngay, key = dayKey(), ok = n && typeof n === 'object' && Array.isArray(n.viec) && n.viec.length === 3 && n.viec.every((v) => v && DAILY.some((d) => d.id === v.id));
  if (ok && n.ngay === key) return n;
  const old = ok ? n.viec.map((v) => v.id) : [], here = cast(), can = (d) => (!d.song || songs().length > 0) && (!d.vuon || !!(aff.vuon && aff.vuon.hien)) && (!d.bep || !!aff.nha.do.bep) && (!d.thu || Object.values(aff.nha.thu).some((q) => !q.an)) && (!d.two || here.length > 1) && (!d.wear || (aff.do.length > 0 && here.some(isDrawn)));
  const viec = ['nhe', 'choi', 'cung'].map((set) => { const all = DAILY.filter((d) => d.set === set && can(d)), l = all.filter((d) => !old.includes(d.id)), q = l.length ? l : all; return { id: q[Math.floor(Math.random() * q.length)].id, co: 0 }; }); // tránh trùng việc hôm trước
  aff.ngay = { ngay: key, viec, da: [], bao: false }; lateAff(); return aff.ngay;
}
function doTask(k, v) {
  const n = daily(); let any = false;
  if (k === 'bao') { n.bao = true; lateAff(); return; }
  if (k === 'van') { if (!GAMES[v] && v !== 'nhip') return; if (!Array.isArray(n.da)) n.da = []; if (!n.da.includes(v)) { n.da.push(v); doTask('khac', 1); } v = 1; }
  if (!Number.isFinite(v) || v <= 0 || v > 999) return;
  for (const t of n.viec) {
    const d = DAILY.find((q) => q.id === t.id), had = +t.co || 0; if (d.k !== k || had >= d.need) continue;
    t.co = Math.min(d.need, d.max ? Math.max(had, Math.round(v)) : had + Math.round(v)); any = true; if (t.co < d.need) continue;
    const all = n.viec.every((q) => q.co >= DAILY.find((e) => e.id === q.id).need); aff.sao += DAILY_STARS + (all ? DAILY_BONUS : 0); if (all) aff.soNgay = (+aff.soNgay || 0) + 1;
    win.webContents.send('mark', { daily: true, all, name: d.name, stars: DAILY_STARS, bonus: DAILY_BONUS });
  }
  if (any) { lateAff(); if (alive(panel) && panel.isVisible()) panel.webContents.send('menu:data', menuData()); }
}
if (!aff.bac || typeof aff.bac !== 'object') aff.bac = {}; if (!aff.tuiSao || typeof aff.tuiSao !== 'object') aff.tuiSao = {};
const bondOf = (id) => Math.max(+aff.bac[id] || 0, BOND_AT.reduce((k, n, i) => ((+aff.diem[id] || 0) >= n ? i : k), 0)); // đã mở thì giữ luôn, dù sau này bị trừ điểm
const owns = (item, id) => (WEAR[item].npc ? WEAR[item].npc === id && bondOf(id) >= WEAR[item].lv : aff.do.includes(item) || (WEAR[item].tu && !WEAR[item].price));
const haveAll = () => [...new Set([...aff.do.filter((k) => WEAR[k]), ...Object.keys(WEAR).filter((k) => WEAR[k].tu && !WEAR[k].price)])];
const DIR_FIT = path.join(BASE, 'trang-phuc'); let fits = { list: [], err: [] };
function loadFits() { try { outfit.makeDirs(DIR_FIT); } catch (e) { console.error(e); } fits = outfit.scan(DIR_FIT); nap(fits.list); }
loadFits();
const ownList = (id) => Object.keys(WEAR).filter((k) => WEAR[k].npc && owns(k, id));
function checkBond(id) { // vừa lên bậc: báo và mặc thử món mới nếu ô đó đang trống
  const c = allChars().find((k) => k.id === id); if (!c || !alive(win)) return; const had = +aff.bac[id] || 0, now = bondOf(id); if (now <= had) return; aff.bac[id] = now;
  for (let lv = had + 1; lv <= now; lv++) {
    const item = Object.keys(WEAR).find((k) => WEAR[k].npc === id && WEAR[k].lv === lv), slot = item && WEAR[item].slot;
    if (item && !wearOf(id)[slot]) { aff.mac[id] = { ...wearOf(id), [slot]: item }; if (cast().includes(id)) win.webContents.send('wear', id, wearOf(id), 'im'); }
    win.webContents.send('mark', { bond: true, npc: id, label: c.label, lv, item, name: BOND_NAME[lv], text: BOND[id] ? `${BOND[id][lv]}, ${HABIT[lv][0].toLowerCase()}${HABIT[lv].slice(1)}` : HABIT[lv] });
  } lateAff();
}
if (!Array.isArray(aff.bo)) aff.bo = []; if (!Array.isArray(aff.vo)) aff.vo = []; if (!aff.ca || typeof aff.ca !== 'object' || Array.isArray(aff.ca)) aff.ca = {};
function checkSet(id) { // lần đầu mặc đủ một bộ thì được thưởng
  const q = setOf(wearOf(id)); if (!q || aff.bo.includes(q.id)) return; aff.bo.push(q.id); aff.sao += SET_STARS; lateAff(); if (alive(win)) win.webContents.send('mark', { bond: true, title: `Đủ bộ ${q.name}!`, npc: id, item: q.need.find((k) => typeof k === 'string'), text: `tiết mục ${q.act}  +${SET_STARS} ★` });
}
function wearOf(id) { const w = aff.mac[id] || {}, o = {}; for (const s of Object.keys(SLOTS)) if (WEAR[w[s]] && WEAR[w[s]].slot === s && owns(w[s], id)) o[s] = w[s]; return o; }
if (aff.daChao === undefined) aff.daChao = Object.keys(aff.diem || {}).length > 0; // ai chơi từ trước thì khỏi chào lại
const cast = () => [cfg.nhanVat, ...cfg.banDongHanh.filter((id) => id !== cfg.nhanVat && allChars().some((c) => c.id === id))]; // những ai đang có mặt
/* ---- Giấy nhớ và ngày gặp gần nhất ---- */
if (!Array.isArray(aff.dan)) aff.dan = []; aff.dan = aff.dan.filter((k) => k && typeof k.chu === 'string' && Number.isFinite(k.luc) && Number.isFinite(k.id));
const danDue = () => aff.dan.filter((k) => k.luc <= Date.now());
let vang = 0; { const d = (t) => { const q = new Date(t); return Date.UTC(q.getFullYear(), q.getMonth(), q.getDate()) / 864e5; }; if (Number.isFinite(aff.lanCuoi)) vang = Math.max(0, Math.min(999, d(Date.now()) - d(aff.lanCuoi))); }
const gapNhau = () => { aff.lanCuoi = Date.now(); lateAff(); };
function sendDan() { if (alive(panel) && panel.isVisible()) panel.webContents.send('menu:nho', aff.dan); }
function themDan(v) { const chu = String((v && v.chu) || '').replace(/\s+/g, ' ').trim().slice(0, 120), luc = +(v && v.luc); if (!chu || !Number.isFinite(luc) || luc > Date.now() + 366 * 864e5 || aff.dan.length >= 12) return; aff.dan.push({ id: Math.max(0, ...aff.dan.map((k) => k.id)) + 1, chu, luc: Math.round(luc) }); aff.dan.sort((a, b) => a.luc - b.luc); saveAff(); sendDan(); }
function xongDan(id, viec) { const k = aff.dan.find((q) => q.id === id); if (!k) return; if (viec === 'hoan') k.luc = Date.now() + 600000; else aff.dan = aff.dan.filter((q) => q !== k); saveAff(); sendDan(); }
/* ---- Vườn cây ---- */
function sachVuon(v, n) { // chỉ nhận dữ liệu đúng kiểu; n là số ô đã mua, trang không tự thêm được
  const so = (x, a, b, d = a) => (Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : d), o = [], phan = {}, sg = {}; if (!v || typeof v !== 'object') v = {};
  for (let i = 0; i < n; i++) { const q = Array.isArray(v.o) ? v.o[i] : null, c = q && Object.hasOwn(VUON.CAY, q.c) && VUON.CAY[q.c]; if (!c) { o.push(null); continue; } const p = {}; for (const k in VUON.PHAN) if (q.p && q.p[k]) p[k] = 1; o.push({ c: q.c, g: so(q.g, 0, c.phut * 60 + 10), n: so(q.n, 0, 1), co: q.co ? 1 : 0, cd: so(q.cd, 0, 5000, 900), p, k: so(q.k, 0.5, 1.5, 1), tay: so(q.tay, 0, 999), dac: ['vang', 'to'].includes(q.dac) ? q.dac : '' }); }
  for (const k in VUON.PHAN) phan[k] = Math.round(so(v.phan && v.phan[k], 0, VUON.TUI)); for (const k in VUON.CAY) { const s = v.so && Array.isArray(v.so[k]) ? v.so[k] : null; if (s) sg[k] = [Math.round(so(s[0], 0, 1e6)), so(s[1], 0, 5000), Math.round(so(s[2], 0, 1e6))]; }
  return { hien: v.hien !== false, gon: !!v.gon, x: so(v.x, 0, 1, 0.06), o, phan, so: sg };
}
if (aff.vuon) aff.vuon = sachVuon(aff.vuon, Math.max(2, Math.min(VUON.O_GIA.length, Array.isArray(aff.vuon.o) ? aff.vuon.o.length : 2)));
function muaVuon(kieu, c) {
  if (kieu === 'moi') { if (!aff.vuon) aff.vuon = sachVuon({ phan: { nhanh: 1 } }, 2); lateAff(); return { ok: true, d: aff.vuon }; } if (!aff.vuon) return null;
  const g = kieu === 'o' ? VUON.O_GIA[aff.vuon.o.length] : kieu === 'hat' && Object.hasOwn(VUON.CAY, c) ? VUON.CAY[c].gia : undefined; if (!(g >= 0) || aff.sao < g) return { ok: false }; aff.sao -= g; if (kieu === 'o') aff.vuon.o.push(null); lateAff(); return { ok: true };
}
/* ---- Đồ đặt và bếp ---- */
function sachNha(v, co, thu) { // co: các món đã mua; trang không tự thêm được món chưa mua
  const o = { do: {}, thu: {}, kho: {}, mon: {}, nau: {}, an: !!(v && v.an) }, so = (x, b) => (Number.isFinite(x) ? Math.max(0, Math.min(b, Math.round(x))) : 0); if (!v || typeof v !== 'object') v = {};
  for (const k of co) if (Object.hasOwn(DODAT.DO, k)) { const q = (v.do && v.do[k]) || {}; o.do[k] = { x: Number.isFinite(q.x) ? Math.max(0, Math.min(1, q.x)) : 0.6, an: !!q.an, den: typeof q.den === 'boolean' ? q.den : null }; }
  let ra = 0; for (const k of thu) if (Object.hasOwn(VETHU.THU, k)) { const an = !!(v.thu && v.thu[k] && v.thu[k].an) || ra >= VETHU.TOIDA; if (!an) ra++; o.thu[k] = { an }; }
  for (const c in VUON.CAY) { const n = so(v.kho && v.kho[c], DODAT.KHO); if (n) o.kho[c] = n; } for (const m in DODAT.MON) { const n = so(v.mon && v.mon[m], 20), t = so(v.nau && v.nau[m], 1e6); if (n) o.mon[m] = n; if (t) o.nau[m] = t; } return o;
}
aff.nha = sachNha(aff.nha, Object.keys((aff.nha && aff.nha.do) || {}), Object.keys((aff.nha && aff.nha.thu) || {}));
function muaNha(k) { if (typeof k === 'string' && k.startsWith('thu:')) { const c = k.slice(4), gt = Object.hasOwn(VETHU.THU, c) ? VETHU.THU[c].gia : 0; if (!gt || aff.nha.thu[c] || aff.sao < gt) return { ok: false, sao: aff.sao }; aff.sao -= gt; aff.nha.thu[c] = { an: Object.values(aff.nha.thu).filter((q) => !q.an).length >= VETHU.TOIDA }; lateAff(); return { ok: true, sao: aff.sao }; } const g = typeof k === 'string' && Object.hasOwn(DODAT.DO, k) ? DODAT.DO[k].gia : 0; if (!g || aff.nha.do[k] || aff.sao < g) return { ok: false, sao: aff.sao }; aff.sao -= g; aff.nha.do[k] = { x: 0.6, an: false, den: null }; lateAff(); return { ok: true, sao: aff.sao }; }
/* ---- Thời tiết thật ---- */
let troi = null, troiLoi = false, troiHen = null, troiLan = 0;
const troiNow = () => (cfg.noiO && troi && Date.now() - troi.luc < 5400000 ? troi : null); // quá 90 phút thì coi như không biết
function sendTroi() { if (alive(win)) win.webContents.send('troi', troiNow()); if (alive(panel) && panel.isVisible()) panel.webContents.send('menu:troi', { noiO: cfg.noiO, troi: troiNow(), loi: troiLoi }); }
async function hoiTroi() { // 30 phút hỏi một lần; mất mạng thì 10 phút sau thử lại, trong lúc đó thời tiết vẫn tự chọn ngẫu nhiên
  clearTimeout(troiHen); const lan = ++troiLan; if (!cfg.noiO || cfg.thoiTiet === false) { troi = null; troiLoi = false; sendTroi(); return; }
  let r = null; try { r = await meteo.xem(cfg.noiO); } catch {} if (lan !== troiLan) return;
  if (r) troi = r; troiLoi = !r; sendTroi(); troiHen = setTimeout(hoiTroi, r ? 1800000 : 600000);
}
function macVo(id, vai) { // ai đóng vai gì: chọn đồ cho từng vai từ tủ, thiếu món nào thì thôi
  const v = PLAYS.find((q) => q.id === id), ks = v && [v.a, v.b, v.c].filter(Boolean); if (!v || !Array.isArray(vai) || vai.length !== ks.length || new Set(vai).size !== ks.length || !vai.every((c) => isDrawn(c) && cast().includes(c))) return null; const out = [];
  for (const [i, k] of ks.entries()) { const w = {}, cur = wearOf(vai[i]); for (const n of SETS.find((q) => q.id === k).need) { const l = (Array.isArray(n) ? n : [n]).filter((j) => owns(j, vai[i])), it = l.find((j) => Object.values(cur).includes(j)) || l[0]; if (!it) return null; w[WEAR[it].slot] = it; } out.push({ npc: vai[i], w }); }
  return out;
}
function toggleMate(id) { // thả thêm hoặc cho về, không cần nạp lại
  const l = cfg.banDongHanh; if (l.includes(id)) cfg.banDongHanh = l.filter((k) => k !== id); else if (id !== cfg.nhanVat && l.length < 3) cfg.banDongHanh = [...l, id]; else return;
  saveCfg(); refreshTray(); win.webContents.send('cast', cast()); menuMoi();
}
function menuMoi() { if (alive(panel) && panel.isVisible()) panel.webContents.send('menu:data', { ...menuData(), doiNguoi: true }); } // đổi người trong lúc menu đang mở: vẽ lại hết, khỏi tắt mở lại
function pickChar(id) { cfg.banDongHanh = cfg.banDongHanh.map((k) => (k === id ? cfg.nhanVat : k)); cfg.nhanVat = id; saveCfg(); refreshTray(); if (box) box.dang = []; win.webContents.reload(); menuMoi(); }

// Không để Windows coi cửa sổ là "bị che" rồi ngừng vẽ
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion'); for (const k of ['disable-component-update', 'disable-background-networking', 'disable-domain-reliability', 'no-pings']) app.commandLine.appendSwitch(k); app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND'); app.commandLine.appendSwitch('no-proxy-server'); // lõi trình duyệt không được tự gọi ra mạng

/* Hai cửa sổ:
   - win: lớp vẽ phủ màn hình, LUÔN cho chuột xuyên qua nên không bao giờ chặn ứng dụng khác.
   - pad: cửa sổ nhỏ gần như trong suốt, vừa bằng nhân vật và đi theo nó, chỉ để nhận chuột. */
let music = null, musicAt = 0, musicStay = false, musicWatch = null, photo = null, aimed = false, pad = null, box = null, boxAt = 0, last = '', padKey = '', reloadAt = 0, away = false, held = false;
function cursorIn() { const b = win.getBounds(), c = screen.getCursorScreenPoint(); return { x: c.x - b.x, y: c.y - b.y }; }
const alive = (w) => w && !w.isDestroyed();
const inBox = (b, c) => c.x >= b[0] && c.x <= b[2] && c.y >= b[1] && c.y <= b[3];
function tick() {
  if (!alive(win) || !alive(pad)) return;
  try {
    const now = Date.now(), b = win.getBounds(), c = cursorIn();
    if (box) { // ô nhận chuột nhảy tới vật nằm dưới con trỏ; không có thì đứng chờ ở nhân vật
      const t = box.held >= 0 ? box.boxes[box.held] : box.boxes.find((k) => inBox(k, c)) || box.boxes[box.boxes.length - 1];
      const q = t ? { x: Math.round(b.x + t[0]), y: Math.round(b.y + t[1]), width: Math.max(20, Math.round(t[2] - t[0])), height: Math.max(20, Math.round(t[3] - t[1])) } : { x: b.x - 400, y: b.y - 400, width: 20, height: 20 };
      const sight = !!t && box.aim >= 0 && t === box.boxes[box.aim]; if (sight !== aimed) { aimed = sight; pad.webContents.send('cur', sight); } // đổi con trỏ thành tâm ngắm
      const key = [q.x, q.y, q.width, q.height].join();
      if (key !== padKey) { padKey = key; pad.setBounds(q); if (!pad.isVisible()) pad.showInactive(); }
    }
    const k = c.x + ',' + c.y;
    if (k !== last) { last = k; stillAt = now; win.webContents.send('ptr', { type: 'move', ...c }); }
    tickPerch(b);
    if (!away && box && now - boxAt > 10000 && now - reloadAt > 60000) recover(true);
  } catch (e) { console.error(e); }
}

/* ---- Cửa sổ của các ứng dụng khác ---- */
let reader = null, stillAt = Date.now(), effort = 0, fullFor = 0, worldNow = null, perchKey = '';
if (process.platform === 'win32') { try { reader = createReader(require('koffi')); } catch (e) { console.error('Không đọc được cửa sổ:', e.message); } }
const toDip = (r) => { const q = screen.screenToDipRect(null, { x: r.x, y: r.y, width: r.w, height: r.h }), b = win.getBounds(); return { x: q.x - b.x, y: q.y - b.y, w: q.width, h: q.height }; };
function tickPerch(b) { // cửa sổ đang có nhân vật đứng: theo dõi từng khung hình để đi theo khi bị kéo
  if (!reader || !box || !box.perch || !box.perch.length) return;
  const list = box.perch.map((id) => { const q = reader.rect(id); return q && { id, ...toDip(q) }; }).filter(Boolean), key = JSON.stringify(list);
  if (key !== perchKey) { perchKey = key; win.webContents.send('perch', list); }
}
let shown = false, worldKey = '', placeTick = 0;
function tickWorld() {
  if (!alive(win) || away) return;
  try {
    if (++placeTick % 8 === 0) keepPlace();
    if (shown && placeTick % 4 === 0) { try { keepTop(); } catch (e) { console.error(e); } }
    const now = Date.now(), b = win.getBounds(); let wins = [], front = null, full = false;
    if (reader) {
      const all = reader.list().map((w) => ({ id: w.id, ...toDip(w) }));
      if (cfg.cuaSo) wins = visibleSegments(all).filter((w) => w.segs.length && w.y > 40);
      front = all.find((w) => w.w >= 400 && w.h >= 300) || null; // cửa sổ lớn nằm trên cùng
      if (front) { const d = screen.getPrimaryDisplay().bounds; full = !!cfg.nhinCung && front.x + b.x <= d.x + 1 && front.y + b.y <= d.y + 1 && front.x + front.w + b.x >= d.x + d.width - 1 && front.y + front.h + b.y >= d.y + d.height - 1; }
    }
    // Có nhập liệu mà chuột đứng yên = đang gõ phím hoặc bấm nút chơi game. Không cần biết phím nào.
    const active = cfg.nhinCung && powerMonitor.getSystemIdleTime() < 1 && now - stillAt > 900;
    effort = Math.max(0, Math.min(14, effort + (active ? 0.25 : -0.09))); fullFor = full ? fullFor + 0.25 : 0;
    const busy = worldNow && worldNow.busy ? effort > 1 : effort >= 5;
    worldNow = { wins, busy, full: fullFor > 4, focus: front }; const key = JSON.stringify(worldNow);
    if (key !== worldKey) { worldKey = key; win.webContents.send('world', worldNow); }
  } catch (e) { console.error(e); }
}
let topFixes = 0;
const hwnd = (w) => Number(w.getNativeWindowHandle().readBigInt64LE(0));
function keepTop() { // NPC phải luôn nằm trên các cửa sổ khác
  if (!win.isVisible()) win.showInactive(); let lost = false;
  for (const w of [win, music, pad, panel]) { // pad sau win để luôn nhận được chuột
    if (!alive(w) || !w.isVisible()) continue; if (reader) { if (reader.keepTop(hwnd(w))) { lost = true; if (w === win && alive(pad) && pad.isVisible()) pad.moveTop(); } } else if (placeTick % 20 === 0) w.setAlwaysOnTop(true, 'screen-saver');
  }
  if (lost) topFixes++;
}
function recover(reload) {
  if (!alive(win)) return;
  held = false; padKey = ''; place(); win.setIgnoreMouseEvents(true);
  for (const w of [win, pad]) if (alive(w)) { w.setAlwaysOnTop(true, 'screen-saver'); w.moveTop(); }
  if (reload) { reloadAt = boxAt = Date.now(); win.webContents.reload(); }
}

let win, tray;

let fixes = 0;
function keepPlace() { // Windows đôi khi tự dời cửa sổ sau khi đổi độ phân giải, cắm thêm màn hình hay ngủ dậy
  const a = screen.getPrimaryDisplay().workArea, b = win.getBounds(); if (['x', 'y', 'width', 'height'].every((k) => Math.abs(a[k] - b[k]) <= 2)) { fixes = 0; return; } if (fixes++ < 5) win.setBounds(a);
}
function place() {
  fixes = 0;
  if (win && !win.isDestroyed()) win.setBounds(screen.getPrimaryDisplay().workArea);
}
function pushCfg() { saveCfg(); win.webContents.send('config', cfg); refreshTray(); }

function reloadAll() { loadFits(); if (alive(panel)) panel.webContents.send('tu', fits.list); cfg = loadCfg(); refreshTray(); win.webContents.reload(); }
const DRAWN = [{ id: 'linhnhi', label: 'Linh Nhi' }, { id: 'lunette', label: 'Lunette' }, { id: 'mai', label: 'Mai' }], isDrawn = (id) => DRAWN.some((c) => c.id === id); // nhân vật vẽ sẵn: mặc được đồ, có quà thân thiết
const allChars = () => [...DRAWN, ...imageChars()];

// Menu ở khay hệ thống (dự phòng, dùng kiểu mặc định của Windows)
function buildMenu() {
  const check = (label, key) => ({
    label, type: 'checkbox', checked: !!cfg[key], click: () => { cfg[key] = !cfg[key]; pushCfg(); }
  });
  const radio = (label, key, value) => ({
    label, type: 'radio', checked: cfg[key] === value, click: () => { cfg[key] = value; pushCfg(); }
  });
  const mates = allChars().filter((c) => c.id !== cfg.nhanVat);
  const act = (label, name) => ({ label, click: () => win.webContents.send('act', name) });
  const items = [
    { label: 'Hành động', submenu: [act('Nhảy lên', 'jump'), act('Nhảy múa', 'dance'), act('Vẫy tay', 'happy'), act('Vươn vai', 'stretch'), act('Ngồi', 'sit'), act('Ngủ', 'sleep'), act('Cho ăn (mini game)', 'food'), act('Đuổi bắt (mini game)', 'tag'), act('Hứng sao (mini game)', 'stars'), act('Câu cá (mini game)', 'cau'), act('Đấu súng (mini game)', 'gun'), act('Hộp nhạc', 'nhac'), { label: 'Chụp ảnh kỷ niệm', click: openPhoto }, { label: 'Lật thẻ (mini game)', submenu: [['Dễ', 'de'], ['Trung Bình', 'tb'], ['Khó', 'kho']].map(([label, lv]) => ({ label, click: () => win.webContents.send('act', 'cards', lv) })) }] },
    act('Gọi NPC về giữa màn hình', 'goive'),
    { label: 'Nhân vật', submenu: allChars().map((c) => ({ label: c.label, type: 'radio', checked: cfg.nhanVat === c.id, click: () => pickChar(c.id) })) },
    { label: 'Thả thêm NPC', submenu: mates.map((c) => ({ label: c.label, type: 'checkbox', checked: cfg.banDongHanh.includes(c.id), click: () => toggleMate(c.id) })) },
    { type: 'separator' },
    check('Đứng yên một chỗ', 'dungYen'),
    { label: 'Giọng nói', submenu: [['Líu lo kiểu Nhật', 'liulo'], ['Líu lo kiểu Việt', 'liulo-viet'], ['File mp3', 'file'], ['Tắt', 'tat']].map(([l, v]) => radio(l, 'giong', v)) },
    { label: 'Kích thước', submenu: [['Nhỏ', 140], ['Vừa', 200], ['Lớn', 280], ['Rất lớn', 380]].map(([l, v]) => radio(l, 'chieuCao', v)) },
    { label: 'Tốc độ', submenu: [['Chậm', 40], ['Vừa', 70], ['Nhanh', 130]].map(([l, v]) => radio(l, 'tocDo', v)) },
    { label: 'Âm lượng', submenu: [['25%', 0.25], ['50%', 0.5], ['80%', 0.8], ['100%', 1]].map(([l, v]) => radio(l, 'amLuong', v)) },
    { type: 'separator' },
    { label: 'Mở thư mục ảnh nhân vật', click: () => shell.openPath(DIR_IMG) },
    { label: 'Mở thư mục trang phục', click: () => shell.openPath(DIR_FIT) },
    { label: 'Mở thư mục giọng nói', click: () => shell.openPath(DIR_SND) },
    { label: 'Sửa lời thoại', click: () => shell.openPath(FILE_TXT) },
    check('Ảnh gốc nhìn sang trái', 'anhNhinSangTrai'),
    { label: 'Nạp lại ảnh và giọng', click: reloadAll },
    { type: 'separator' }
  ];
  if (app.isPackaged && process.platform === 'win32') {
    items.push({
      label: 'Khởi động cùng Windows', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
      click: (i) => { app.setLoginItemSettings({ openAtLogin: i.checked }); refreshTray(); }
    });
  }
  items.push({ label: 'Thoát', click: () => app.quit() });
  return Menu.buildFromTemplate(items);
}
/* ---- Bảng menu tự vẽ (menu.html) ---- */
const PANEL_W = 332;
let panel = null, panelAt = null, shownAt = 0, saveTimer = 0;
const canLogin = () => app.isPackaged && process.platform === 'win32';
function createPanel() {
  panel = new BrowserWindow({
    width: PANEL_W, height: 400, transparent: true, frame: false, resizable: false, movable: false, hasShadow: false, maximizable: false, minimizable: false,
    fullscreenable: false, skipTaskbar: true, alwaysOnTop: true, show: false,
    webPreferences: { spellcheck: false, preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false }
  });
  panel.setAlwaysOnTop(true, 'screen-saver');
  panel.loadFile(path.join(__dirname, 'menu.html'));
  panel.on('blur', () => {
    if (Date.now() - shownAt < 200) { setTimeout(() => { if (alive(panel) && panel.isVisible() && !panel.isFocused()) panel.focus(); }, 60); return; }
    closePanel();
  });
  panel.webContents.on('render-process-gone', () => { const p = panel; panel = null; if (alive(p)) p.destroy(); setTimeout(createPanel, 500); });
}
function closePanel() { panelAt = null; if (alive(panel) && panel.isVisible()) panel.hide(); }
/* ---------- Hộp nhạc ---------- */
function songs() { // file nhạc trong thư mục nhac và các thư mục con một cấp
  const out = [], scan = (dir, pre, deep) => { let l = []; try { l = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; } for (const e of l) { if (e.name.startsWith('.')) continue; if (e.isDirectory()) { if (deep) scan(path.join(dir, e.name), pre + e.name + '/', false); } else if (MUSIC[path.extname(e.name).toLowerCase()]) out.push({ id: pre + e.name, name: path.basename(e.name, path.extname(e.name)), dir: pre.slice(0, -1) }); } };
  scan(DIR_MUS, '', true); return out.sort((a, b) => a.id.localeCompare(b.id, 'vi', { numeric: true })).slice(0, 2000);
}
function serveSong(req) { // đưa file nhạc cho trang, có hỗ trợ tua
  const none = new Response('', { status: 404 }); let file;
  try { file = path.resolve(DIR_MUS, decodeURIComponent(new URL(req.url).pathname.slice(1))); } catch { return none; }
  const type = MUSIC[path.extname(file).toLowerCase()], rel = path.relative(DIR_MUS, file); if (!type || rel.startsWith('..') || path.isAbsolute(rel)) return none;
  let size; try { size = fs.statSync(file).size; } catch { return none; }
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || ''), from = m ? (m[1] ? +m[1] : Math.max(0, size - +m[2])) : 0, to = m && m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1, head = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
  if (from > to) return new Response('', { status: 416, headers: { ...head, 'Content-Range': `bytes */${size}` } });
  head['Content-Length'] = String(to - from + 1); if (m) head['Content-Range'] = `bytes ${from}-${to}/${size}`;
  const s = fs.createReadStream(file, { start: from, end: to }); s.on('error', () => {}); return new Response(Readable.toWeb(s), { status: m ? 206 : 200, headers: head });
}
const musicData = () => ({ songs: songs(), am: cfg.amNhac, lap: cfg.lapNhac });
function watchSongs() { // thêm hay xoá file là danh sách đổi theo ngay
  if (musicWatch) return; try { let t = 0; musicWatch = fs.watch(DIR_MUS, { recursive: true }, () => { clearTimeout(t); t = setTimeout(() => { if (alive(music)) music.webContents.send('nhac:ds', musicData()); }, 350); }); musicWatch.on('error', () => { try { musicWatch.close(); } catch {} musicWatch = null; }); } catch { musicWatch = null; }
}
function openMusic(at) {
  try { fs.mkdirSync(DIR_MUS, { recursive: true }); } catch (e) { console.error(e); } watchSongs();
  const show = () => {
    if (!alive(music)) return; const b = win.getBounds(), w = 348, h = 508, x0 = b.x + (at ? at.x : b.width / 2), y0 = b.y + (at ? at.y : b.height), a = screen.getDisplayNearestPoint({ x: Math.round(x0), y: Math.round(y0) }).workArea;
    music.setBounds({ x: Math.round(Math.max(a.x, Math.min(x0 - w / 2, a.x + a.width - w))), y: Math.round(Math.max(a.y, Math.min(y0 - h, a.y + a.height - h))), width: w, height: h }); musicAt = Date.now(); music.webContents.send('nhac:ds', musicData()); music.show(); music.focus(); win.webContents.send('nhac', 'hoi');
  };
  if (alive(music)) { show(); return; }
  music = new BrowserWindow({ width: 348, height: 508, transparent: true, frame: false, resizable: false, hasShadow: false, maximizable: false, minimizable: false, fullscreenable: false, skipTaskbar: true, alwaysOnTop: true, show: false, webPreferences: { spellcheck: false, preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  music.setAlwaysOnTop(true, 'screen-saver'); music.on('closed', () => { music = null; }); music.webContents.once('did-finish-load', show);
  music.on('focus', () => { musicStay = false; }); music.on('blur', () => { if (musicStay || Date.now() - musicAt < 250) return; music.hide(); }); // mở thư mục thì bảng ở lại để bạn thấy bài mới hiện ra
  music.loadFile(path.join(__dirname, 'nhac.html'));
}
function onMusic(type, v) {
  if (type === 'thumuc') { fs.mkdirSync(DIR_MUS, { recursive: true }); musicStay = true; shell.openPath(DIR_MUS); }
  else if (type === 'dong') { if (alive(music)) music.hide(); }
  else if (type === 'am' && VALID.amNhac(v)) { cfg.amNhac = v; win.webContents.send('config', cfg); clearTimeout(saveTimer); saveTimer = setTimeout(saveCfg, 400); }
  else if (type === 'lap' && VALID.lapNhac(v)) { cfg.lapNhac = v; pushCfg(); }
  else if (['bai', 'phat', 'ke', 'truoc', 'tua', 'cat'].includes(type)) { win.webContents.send('nhac', type, v); if (type === 'cat' && alive(music)) music.hide(); }
}
function openPhoto() { // phòng chụp ảnh: một cửa sổ bình thường, đóng là xong
  if (alive(photo)) { if (photo.isMinimized()) photo.restore(); photo.focus(); return; }
  const a = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea, w = Math.min(1220, a.width - 40), h = Math.min(780, a.height - 40);
  photo = new BrowserWindow({
    width: w, height: h, x: a.x + Math.round((a.width - w) / 2), y: a.y + Math.round((a.height - h) / 2), minWidth: 900, minHeight: 560, show: false, backgroundColor: '#fff9f0', title: 'Chụp ảnh kỷ niệm', icon: path.join(__dirname, 'icon.png'),
    webPreferences: { spellcheck: false, preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  photo.setMenu(null); photo.once('ready-to-show', () => photo.show()); photo.on('closed', () => { photo = null; }); photo.webContents.on('will-navigate', (e) => e.preventDefault()); photo.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  photo.loadFile(path.join(__dirname, 'photo.html'));
}
let nhip = null; if (!aff.nhip || typeof aff.nhip !== 'object' || Array.isArray(aff.nhip)) aff.nhip = {};
function xongNhip(r) { // lưu kỷ lục từng bài, thưởng sao theo hạng
  const H = { D: 0, C: 2, B: 4, A: 6, S: 8, SS: 10 }, M = { de: 0.7, tb: 1, kho: 1.4 }; if (!r || typeof r.id !== 'string' || r.id.length > 400 || !(r.hang in H) || !(r.muc in M) || ![r.diem, r.ty, r.max, r.not].every(Number.isFinite)) return null;
  const sao = r.not >= 40 ? Math.round(H[r.hang] * M[r.muc]) : 0, b = Object.hasOwn(aff.nhip, r.id) ? aff.nhip[r.id] : (aff.nhip[r.id] = {}), old = b[r.muc], moi = r.diem > 0 && (!old || r.diem > old.diem); if (moi) b[r.muc] = { diem: Math.round(r.diem), ty: Math.round(r.ty * 10) / 10, hang: r.hang, max: r.max };
  const cs = aff.chiSo, them = (k, v, add) => { cs[k] = add ? (+cs[k] || 0) + v : Math.max(+cs[k] || 0, v); }; them('nhip_xong', 1, true); them('nhip_combo', Math.round(r.max)); if (r.thang) { them('nhip_thang', 1, true); if (r.muc === 'kho') them('nhip_kho', 1); } if (r.not >= 40 && (r.hang === 'S' || r.hang === 'SS')) them('nhip_s', 1);
  aff.sao += sao; lateAff(); checkMarks(); doTask('van', 'nhip'); return { sao, moi, ky: aff.nhip };
}
function openNhip() { // game nhịp cần bàn phím nên mở cửa sổ riêng
  if (alive(nhip)) { if (nhip.isMinimized()) nhip.restore(); nhip.focus(); return; }
  const a = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea, w = Math.min(1180, a.width - 40), h = Math.min(730, a.height - 40);
  nhip = new BrowserWindow({ width: w, height: h, x: a.x + Math.round((a.width - w) / 2), y: a.y + Math.round((a.height - h) / 2), minWidth: 760, minHeight: 500, show: false, backgroundColor: '#2b2140', title: 'Nhịp điệu', icon: path.join(__dirname, 'icon.png'), webPreferences: { spellcheck: false, backgroundThrottling: false, preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  nhip.setMenu(null); nhip.once('ready-to-show', () => { nhip.show(); nhip.focus(); }); nhip.on('closed', () => { nhip = null; if (alive(win)) win.webContents.send('vang', false); }); nhip.webContents.on('will-navigate', (e) => e.preventDefault()); nhip.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  if (alive(win)) { win.webContents.send('nhac', 'dung'); win.webContents.send('vang', true); } nhip.loadFile(path.join(__dirname, 'nhip.html'));
}
const isPng = (b) => b && b.length > 100 && b.length < 80e6 && b.readUInt32BE(0) === 0x89504e47;
function savePhoto(buf) {
  const b = Buffer.from(buf); if (!isPng(b)) return { error: 'Ảnh bị lỗi, chưa lưu được' };
  const d = new Date(), z = (n) => String(n).padStart(2, '0'), stem = `ky-niem ${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}.${z(d.getMinutes())}.${z(d.getSeconds())}`;
  try { fs.mkdirSync(DIR_PIC, { recursive: true }); let name = stem + '.png', i = 2; while (fs.existsSync(path.join(DIR_PIC, name))) name = `${stem} (${i++}).png`; fs.writeFileSync(path.join(DIR_PIC, name), b); doTask('anh', 1); if (alive(win) && !away) win.webContents.send('act', 'cheese'); return { name }; } catch (e) { console.error(e); return { error: 'Không ghi được vào thư mục anh-ky-niem' }; }
}
function openMenu() {
  if (!alive(panel)) return;
  panelAt = screen.getCursorScreenPoint();
  panel.webContents.send('menu:open', menuData()); if (alive(win)) win.webContents.send('mo');
}
function menuData() {
  return { may: { doc: !!reader, tren: topFixes, win: process.platform === 'win32' }, luu: bak.list().slice(0, 14), ngay: daily(), noi: { noiO: cfg.noiO, troi: troiNow(), loi: troiLoi }, dang: (box && box.dang) || [], dan: aff.dan, soNgay: +aff.soNgay || 0, sao: aff.sao, owned: haveAll(), tuLoi: fits.err, bag: aff.tui, moc: aff.moc, bo: aff.bo, vo: aff.vo, ca: aff.ca, vuon: aff.vuon || null, chiSo: aff.chiSo, cast: cast(), cfg, chars: allChars().map(({ id, label }) => ({ id, label, pts: +aff.diem[id] || 0, bac: bondOf(id), own: ownList(id), wear: wearOf(id), drawn: isDrawn(id) })), focus: (box && box.focus) || 0, food: !!(box && box.food), windows: !!reader, login: canLogin() ? app.getLoginItemSettings().openAtLogin : null };
}
function placePanel(h, fresh) {
  const s = cfg.viTriMenu, keep = s && Number.isFinite(s.x) && Number.isFinite(s.y), b = panel.getBounds();
  const at = !fresh ? { x: b.x, y: b.y } : keep ? { x: s.x, y: s.y - 20 } : panelAt || screen.getCursorScreenPoint(), a = screen.getDisplayNearestPoint(at).workArea, height = Math.min(h, a.height);
  let x, y;
  if (!fresh) { x = b.x; y = b.y + b.height - height; } // đổi tab: giữ yên cạnh dưới, nơi có nút tab
  else if (keep) { x = s.x; y = s.y - height; }
  else { x = at.x + 4; y = at.y - 40; if (x + PANEL_W > a.x + a.width) x = at.x - PANEL_W - 4; }
  x = Math.max(a.x, Math.min(x, a.x + a.width - PANEL_W)); y = Math.max(a.y, Math.min(y, a.y + a.height - height));
  panel.setBounds({ x: Math.round(x), y: Math.round(y), width: PANEL_W, height });
}
let panelGrab = null;
function dragPanel(type) {
  if (!alive(panel) || !panel.isVisible()) return; const c = screen.getCursorScreenPoint(), b = panel.getBounds();
  if (type === 'grab') { panelGrab = { dx: b.x - c.x, dy: b.y - c.y, w: PANEL_W, h: b.height, x: b.x, y: b.y }; return; }
  if (type === 'home') { panelGrab = null; cfg.viTriMenu = null; saveCfg(); placePanel(b.height, true); return; }
  const g = panelGrab; if (!g) return;
  const a = screen.getDisplayNearestPoint(c).workArea, x = Math.max(a.x, Math.min(c.x + g.dx, a.x + a.width - g.w)), y = Math.max(a.y, Math.min(c.y + g.dy, a.y + a.height - 90)); // luôn chừa thanh tiêu đề để còn kéo lại
  panel.setBounds({ x, y, width: g.w, height: g.h });
  if (type === 'drop') { panelGrab = null; if (Math.abs(x - g.x) + Math.abs(y - g.y) > 3) { cfg.viTriMenu = { x, y: y + g.h }; saveCfg(); } }
}
function sizePanel(h) { // trang báo chiều cao, rồi mới đặt vị trí và hiện
  if (!alive(panel) || !panelAt || !(h > 0)) return;
  const fresh = !panel.isVisible(); placePanel(Math.round(h), fresh);
  if (fresh) { shownAt = Date.now(); panel.show(); panel.moveTop(); panel.focus(); }
}
const VALID = {
  noiO: meteo.hop,
  thoiTiet: (v) => typeof v === 'boolean',
  amNhac: (v) => Number.isFinite(v) && v >= 0 && v <= 1, lapNhac: (v) => ['ke', 'mot', 'tron'].includes(v),
  sinhNhat: (v) => v === '' || (/^\d{1,2}\/\d{1,2}$/.test(v) && (([d, m]) => m >= 1 && m <= 12 && d >= 1 && d <= new Date(2024, m, 0).getDate())(v.split('/').map(Number))),
  chieuCao: (v) => v >= 120 && v <= 420, tocDo: (v) => v >= 20 && v <= 200, amLuong: (v) => v >= 0 && v <= 1, nhacNghiMoiPhut: (v) => v >= 0 && v <= 600,
  giong: (v) => ['liulo', 'liulo-viet', 'file', 'tat'].includes(v), dungYen: (v) => typeof v === 'boolean', baoGio: (v) => typeof v === 'boolean', quanTam: (v) => typeof v === 'boolean', cuaSo: (v) => typeof v === 'boolean', nhinCung: (v) => typeof v === 'boolean', anhNhinSangTrai: (v) => typeof v === 'boolean'
};
function onMenu(type, v) {
  if (type === 'size') sizePanel(v);
  else if (['grab', 'drag', 'drop', 'home'].includes(type)) dragPanel(type);
  else if (type === 'act') { closePanel(); const a = Array.isArray(v) ? v : [v]; if (a[0] === 'photo') { openPhoto(); return; } if (a[0] === 'nhip') { openNhip(); return; } if (a[0] === 'vo' && a[1]) { const m = macVo(a[1].id, a[1].vai); if (m) win.webContents.send('act', 'vo', { id: a[1].id, mac: m }); return; } win.webContents.send('act', a[0], a[1]); }
  else if (type === 'timnoi') { const q = String(v || ''); meteo.tim(q).then((l) => ({ q, l }), () => ({ q, loi: true })).then((r) => { if (alive(panel)) panel.webContents.send('menu:noi', r); }); }
  else if (type === 'nho') themDan(v);
  else if (type === 'nhobo') xongDan(v, 'xong');
  else if (type === 'try') win.webContents.send('act', 'voice');
  else if (type === 'restore') restore(v);
  else if (type === 'char') { if (allChars().some((c) => c.id === v)) pickChar(v); }
  else if (type === 'mate') { if (allChars().some((c) => c.id === v)) toggleMate(v); }
  else if (type === 'wear' && v && WEAR[v.item] && allChars().some((c) => c.id === v.npc)) { // chưa có thì mua, có rồi thì mặc / cởi
    const it = WEAR[v.item]; if (!owns(v.item, v.npc)) { if (it.npc || !it.price || aff.sao < it.price) return; aff.sao -= it.price; aff.do.push(v.item); }
    const w = aff.mac[v.npc] = wearOf(v.npc); if (w[it.slot] === v.item) delete w[it.slot]; else { w[it.slot] = v.item; doTask('mac', 1); checkSet(v.npc); }
    saveAff(); win.webContents.send('wear', v.npc, wearOf(v.npc), it.slot); panel.webContents.send('menu:data', menuData());
  }
  else if (type === 'login') { if (canLogin()) { app.setLoginItemSettings({ openAtLogin: !!v }); refreshTray(); } }
  else if (type === 'set' && v && VALID[v.key] && VALID[v.key](v.value)) {
    cfg[v.key] = v.value; win.webContents.send('config', cfg);
    clearTimeout(saveTimer); saveTimer = setTimeout(() => { saveCfg(); refreshTray(); }, 300); if (v.key === 'noiO') troi = null; if (v.key === 'noiO' || v.key === 'thoiTiet') hoiTroi();
  } else if (type === 'do') {
    closePanel();
    if (v === 'img') shell.openPath(DIR_IMG); else if (v === 'snd') shell.openPath(DIR_SND); else if (v === 'txt') shell.openPath(FILE_TXT);
    else if (v === 'fit') { try { outfit.makeDirs(DIR_FIT); } catch {} shell.openPath(DIR_FIT); }
    else if (v === 'bak') { try { fs.mkdirSync(DIR_BAK, { recursive: true }); } catch {} shell.openPath(DIR_BAK); }
    else if (v === 'reload') { if (saveTimer) { clearTimeout(saveTimer); saveCfg(); } reloadAll(); }
    else if (v === 'quit') { saveCfg(); app.quit(); }
  }
}
function refreshTray() { if (tray) tray.setContextMenu(buildMenu()); }

function createWindow() {
  win = new BrowserWindow({
    ...screen.getPrimaryDisplay().workArea,
    transparent: true, frame: false, resizable: false, movable: false, hasShadow: false,
    skipTaskbar: true, alwaysOnTop: true, focusable: false, show: false,
    webPreferences: { spellcheck: false,
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required'
    }
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.loadFile(path.join(__dirname, 'index.html'));
  win.setIgnoreMouseEvents(true);
  win.once('ready-to-show', () => { place(); win.showInactive(); shown = true; });
  win.webContents.on('render-process-gone', () => setTimeout(() => recover(true), 1000));

  pad = new BrowserWindow({
    x: 0, y: 0, width: 20, height: 20, minWidth: 1, minHeight: 1, transparent: true, frame: false, resizable: false, movable: false, hasShadow: false,
    maximizable: false, minimizable: false, fullscreenable: false, skipTaskbar: true, alwaysOnTop: true, focusable: false, show: false,
    webPreferences: { spellcheck: false, preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false }
  });
  pad.setAlwaysOnTop(true, 'screen-saver');
  pad.loadFile(path.join(__dirname, 'pad.html'));
  pad.webContents.on('render-process-gone', () => setTimeout(() => { if (alive(pad)) pad.webContents.reload(); }, 500));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.whenReady().then(() => {
    for (const d of [DIR_IMG, DIR_SND]) { try { fs.mkdirSync(d, { recursive: true }); } catch {} }
    if (!fs.existsSync(FILE_CFG)) saveCfg();

    ipcMain.handle('tu', () => fits.list);
    ipcMain.handle('load', () => ({
      nha: aff.nha, vuon: aff.vuon || null, choi: alive(nhip), nho: danDue(), vang: ((v) => { vang = 0; return v; })(vang), troi: troiNow(), moi: !aff.daChao, ca: aff.ca, trum: +aff.chiSo.cau_trum || 0, bong: +aff.chiSo.bong_dem || 0, sung: [+aff.chiSo.sung_tran || 0, +aff.chiSo.sung_doi || 0], cfg, le: aff.le && typeof aff.le === 'object' ? aff.le : {}, chars: cast().map(charData), best: +aff.kyLucChoAn || 0, tally: aff.duoiBat && Number.isFinite(aff.duoiBat.ban) && Number.isFinite(aff.duoiBat.npc) ? aff.duoiBat : null, world: worldNow, ...loadTexts(), sounds: loadDir(DIR_SND, 'audio')
    }));
    session.defaultSession.setSpellCheckerEnabled(false); session.defaultSession.setSpellCheckerLanguages([]);
    session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_d, cb) => cb({ cancel: true })); // giao diện không được ra mạng; chỉ thoitiet.js được, khi đã chọn thành phố
    protocol.handle('nhac', serveSong);
    ipcMain.handle('nhac:ds', () => songs()); ipcMain.on('nhac', (_e, type, v) => onMusic(type, v)); ipcMain.on('nhac:mo', (_e, at) => openMusic(at && Number.isFinite(at.x) && Number.isFinite(at.y) ? at : null));
    ipcMain.on('nhac:tt', (_e, s) => { if (alive(music) && music.isVisible()) music.webContents.send('nhac:tt', s); }); ipcMain.on('nhac:tat', () => { if (alive(music)) music.hide(); });
    ipcMain.handle('photo', () => ({ cfg, all: allChars().map(({ id, label }) => ({ id, label })), cast: cast(), have: haveAll(), bac: Object.fromEntries(DRAWN.map((c) => [c.id, bondOf(c.id)])), own: Object.fromEntries(DRAWN.map((c) => [c.id, ownList(c.id)])) }));
    ipcMain.handle('photo:save', (_e, buf) => savePhoto(buf));
    ipcMain.handle('photo:copy', async (_e, buf) => { const b = Buffer.from(buf); if (!isPng(b)) return false; try { await clipboard.write([new ClipboardItem({ 'image/png': new Blob([b], { type: 'image/png' }) })]); return true; } catch (e) { console.error(e); return false; } });
    ipcMain.on('vuon', (_e, d) => { if (aff.vuon) { aff.vuon = sachVuon(d, aff.vuon.o.length); const s = Object.values(aff.vuon.so), n = s.reduce((x, q) => x + q[0], 0), cs = aff.chiSo; if (n !== cs.vuon_hai) { cs.vuon_hai = n; cs.vuon_loai = s.length; cs.vuon_vang = s.reduce((x, q) => x + q[2], 0); checkMarks(); } lateAff(); } }); ipcMain.handle('vuon:mua', (_e, k, c) => muaVuon(k, c)); ipcMain.handle('vuon:sao', () => aff.sao); ipcMain.on('nha', (_e, d) => { aff.nha = sachNha(d, Object.keys(aff.nha.do), Object.keys(aff.nha.thu)); lateAff(); }); ipcMain.handle('nha:mua', (_e, k) => muaNha(k));
    ipcMain.handle('nhip', () => { const id = isDrawn(cfg.nhanVat) ? cfg.nhanVat : (cast().find(isDrawn) || 'linhnhi'); const doi = [id, ...cast().filter((c) => c !== id && isDrawn(c))]; return { cfg, songs: songs(), npc: { id, ten: DRAWN.find((c) => c.id === id).label }, doi: doi.map((c) => ({ id: c, wear: wearOf(c) })), tu: fits.list, ky: aff.nhip }; }); ipcMain.handle('nhip:xong', (_e, r) => xongNhip(r)); ipcMain.on('nhip:tre', (_e, v) => { if (Number.isFinite(v) && Math.abs(v) <= 400) { cfg.nhipTre = Math.round(v); clearTimeout(saveTimer); saveTimer = setTimeout(saveCfg, 400); } });
    ipcMain.on('photo:dir', () => { fs.mkdirSync(DIR_PIC, { recursive: true }); shell.openPath(DIR_PIC); });
    ipcMain.handle('char', (_e, id) => charData(id));
    ipcMain.on('box', (_e, b) => { box = b; boxAt = Date.now(); });
    ipcMain.on('pad', (_e, type) => {
      if (!alive(win)) return;
      if (type === 'menu') { openMenu(); return; }
      if (type === 'up' && !held) return;
      if (type === 'down') held = true;
      if (type === 'up') held = false;
      win.webContents.send('ptr', { type, ...cursorIn() });
    });

    ipcMain.on('aff', (_e, id, pts) => { if (typeof id === 'string' && Number.isFinite(pts)) { aff.diem[id] = Math.round(pts); lateAff(); checkBond(id); } });
    ipcMain.on('tally', (_e, o) => { if (o && Number.isFinite(o.ban) && Number.isFinite(o.npc)) { aff.duoiBat = { ban: o.ban, npc: o.npc }; lateAff(); } });
    ipcMain.on('stat', (_e, k, v) => { const m = MARKS.find((q) => q.stat === k); if (!m || !Number.isFinite(v) || v < 0 || v > 9999) return; const o = +aff.chiSo[k] || 0; aff.chiSo[k] = m.add ? o + (m.add === 'v' ? Math.round(v) : 1) : Math.max(o, Math.round(v)); lateAff(); checkMarks(); });
    ipcMain.handle('tuisao', (_e, id) => { if (!allChars().some((c) => c.id === id) || bondOf(id) < 4 || aff.tuiSao[id] === dayKey()) return false; aff.tuiSao[id] = dayKey(); lateAff(); return true; });
    ipcMain.on('viec', (_e, k, v) => { if (typeof k === 'string') doTask(k, v); });
    ipcMain.on('le', (_e, id, key) => { if (MARKS.some((m) => m.stat === 'dip_' + id) && /^\d+-\d+-\d+$/.test(key)) { aff.le = { ...aff.le, [id]: key }; lateAff(); if (id === 'tet' && !aff.do.includes('aodaido')) { aff.do.push('aodaido'); win.webContents.send('mark', { bond: true, title: 'Quà Tết', npc: cfg.nhanVat, item: 'aodaido', text: 'Áo dài đỏ mai vàng' }); } } });
    ipcMain.on('stars', (_e, n) => { if (Number.isFinite(n) && n > 0 && n <= 500) { aff.sao += Math.round(n); lateAff(); } });
    ipcMain.on('bag', (_e, id) => { if (BAG[id]) { aff.tui[id] = (+aff.tui[id] || 0) + 1; lateAff(); checkMarks(); } });
    ipcMain.on('best', (_e, s) => { if (Number.isFinite(s)) { aff.kyLucChoAn = s; lateAff(); } });
    ipcMain.on('ca', (_e, id, kg) => { // câu được cá: ghi vào sổ, giữ con nặng nhất
      const s = Object.hasOwn(SOCA.CA, id) && SOCA.CA[id]; if (!s || !Number.isFinite(kg) || kg <= 0 || kg > s.kg[1] + 1) return; const q = Array.isArray(aff.ca[id]) ? aff.ca[id] : [0, 0]; aff.ca[id] = [(+q[0] || 0) + 1, Math.max(+q[1] || 0, kg)];
      aff.chiSo.cau_loai = Object.keys(SOCA.CA).filter((k) => aff.ca[k]).length; lateAff(); checkMarks();
    });
    ipcMain.on('chao', () => { if (aff.daChao) return; aff.daChao = true; aff.sao += 20; saveAff(); win.webContents.send('mark', { bond: true, back: true, title: 'Chào mừng bạn mới!', text: 'Quà làm quen  +20 ★' }); });
    ipcMain.on('vo', (_e, id) => { // diễn xong một vở lần đầu thì thưởng
      const v = PLAYS.find((q) => q.id === id); if (!v || aff.vo.includes(id)) return; aff.vo.push(id); aff.sao += PLAY_STARS; saveAff(); win.webContents.send('mark', { bond: true, back: true, title: `Vở diễn: ${v.name}`, text: `Lần đầu diễn xong  +${PLAY_STARS} ★` });
    });
    ipcMain.on('menu', (_e, type, v) => onMenu(type, v));

    createWindow(); createPanel(); setTimeout(hoiTroi, 4000); setTimeout(gapNhau, 5000); setInterval(gapNhau, 600000); setInterval(() => { const l = danDue(); if (l.length && alive(win)) win.webContents.send('nho', l); }, 5000);
    ipcMain.on('nho', (_e, id, viec) => xongDan(id, viec));
    if (restored) { saveAff(); setTimeout(() => { if (alive(win)) win.webContents.send('mark', { bond: true, back: true, title: 'Đã lấy lại dữ liệu', text: `Dùng bản sao lưu ${new Date(restored).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}` }); }, 9000); }
    setTimeout(backup, 20000); setInterval(backup, 600000);
    setInterval(tick, 16); setInterval(tickWorld, 250); setTimeout(checkMarks, 9000); setTimeout(() => cast().forEach(checkBond), 10000);
    setInterval(() => { if (alive(win) && !away && !daily().bao) win.webContents.send('viecmoi'); }, 25000); // nhắc một lần mỗi ngày, lúc NPC đang rảnh
    for (const ev of ['suspend', 'lock-screen']) powerMonitor.on(ev, () => { away = true; });
    for (const ev of ['resume', 'unlock-screen']) powerMonitor.on(ev, () => { away = false; boxAt = Date.now(); setTimeout(() => recover(false), 500); clearTimeout(troiHen); troiHen = setTimeout(hoiTroi, 20000); });
    try {
      tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'icon.png')).resize({ width: 32, height: 32 }));
      tray.setToolTip('Trợ lý chibi');
      tray.on('click', openMenu);
      refreshTray();
    } catch (e) { console.error(e); }
    for (const ev of ['display-metrics-changed', 'display-added', 'display-removed']) screen.on(ev, place);
  });
  const bye = () => { if (leaving) return; if (affTimer) saveAff(); backup(); }; app.on('before-quit', bye); app.on('browser-window-created', (_e, w) => w.on('session-end', bye)); // cả khi Windows tắt máy hoặc đăng xuất
  app.on('window-all-closed', () => app.quit());
}
