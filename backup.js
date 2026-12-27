// Ghi file an toàn và tự sao lưu dữ liệu chơi.
// Mỗi ngày một bản trong thư mục sao-luu, bản của hôm nay được cập nhật dần. Giữ 10 bản gần nhất và bản cuối của 3 tháng trước đó.
const fs = require('fs'), path = require('path');
const KEEP = 10, MONTHS = 3, NAME = /^\d{4}-\d\d-\d\d(_\d{4,6})?\.json$/;
const pad = (n) => String(n).padStart(2, '0');
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const count = (a) => (Array.isArray(a) ? a.length : 0);

// Ghi ra file tạm, đẩy hẳn xuống đĩa rồi mới đổi tên: cúp điện lúc nào cũng còn nguyên bản cũ hoặc bản mới
function writeSafe(file, data) {
  const s = JSON.stringify(data, null, 2), tmp = file + '.tmp';
  try {
    const h = fs.openSync(tmp, 'w'); try { fs.writeSync(h, s); fs.fsyncSync(h); } finally { fs.closeSync(h); }
    for (let i = 0; ; i++) { try { fs.renameSync(tmp, file); break; } catch (e) { if (i >= 3) throw e; } } // trình diệt virus đôi khi giữ file trong chốc lát
    return true;
  } catch (e) { console.error(e); }
  try { fs.writeFileSync(file, s); try { fs.unlinkSync(tmp); } catch {} return true; } catch (e) { console.error(e); return false; }
}
function parse(file) { // { ok, data } hoặc { missing }
  let s; try { s = fs.readFileSync(file, 'utf8'); } catch (e) { return { missing: e.code === 'ENOENT' }; }
  try { const data = JSON.parse(s.replace(/^\uFEFF/, '')); return { ok: isObj(data), data }; } catch { return {}; }
}

class Backup {
  constructor(dir) { this.dir = dir; this.last = ''; }
  names() { try { return fs.readdirSync(this.dir).filter((n) => NAME.test(n)).sort((a, b) => this.time(b) - this.time(a)); } catch { return []; } }
  time(n) { try { return fs.statSync(path.join(this.dir, n)).mtimeMs; } catch { return 0; } }
  read(n) { if (!NAME.test(n)) return null; const r = parse(path.join(this.dir, n)); return r.ok && isObj(r.data.du) ? r.data : null; }
  list() { return this.names().map((n) => { const d = this.read(n); return d && { id: n, luc: +d.luc || this.time(n), sao: Math.round(+d.du.sao || 0), mon: count(d.du.do), moc: count(d.du.moc) }; }).filter(Boolean).sort((a, b) => b.luc - a.luc); }
  // Đọc file chính; hỏng hoặc mất thì lấy bản sao lưu mới nhất còn đọc được. key: 'du' dữ liệu chơi, 'cai' cài đặt
  load(file, key) {
    const r = parse(file); if (r.ok) return { data: r.data }; if (r.missing && key === 'cai') return { data: null }; // xoá cai-dat.json là cách đặt lại cài đặt
    const t = parse(file + '.tmp'); let from = t.ok ? { luc: Date.now(), data: t.data } : null;
    if (!from) for (const q of this.list()) { const d = this.read(q.id); if (d && isObj(d[key])) { from = { luc: q.luc, data: d[key] }; break; } }
    if (!r.missing) try { fs.copyFileSync(file, file.replace(/\.json$/, '.hong.json')); } catch {} // giữ lại file hỏng để còn xem được
    if (from) writeSafe(file, from.data);
    return from ? { data: from.data, luc: from.luc } : { data: null };
  }
  save(du, cai, extra) { // extra: luôn tạo bản riêng, dùng trước khi khôi phục
    const body = JSON.stringify([du, cai]); if (!extra && body === this.last) return false;
    try { fs.mkdirSync(this.dir, { recursive: true }); } catch (e) { console.error(e); return false; }
    const d = new Date(), day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, hm = `_${pad(d.getHours())}${pad(d.getMinutes())}`; let name = day + '.json';
    const free = () => { for (const k of [hm, hm + pad(d.getSeconds())]) if (!fs.existsSync(path.join(this.dir, day + k + '.json'))) return day + k + '.json'; return day + hm + pad(d.getSeconds()) + '.json'; };
    if (extra) name = free();
    else { const old = this.read(name); // số món đồ tự dưng ít đi là có chuyện lạ: cất bản cũ sang tên khác, không ghi đè
      if (old && (count(old.du.do) < 1 ? 0 : count(old.du.do) > count(du.do) || count(old.du.moc) > count(du.moc))) try { fs.renameSync(path.join(this.dir, name), path.join(this.dir, free())); } catch (e) { console.error(e); } }
    if (!writeSafe(path.join(this.dir, name), { luc: d.getTime(), du, cai })) return false;
    if (!extra) this.last = body; this.prune(); return true;
  }
  prune() {
    const l = this.list(), seen = new Set(l.slice(0, KEEP).map((q) => q.id.slice(0, 7))), month = []; // bản đọc không được thì để yên, không tự xoá
    for (const q of l.slice(KEEP)) { const m = q.id.slice(0, 7); if (!seen.has(m) && month.length < MONTHS) { seen.add(m); month.push(m); continue; } try { fs.unlinkSync(path.join(this.dir, q.id)); } catch {} }
  }
}
module.exports = { Backup, writeSafe };
