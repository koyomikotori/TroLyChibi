const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('chibi', {
  load: () => ipcRenderer.invoke('load'),
  fits: () => ipcRenderer.invoke('tu'),
  char: (id) => ipcRenderer.invoke('char', id),
  onCast: (fn) => ipcRenderer.on('cast', (_e, l) => fn(l)),
  box: (b) => ipcRenderer.send('box', b),
  onCur: (fn) => ipcRenderer.on('cur', (_e, on) => fn(on)),
  pad: (type) => ipcRenderer.send('pad', type),
  onPtr: (fn) => ipcRenderer.on('ptr', (_e, p) => fn(p)),
  onAct: (fn) => ipcRenderer.on('act', (_e, a, v) => fn(a, v)),
  onWorld: (fn) => ipcRenderer.on('world', (_e, w) => fn(w)),
  onPerch: (fn) => ipcRenderer.on('perch', (_e, l) => fn(l)),
  aff: (id, pts) => ipcRenderer.send('aff', id, pts),
  stat: (k, v) => ipcRenderer.send('stat', k, v),
  task: (k, v) => ipcRenderer.send('viec', k, v),
  onDay: (fn) => ipcRenderer.on('viecmoi', () => fn()),
  onMark: (fn) => ipcRenderer.on('mark', (_e, m) => fn(m)),
  songs: () => ipcRenderer.invoke('nhac:ds'),
  openMusic: (at) => ipcRenderer.send('nhac:mo', at),
  closeMusic: () => ipcRenderer.send('nhac:tat'),
  music: (s) => ipcRenderer.send('nhac:tt', s),
  onMusic: (fn) => ipcRenderer.on('nhac', (_e, c, v) => fn(c, v)),
  ca: (id, kg) => ipcRenderer.send('ca', id, kg),
  guided: () => ipcRenderer.send('chao'),
  onMenu: (fn) => ipcRenderer.on('mo', () => fn()),
  play: (id) => ipcRenderer.send('vo', id),
  purse: (id) => ipcRenderer.invoke('tuisao', id),
  fest: (id, key) => ipcRenderer.send('le', id, key),
  stars: (n) => ipcRenderer.send('stars', n),
  bag: (id) => ipcRenderer.send('bag', id),
  onWear: (fn) => ipcRenderer.on('wear', (_e, id, w, slot) => fn(id, w, slot)),
  tally: (o) => ipcRenderer.send('tally', o),
  best: (s) => ipcRenderer.send('best', s),
  nho: (id, viec) => ipcRenderer.send('nho', id, viec),
  vuon: (d) => ipcRenderer.send('vuon', d),
  vuonMua: (k, c) => ipcRenderer.invoke('vuon:mua', k, c),
  nha: (d) => ipcRenderer.send('nha', d),
  nhaMua: (k) => ipcRenderer.invoke('nha:mua', k),
  vuonSao: () => ipcRenderer.invoke('vuon:sao'),
  onVang: (fn) => ipcRenderer.on('vang', (_e, v) => fn(v)),
  onNho: (fn) => ipcRenderer.on('nho', (_e, l) => fn(l)),
  onTroi: (fn) => ipcRenderer.on('troi', (_e, t) => fn(t)),
  onConfig: (fn) => ipcRenderer.on('config', (_e, c) => fn(c))
});
contextBridge.exposeInMainWorld('chibiMenu', {
  send: (type, v) => ipcRenderer.send('menu', type, v),
  onData: (fn) => ipcRenderer.on('menu:data', (_e, d) => fn(d)),
  onTroi: (fn) => ipcRenderer.on('menu:troi', (_e, d) => fn(d)),
  onNho: (fn) => ipcRenderer.on('menu:nho', (_e, l) => fn(l)),
  onNoi: (fn) => ipcRenderer.on('menu:noi', (_e, d) => fn(d)),
  onFits: (fn) => ipcRenderer.on('tu', (_e, l) => fn(l)),
  onOpen: (fn) => ipcRenderer.on('menu:open', (_e, d) => fn(d))
});
contextBridge.exposeInMainWorld('chibiNhip', { load: () => ipcRenderer.invoke('nhip'), tre: (v) => ipcRenderer.send('nhip:tre', v), xong: (r) => ipcRenderer.invoke('nhip:xong', r) });
contextBridge.exposeInMainWorld('chibiPhoto', {
  load: () => ipcRenderer.invoke('photo'),
  save: (buf) => ipcRenderer.invoke('photo:save', buf),
  copy: (buf) => ipcRenderer.invoke('photo:copy', buf),
  dir: () => ipcRenderer.send('photo:dir')
});
contextBridge.exposeInMainWorld('chibiNhac', {
  send: (type, v) => ipcRenderer.send('nhac', type, v),
  onList: (fn) => ipcRenderer.on('nhac:ds', (_e, d) => fn(d)),
  onState: (fn) => ipcRenderer.on('nhac:tt', (_e, s) => fn(s))
});
