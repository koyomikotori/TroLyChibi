// Đọc vị trí các cửa sổ đang mở (chỉ vị trí và kích thước, không đọc nội dung hay phím bấm)
function visibleSegments(list) { // list: từ trên xuống dưới theo thứ tự chồng; trả về đoạn mép trên không bị cửa sổ khác che
  return list.map((w, i) => {
    let segs = [[w.x, w.x + w.w]];
    for (let k = 0; k < i; k++) {
      const o = list[k]; if (w.y < o.y - 1 || w.y > o.y + o.h) continue;
      segs = segs.flatMap(([a, b]) => { const l = o.x, r = o.x + o.w; if (r <= a || l >= b) return [[a, b]]; const out = []; if (l > a) out.push([a, l]); if (r < b) out.push([r, b]); return out; });
    }
    return { ...w, segs: segs.filter(([a, b]) => b - a >= 60) };
  });
}
function createReader(koffi) {
  const u = koffi.load('user32.dll'), d = koffi.load('dwmapi.dll');
  const F = {
    style: u.func('intptr_t __stdcall GetWindowLongPtrW(intptr_t h, int n)'), pos: u.func('int __stdcall SetWindowPos(intptr_t h, intptr_t after, int x, int y, int w, int t, uint32_t f)'),
    top: u.func('intptr_t __stdcall GetTopWindow(intptr_t h)'), next: u.func('intptr_t __stdcall GetWindow(intptr_t h, uint32_t c)'), vis: u.func('int __stdcall IsWindowVisible(intptr_t h)'), ico: u.func('int __stdcall IsIconic(intptr_t h)'),
    rect: u.func('int __stdcall GetWindowRect(intptr_t h, void *r)'), cls: u.func('int __stdcall GetClassNameW(intptr_t h, void *b, int n)'), len: u.func('int __stdcall GetWindowTextLengthW(intptr_t h)'),
    pid: u.func('uint32_t __stdcall GetWindowThreadProcessId(intptr_t h, void *p)'), dwm: d.func('int32_t __stdcall DwmGetWindowAttribute(intptr_t h, uint32_t a, void *v, uint32_t n)')
  };
  const SKIP = new Set(['Progman', 'WorkerW', 'Shell_TrayWnd', 'Shell_SecondaryTrayWnd', 'Windows.UI.Core.CoreWindow', 'XamlExplorerHostIslandWindow', 'NotifyIconOverflowWindow', 'TopLevelWindowForOverflowXamlIsland']);
  const cls = (h) => { const b = Buffer.alloc(256), n = F.cls(h, b, 127); return b.toString('utf16le', 0, n * 2); };
  const pidOf = (h) => { const b = Buffer.alloc(4); F.pid(h, b); return b.readUInt32LE(0); };
  const rect = (h) => { // khung nhìn thấy thật, không tính viền bóng vô hình
    const b = Buffer.alloc(16); let ok = false; try { ok = F.dwm(h, 9, b, 16) === 0; } catch {} if (!ok && !F.rect(h, b)) return null;
    const l = b.readInt32LE(0), t = b.readInt32LE(4), r = b.readInt32LE(8), m = b.readInt32LE(12); return r - l > 0 && m - t > 0 ? { x: l, y: t, w: r - l, h: m - t } : null;
  };
  const cloaked = (h) => { const b = Buffer.alloc(4); try { return F.dwm(h, 14, b, 4) === 0 && b.readUInt32LE(0) !== 0; } catch { return false; } };
  return {
    list() {
      const out = []; let h = F.top(0), n = 0;
      while (h && n++ < 600) { if (F.vis(h) && !F.ico(h) && pidOf(h) !== process.pid && F.len(h) > 0 && !SKIP.has(cls(h)) && !cloaked(h)) { const r = rect(h); if (r && r.w >= 160 && r.h >= 60) out.push({ id: String(h), ...r }); } h = F.next(h, 2); }
      return out;
    },
    // Windows đôi khi tước quyền nằm trên cùng, NPC bị kẹt ngoài màn hình nền sau các cửa sổ. Thấy mất thì giành lại, trả về true nếu vừa phải sửa.
    keepTop(h) { if (F.style(h, -20) & 8) return false; F.pos(h, -1, 0, 0, 0, 0, 0x0413); return true; },
    rect: (id) => { const h = Number(id); return F.vis(h) && !F.ico(h) ? rect(h) : null; }
  };
}
module.exports = { visibleSegments, createReader };
