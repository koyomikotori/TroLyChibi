// Trang phục tự làm: ảnh thả vào trang-phuc/<ô>/ thành món đồ trong tủ.
//   Ten mon.png         nhìn từ trước (bắt buộc)     Ten mon-ngang.png   nhìn ngang, mặt quay sang phải
//   Ten mon-sau.png     nhìn từ sau                  Ten mon.json        tuỳ chỉnh: gia, x, y, co, lapLanh
// Ảnh đúng 1200x1400 (vẽ đè lên khung mẫu) thì tự khớp vị trí; cỡ khác thì được đặt vừa vào ô.
const fs = require('fs'), path = require('path');
const O = ['dau', 'mat', 'co', 'tay', 'chan', 'ao', 'lung'], MIME = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml' };
const KHUNG = [-22, -60, 300, 350], MAX = 3e6, NHIEU = 200; // vùng của khung mẫu trong toạ độ nhân vật
const HOP = { // [x, y, rộng, cao, canh ảnh] trong toạ độ nhân vật; tay tính từ bàn tay, chân tính từ cổ chân
  dau: { f: [22, -72, 196, 152, 'xMidYMax'], s: [30, -72, 180, 152, 'xMidYMax'], b: [22, -72, 196, 152, 'xMidYMax'] },
  mat: { f: [62, 88, 124, 62, 'xMidYMid'], s: [112, 88, 74, 62, 'xMaxYMid'], b: null },
  co: { f: [76, 146, 92, 70, 'xMidYMin'], s: [84, 146, 80, 70, 'xMidYMin'], b: [76, 146, 92, 70, 'xMidYMin'] },
  tay: { f: [-46, -104, 92, 128, 'xMidYMax'] }, chan: { f: [-21, -26, 50, 40, 'xMidYMax'] },
  ao: { f: [60, 148, 124, 104, 'xMidYMin'], s: [74, 148, 96, 104, 'xMidYMin'], b: [60, 148, 124, 104, 'xMidYMin'] },
  lung: { f: [14, 120, 216, 160, 'xMidYMid'], s: [2, 120, 130, 160, 'xMidYMid'], b: [14, 120, 216, 160, 'xMidYMid'] }
};
const num = (v, lo, hi, d) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);
function size(buf, ext) { // đọc cỡ ảnh PNG, đủ để nhận ra khung mẫu
  return ext === '.png' && buf.length > 24 && buf.toString('latin1', 1, 4) === 'PNG' ? [buf.readUInt32BE(16), buf.readUInt32BE(20)] : [0, 0];
}
function scan(dir) {
  const out = [], err = [];
  for (const slot of O) {
    let names; try { names = fs.readdirSync(path.join(dir, slot)).filter((n) => MIME[path.extname(n).toLowerCase()]).sort((a, b) => a.localeCompare(b, 'vi')); } catch { continue; }
    const by = {}; for (const n of names) { const ext = path.extname(n), stem = path.basename(n, ext).normalize('NFC'), m = /^(.+?)-(ngang|sau)$/i.exec(stem), k = m ? m[1].trim() : stem; (by[k] = by[k] || {})[m ? m[2].toLowerCase() : 'truoc'] = n; }
    for (const [ten, a] of Object.entries(by)) {
      if (out.length >= NHIEU) break; if (!a.truoc) { err.push(`${slot}/${ten}: thiếu ảnh nhìn từ trước`); continue; }
      let c = {}; try { c = JSON.parse(fs.readFileSync(path.join(dir, slot, ten + '.json'), 'utf8').replace(/^\uFEFF/, '')) || {}; } catch (e) { if (e.code !== 'ENOENT') err.push(`${slot}/${ten}.json: gõ sai chỗ nào đó`); }
      const dx = num(c.x, -200, 200, 0), dy = num(c.y, -200, 200, 0), k = num(c.co, 0.2, 4, 1);
      const pic = (n, view) => {
        if (!n) return ''; const ext = path.extname(n).toLowerCase(); let buf; try { buf = fs.readFileSync(path.join(dir, slot, n)); } catch { return ''; } if (buf.length > MAX) { err.push(`${slot}/${n}: nặng quá 3 MB`); return ''; }
        const [w, h] = size(buf, ext), mau = w === 1200 && h === 1400 && slot !== 'tay' && slot !== 'chan', q = mau ? [...KHUNG, 'none'] : HOP[slot][view]; if (!q) return ''; const cx = q[0] + q[2] / 2, cy = q[1] + q[3] / 2;
        return `<image href="data:${MIME[ext]};base64,${buf.toString('base64')}" x="${q[0]}" y="${q[1]}" width="${q[2]}" height="${q[3]}" preserveAspectRatio="${q[4]}${q[4] === 'none' ? '' : ' meet'}"${dx || dy || k !== 1 ? ` transform="translate(${cx + dx} ${cy + dy}) scale(${k}) translate(${-cx} ${-cy})"` : ''}/>`;
      };
      const f = pic(a.truoc, 'f'); if (!f) continue; const s = pic(a.ngang, 's'), b = pic(a.sau, 'b'), nar = (x, z) => `<g transform="translate(${x} 0) scale(${z} 1) translate(-122 0)">${f}</g>`, q = HOP[slot].f;
      const it = { slot, name: ten.slice(0, 40), price: Math.round(num(c.gia, 0, 9999, 0)), tu: true, vb: `${q[0] - 6} ${q[1] - 6} ${q[2] + 12} ${q[3] + 12}`, glow: !!c.lapLanh };
      if (slot === 'ao') Object.assign(it, { f, pon: { f, s: s || nar(124, 0.78), b: b || f } }); else if (slot === 'lung') Object.assign(it, { f, s: s || nar(82, 0.6), b: b || f }); else if (slot === 'mat') Object.assign(it, { f, s: s || `<g transform="translate(150 0) scale(.55 1) translate(-124 0)">${f}</g>` }); else Object.assign(it, { f, ...(s ? { s } : {}), ...(b ? { b } : {}) });
      out.push([`tu:${slot}/${ten}`, it]);
    }
  }
  return { list: out, err };
}
function makeDirs(dir) { for (const s of O) fs.mkdirSync(path.join(dir, s), { recursive: true }); }
module.exports = { scan, makeDirs };
