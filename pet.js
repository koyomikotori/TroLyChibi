// Một nhân vật: trạng thái, vật lý, lời nói, độ thân thiết
const EVENTS = ['chao', 'cham', 'keo', 'roi', 'ngu', 'day', 'gio', 'nhac', 'noi', 'nem', 'te', 'xoa', 'nhay', 'mua', 'ngon', 'thich', 'do', 'cay', 'doi', 'hetdoi', 'bat', 'met', 'xem', 'doc', 'xong', 'lencao', 'sapbat', 'chocma', 'chocgian', 'culet', 'culetthua', 'moibattay', 'battay', 'dicung', 'dixa', 'bolo', 'moidaptay', 'dapgioi', 'dapne', 'daphut', 'moioan', 'oantuti', 'oanthang', 'oanthua', 'khuya', 'pinyeu', 'camsac', 'lauroi', 'chaosang', 'chaotrua', 'chaochieu', 'chaotoi', 'nhodan', 'nhoxong', 'vuonmoi', 'vuontrong', 'vuontuoi', 'vuonco', 'vuontim', 'vuonphan', 'vuonbon', 'vuonchin', 'vuonhai', 'vuonvang', 'vuonto', 'duoibatdau', 'duoilao', 'duoithang', 'duoithua', 'hungsao', 'hungxong', 'lenammoi', 'letet', 'letrungthu', 'lehalloween', 'lenoel', 'lesinhnhat', 'lixi', 'chupanh', 'quayve', 'nguben', 'nghenhac', 'nghinhac', 'hetnhac', 'tuisao', 'muaquat', 'phantrang', 'trungda', 'dichoi', 'vemang', 'tangdo', 'macdo', 'latthe', 'thedung', 'thesai', 'thekhen', 'thethang', 'thethua', 'thehoa', 'thanhtuu', 'sungvao', 'sungtrung', 'sungmu', 'sungthua', 'sungthang', 'sungsom', 'moitra', 'uongtra', 'hetda', 'bogiong', 'botethien', 'bothachsanh', 'botam', 'bobut', 'bohangnga', 'bonatra', 'boholy', 'boarthur', 'bosam', 'bophuthuy', 'borung', 'bomedusa', 'bokhando', 'cauvao', 'caudinh', 'causom', 'cautre', 'caudut', 'cauthoat', 'caudc', 'cauloaimoi', 'cauthaytrum', 'cautrum', 'cauhatrum', 'cauhet', 'dan1', 'dan2', 'dan3', 'dan4', 'tungbanh', 'tungcon', 'conhut', 'conthang', 'lansong', 'botaysung', 'vosungmo', 'vosungthua', 'vosungthang', 'vochienmo', 'vochiendap', 'vochiengiua', 'vochienhoa', 'vodanmo', 'vodandap', 'vodanket', 'vobutkhoc', 'vobuthoi', 'vobutdap', 'vobutphep', 'vobutcamon', 'ttmua', 'ttchung', 'tttanh', 'tttuyet', 'ttlanh', 'ttnguoituyet', 'ttla', 'tthoa', 'xinbanh', 'hettra', 'doibam', 'batdauan', 'ketquagioi', 'ketquakha', 'ketquait', 'ketquakhong', 'docbam', 'lencap', 'npcmoi', 'npcchao', 'daptay', 'om', 'dobat', 'batduoc', 'tangqua', 'tangsai', 'hoitham'];
const MOOD_OF = { thesai: 'te', thethua: 'te', sungvao: 'nhay', sungtrung: 'te', sungmu: 'te', sungthua: 'te', sungthang: 'nhay', sungsom: 'xoa', thethang: 'nhay', thanhtuu: 'nhay', latthe: 'nhay', hungsao: 'nhay', trungda: 'te', macdo: 'xoa', duoibatdau: 'nhay', duoilao: 'nem', duoithang: 'nhay', duoithua: 'te', doibam: 'doi', chocma: 'xoa', chocgian: 'doi', culet: 'nhay', culetthua: 'met', battay: 'xoa', dicung: 'nhay', bolo: 'te', dapgioi: 'nhay', dapne: 'nhay', daphut: 'nhay', oantuti: 'nhay', oanthang: 'nhay', oanthua: 'doi', khuya: 'ngu', pinyeu: 'te', lauroi: 'nhay', nhodan: 'nhay', nhoxong: 'xoa', vuonmoi: 'nhay', vuontrong: 'xoa', vuontuoi: 'xoa', vuonco: 'xoa', vuontim: 'xoa', vuonphan: 'nhay', vuonbon: 'xoa', vuonchin: 'nhay', vuonhai: 'nhay', vuonvang: 'nhay', vuonto: 'nhay', batdauan: 'nhay', docbam: 'ngu', daptay: 'nhay', om: 'xoa', dobat: 'nhay', batduoc: 'nhay', tangsai: 'te', lencap: 'xoa' }; // sắc giọng líu lo
const VOICE_FALLBACK = { nem: 'keo', te: 'roi', xoa: 'cham', nhay: 'cham', mua: 'cham', ngon: 'xoa', thich: 'xoa', bat: 'cham', xong: 'cham' };
const eventOf = (name) => EVENTS.find((e) => new RegExp(`^${e}([-_ ]?\\d.*|[-_ ].*)?$`).test(name)) || 'noi';
const LEVELS = [['Mới quen', 0], ['Quen biết', 40], ['Bạn bè', 120], ['Thân thiết', 280], ['Tri kỷ', 600]];
const levelOf = (p) => LEVELS.reduce((k, [, min], i) => (p >= min ? i : k), 0);
const QUY = ['kiemtrang', 'mayngu', 'vuongnganha', 'rongcon', 'canhphuong'], DIENBO = { mynuong: 'mualua', tho: 'chayda', rua: 'rutmai', nguulang: 'thoisao', chucnu: 'mualua', lolem: 'xoay', hoangtu: 'tanghoa', kiemtrang: 'muakiem', vuongnganha: 'hung', rongcon: 'phunlua' };
const LUA = (z) => `<svg viewBox="-14 -12 28 24" width="${z}" height="${z}" style="display:block"><path d="M-12 0 Q-6 -11 4 -8 Q14 -5 12 0 Q14 6 4 8 Q-6 11 -12 0Z" fill="#ff7a2e"/><path d="M-7 0 Q-3 -6 3 -4 Q8 0 3 4 Q-3 6 -7 0Z" fill="#ffe08a"/></svg>`;
function vetTrang(p) { // vệt lưỡi liềm bay theo đường kiếm
  const H = p.H, s = -p.dir, z = H * 0.75; gunSound('nem'); emit('moon', 5, p.x + s * H * 0.45, p.y - H * 0.55, H * 0.2);
  flyEl(`<svg viewBox="0 0 100 100" width="${z}" height="${z}" style="display:block"><path d="M20 2 Q104 22 82 98 Q78 36 20 2Z" fill="#cfe0ff" opacity=".95"/><path d="M34 10 Q92 34 81 86 Q74 38 34 10Z" fill="#fff"/></svg>`, 'left:0;top:0', [0, 1].map((k) => ({ transform: `translate(${p.x + s * H * (0.25 + k * 0.75) - z / 2}px, ${p.y - H * 0.55 - z / 2}px) scaleX(${s}) scale(${0.8 + k * 0.35})`, opacity: 1 - k })), 560);
}
const BUSY = ['drag', 'fly', 'fall', 'jump', 'splat', 'getup', 'crouch', 'hang', 'hunt', 'away', 'card', 'duel', 'cau', 'phantrang']; // không được ngắt giữa chừng
const CALM = ['idle', 'walk', 'sit', 'kneel', 'ledge', 'stretch', 'dance'];
// Những lúc nhìn từ bên cạnh thay vì nhìn ra ngoài
const COOKIE = (z) => `<svg viewBox="-30 -30 60 60" width="${z}" height="${z}" stroke="#33304a" stroke-width="4" stroke-linecap="round" fill="none" style="display:block"><circle r="25" fill="#e0a45a"/><path d="M-15.0 -11.2 Q-7.5 -20.0 3.8 -19.0" stroke="#f7d59c" stroke-width="3"/><g fill="#7a4a2a" stroke="none"><circle cx="-10.0" cy="-5.0" r="4.0"/><circle cx="8.8" cy="-8.8" r="3.5"/><circle cx="11.2" cy="6.2" r="4.0"/><circle cx="-1.2" cy="11.2" r="4.0"/><circle cx="-13.8" cy="10.0" r="2.5"/><circle cx="1.2" cy="0.0" r="3.0"/></g></svg>`;
const SIDE = ['phantrang', 'walk', 'tea', 'stroll', 'hunt', 'aim', 'talk', 'hifive', 'hug', 'offer', 'sit', 'ledge', 'sleep', 'read', 'tired'];

const NUINHO = (z) => `<svg viewBox="0 0 60 56" width="${z}" stroke="#33304a" stroke-width="3" stroke-linejoin="round" style="display:block"><path d="M3 56 L22 10 L32 26 L42 14 L57 56Z" fill="#8f7a5c"/><path d="M15 27 L22 10 L32 26 L42 14 L48 31 L41 27 L34 36 L26 28 L20 33Z" fill="#fff" stroke-width="2.400"/></svg>`;
class Pet {
  constructor(id, label, art) {
    Object.assign(this, { id, label, art, state: 'fall', since: 0, until: Infinity, x: 0, y: 0, vx: 0, vy: 0, dir: 1, target: 0, dist: 0, rot: 0, spin: 0, lie: 0, swing: 0,
      perch: null, lastTouch: T, greeted: false, nextChase: T + rand(150, 330), nextTrip: T + rand(300, 700), trip: null, bounced: false, landed: -9, clocks: {}, run: false, goal: null, script: null, thrown: [], tilt: 0, peekAt: 0, back: false, turnAt: -9, open: 0, pts: 0, patGain: -99, audio: null, words: null, bubbleTimer: 0 });
    this.voice = createVoice(); this.pat = { n: 0, last: -99, x: 0, dir: 0, run: 0 };
    this.root = document.createElement('div'); this.root.className = 'pet'; this.root.innerHTML = '<svg class="cloud" viewBox="0 0 120 50"><path d="M20 38 Q4 38 6 27 Q8 17 21 19 Q25 6 42 9 Q56 0 69 10 Q86 4 92 18 Q113 16 114 28 Q114 39 97 38 Q88 46 76 40 Q62 49 48 40 Q34 47 20 38Z" fill="#fff" stroke="#33304a" stroke-width="3.500" stroke-linejoin="round"/><path d="M30 28 q8 -8 16 -2 M66 26 q9 -7 17 0" fill="none" stroke="#c9d6e6" stroke-width="3.500" stroke-linecap="round"/></svg><div class="flip"><div class="body"></div></div>';
    this.cloud = this.root.firstChild; this.flipEl = this.root.children[1]; this.bodyEl = this.flipEl.firstChild; this.bodyEl.append(art.el);
    this.bubble = document.createElement('div'); this.bubble.className = 'bubble';
    this.tag = document.createElement('div'); this.tag.className = 'tag';
    document.body.append(this.root, this.bubble, this.tag);
    art.setHeight(this.H);
  }
  remove() { this.dropGift(); if (this.basket) this.basket.remove(); this.hush(); clearTimeout(this.bubbleTimer); this.root.remove(); this.bubble.remove(); this.tag.remove(); }
  get H() { return this.duelH || cfg.chieuCao; }
  dress(w) { if (w) this.worn = w; const mac = this.muon || this.worn; this.suit = ITEMS.setOf(mac); if (this.art.wear) this.art.wear({ ...mac, ...this.party, ...(this.hat ? { dau: 'mucaoboi' } : {}) }); }
  get half() { return this.H * 0.36; }
  get ph() { return this.art.size().h; }
  get pw() { return this.art.size().w; }
  get level() { return levelOf(this.pts); }
  get low() { return (this.state === 'pat' && this.kneelPat) || ['sit', 'kneel', 'tea', 'sleep', 'read', 'watch', 'ledge'].includes(this.state); }
  set(state, seconds = Infinity) { this.state = state; this.since = T; this.until = T + seconds; if (state !== 'walk') this.run = false; }
  every(key, dt, gap) { this.clocks[key] = (this.clocks[key] || 0) + dt; if (this.clocks[key] >= gap) { this.clocks[key] = 0; return true; } return false; }
  mouth() { return { x: this.x + this.dir * this.H * (this.side && !this.art.isImage ? 0.15 : 0.01), y: this.y - this.H * (this.low ? 0.36 : 0.487) }; }
  gain(n, show = true) {
    const before = this.level; this.pts = clampTo(this.pts + n, 0, 9999); chibi.aff(this.id, this.pts);
    if (show && n) emit('text', 1, this.x, this.y - this.ph - 6, 8, (n > 0 ? '+' : '−') + Math.abs(n) + ' ♥');
    if (this.level > before) { emit('heart', 9, this.x, this.y - this.ph * 0.7, this.H * 0.5); this.say('lencap', { bac: LEVELS[this.level][0].toLowerCase() }); }
  }

  /* ---- Lời nói ---- */
  talking() { return (!!this.audio && !this.audio.paused && !this.audio.ended) || this.voice.state() || false; }
  hush() { if (this.audio) this.audio.pause(); this.voice.stop(); }
  lines(event) {
    const own = texts[`${this.id}:${event}`], all = Array.isArray(own) && own.length ? own : texts[event];
    const extra = event === 'noi' || event === 'cham' ? texts[`than${this.level}`] : null; // thân hơn thì nói chuyện khác đi
    return [...(Array.isArray(all) ? all : []), ...(Array.isArray(extra) ? [...extra, ...extra] : [])];
  }
  say(event, vars = {}, force = true, luon = false) {
    this.im = false; if (juke.playing && !luon && !(duo.now && this.script === duo.now && duo.now.name.startsWith('vo_'))) { if (!['nhodan', 'pinyeu', 'nhac'].includes(event)) return; this.im = true; } // đang nghe nhạc thì im lặng; việc cần nhắc chỉ hiện chữ
    if (!force && this.talking()) return;
    const ls = this.lines(event); let clip = null;
    if (cfg.giong === 'file' && !this.im) {
      let clips = sounds.filter((s) => s.event === event);
      if (!clips.length && VOICE_FALLBACK[event]) clips = sounds.filter((s) => s.event === VOICE_FALLBACK[event]);
      if (clips.length) clip = pick(clips);
    }
    let line = clip && texts.theoFile && texts.theoFile[clip.name];
    if (!line && ls.length) line = pick(ls);
    if (line) for (const k in vars) line = line.replaceAll(`{${k}}`, (_, at, all) => { const v = String(vars[k]); return /^[^\p{L}\p{N}]*$|[^.][.!?]\s+$/u.test(all.slice(0, at)) ? v.charAt(0).toUpperCase() + v.slice(1) : v; }); // đứng đầu câu thì viết hoa
    this.speak(line, event, clip);
  }
  speak(line, event, clip) {
    let hold = line ? 1500 + line.length * 55 : 0;
    this.hush(); this.words = null;
    if (clip) {
      const a = this.audio = new Audio(clip.url); a.volume = clampTo(cfg.amLuong, 0, 1); a.play().catch((e) => console.error(e));
      a.onended = () => { if (this.audio === a) this.hideBubble(700); }; hold = Math.max(hold, 15000);
    }
    if (!line) return 0;
    const v = !this.im && cfg.giong.startsWith('liulo') ? this.voice.speak(line, this.id, MOOD_OF[event] || event, cfg.amLuong, cfg.giong === 'liulo-viet' ? 'viet' : 'nhat') : null;
    if (v) {
      this.words = line.split(/\s+/).filter(Boolean).map((w) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; return s; });
      this.bubble.replaceChildren(...this.words.flatMap((s, k) => (k ? [' ', s] : [s]))); hold = Math.max(1600, v.end * 1000 + 1300);
    } else this.bubble.textContent = line;
    this.bubble.classList.add('on'); this.hideBubble(hold); return hold / 1000;
  }
  hideBubble(ms) { clearTimeout(this.bubbleTimer); this.bubbleTimer = setTimeout(() => this.bubble.classList.remove('on'), ms); }

  /* ---- Mặt đất: đáy màn hình hoặc mép trên của một cửa sổ ---- */
  seg() { // đoạn mép cửa sổ đang đứng, null nếu ở dưới đất, false nếu không còn chỗ đứng
    if (!this.perch) return null;
    const w = world.wins.find((k) => k.id === this.perch); if (!w || w.y < this.H * 0.9 || w.y > FLOOR() - 8) return false; // cửa sổ kéo lên quá cao hay xuống dưới màn hình thì hết chỗ đứng
    return this.inside(w.segs).map(([a, b]) => ({ a, b, y: w.y, id: w.id })).find((s) => this.x >= s.a - 6 && this.x <= s.b + 6) || false;
  }
  inside(segs) { const e = this.half * 0.6; return segs.map(([a, b]) => [Math.max(a, e), Math.min(b, innerWidth - e)]).filter(([a, b]) => b - a >= 40); } // chỉ tính phần mép cửa sổ nằm trong màn hình này
  range() { const s = this.seg(); return s ? [s.a + this.half * 0.5, s.b - this.half * 0.5] : [this.half, innerWidth - this.half]; }
  landingOn(y0, y1) { // mép cửa sổ bị cắt qua khi rơi từ y0 xuống y1
    if (!cfg.cuaSo) return null; let best = null;
    for (const w of world.wins) if (w.y >= y0 - 1 && w.y <= y1 && w.y > this.H * 0.9 && w.y < FLOOR() - 24) for (const [a, b] of w.segs) if (this.x > a + 4 && this.x < b - 4 && (!best || w.y < best.y)) best = { y: w.y, id: w.id };
    return best;
  }
  rescue(dt) { // lỡ lọt ra ngoài màn hình thì kéo về
    const out = this.x < -2 || this.x > innerWidth + 2 || this.y > FLOOR() + 3 || this.y < this.H * 0.25; if (!out || ['away', 'stroll', 'drag', 'hang', 'fly', 'fall', 'jump', 'card', 'duel', 'cau'].includes(this.state) || !this.greeted) { this.lost = 0; return; }
    if ((this.lost = (this.lost || 0) + dt) > 0.6) this.home(clampTo(this.x, this.H * 0.8, innerWidth - this.H * 0.8));
  }
  home(x) { // hạ xuống ngay trong màn hình
    this.lost = 0; if (this.state === 'away') this.set('idle'); this.interrupt(); this.trip = null; this.stay = null; this.air = null; this.stone = 0; this.root.style.filter = ''; this.perch = null; this.rot = this.vx = this.vy = 0; this.x = x; this.y = clampTo(this.y, this.H * 1.2, FLOOR() - this.H * 0.6); this.floatDown('happy');
  }
  hop(k) { this.vy = -Math.sqrt(2 * G * this.H * k); this.vx = 0; this.set('jump'); } // nhảy tại chỗ trong một màn diễn
  drop() { this.perch = null; this.vx = 0; this.vy = 0; this.bounced = false; this.interrupt(); this.set('fall'); }
  /* ---- Đi dạo nhặt quà ---- */
  stroll() { this.interrupt(); this.trip = { side: this.x < innerWidth / 2 ? -1 : 1, out: true }; this.dir = this.trip.side; this.nextTrip = T + rand(900, 1500) * (this.level >= 2 ? 0.6 : 1); this.set('stroll'); this.say('dichoi'); }
  stepStroll(dt) {
    const q = this.trip; if (!q) { this.set('idle', 1); return; } this.y = FLOOR();
    const v = Math.max(90, cfg.tocDo * 1.25); this.x += this.dir * v * dt; this.dist += v * dt;
    if (q.out && (this.x < -this.H * 0.6 || this.x > innerWidth + this.H * 0.6)) { this.bubble.classList.remove('on'); this.set('away', rand(15, 32)); }
    else if (!q.out && this.x > this.H * 1.1 && this.x < innerWidth - this.H * 1.1) {
      this.trip = null; const ids = Object.keys(ITEMS.BAG), rare = ids.filter((k) => ITEMS.BAG[k][2]); this.gift = Math.random() < 0.09 ? pick(rare) : pick(ids.filter((k) => !ITEMS.BAG[k][2]));
      if (playing() || focus.on) { this.receive(); return; }
      const e = this.giftEl = document.createElement('div'), z = this.H * 0.26; e.className = 'food'; e.style.transform = 'translate(-999px, -999px)'; e.innerHTML = `<svg viewBox="0 0 48 48" width="${z}" height="${z}"><g ${st}>${ITEMS.BAG[this.gift][1]}</g></svg>`; document.body.append(e);
      this.set('present', 25); this.say('vemang');
    }
  }
  comeBack() { this.trip = this.trip || { side: 1 }; this.trip.out = false; this.x = this.trip.side < 0 ? -this.H * 0.6 : innerWidth + this.H * 0.6; this.dir = -this.trip.side; this.set('stroll'); }
  dropGift() { if (this.giftEl) { this.giftEl.remove(); this.giftEl = null; } this.gift = null; }
  hand(kind, art, sec = 40) { // cầm một món chờ bạn bấm nhận: bao lì xì, túi sao
    this.gift = kind; const e = this.giftEl = document.createElement('div'), z = this.H * 0.3; e.className = 'food'; e.style.transform = 'translate(-999px, -999px)'; e.innerHTML = `<svg viewBox="0 0 48 48" width="${z}" height="${z}"><g ${st}>${art}</g></svg>`; document.body.append(e); this.set('present', sec);
  }
  receive() { // nhận quà: vào túi, kèm vài ngôi sao
    const id = this.gift; if (!id) return; if (id === 'tuisao') { this.dropGift(); wallet(15); this.set('happy', 3); emit('text', 1, this.x, this.y - this.ph - 34, 4, 'Túi sao  +15 ★'); emit('star', 9, this.x, this.y - this.ph * 0.8, this.H * 0.4); return; } if (id === 'lixi') { const n = pick([8, 18, 18, 28, 28, 38, 68]); this.dropGift(); wallet(n); this.gain(2, false); this.set('happy', 3); this.say('lixi', { sao: n }); emit('text', 1, this.x, this.y - this.ph - 34, 4, `Lì xì  +${n} ★`); emit('star', 8, this.x, this.y - this.ph * 0.8, this.H * 0.4); return; } const name = ITEMS.BAG[id][0], rare = ITEMS.BAG[id][2]; this.dropGift(); chibi.bag(id); wallet(rare ? 15 : 3); this.gain(2, false);
    this.set('happy', 2.4); this.say('tangdo', { mon: name }); emit('text', 1, this.x, this.y - this.ph - 34, 4, `${name}  +${rare ? 15 : 3} ★`); emit(rare ? 'heart' : 'star', rare ? 10 : 4, this.x, this.y - this.ph * 0.8, this.H * 0.4);
  }
  interrupt() { if (this.state !== 'away') this.trip = null; if (this.gift && this.state === 'present') { const g = this.gift; this.dropGift(); if (ITEMS.BAG[g]) chibi.bag(g); wallet({ lixi: 18, tuisao: 15 }[g] || 3); }
    const s = this.script; if (s) { this.script = null; s.cancel(); } this.goal = null; }

  /* ---- Hành động ---- */
  jump(power = 1) { this.jumpV = -Math.sqrt(2 * G * this.H * 0.62 * power); this.jumpX = 0; this.set('crouch', 0.2); }
  leapTo(x, y) { // nhảy theo đường cong tới một điểm
    const up = Math.max(this.H * 0.25, this.y - y + this.H * 0.28), v = Math.sqrt(2 * G * up), t = v / G + Math.sqrt(2 * Math.max(4, up - (this.y - y)) / G);
    this.jumpV = -v; this.jumpX = (x - this.x) / t; this.dir = x > this.x ? 1 : -1; this.set('crouch', 0.24);
  }
  walkTo(x, run = false, then = null) { const [a, b] = this.range(); this.target = clampTo(x, a, b); this.goal = then; this.dir = this.target > this.x ? 1 : -1; this.set('walk'); this.run = run; }
  splat() { this.vx = this.vy = 0; this.set('splat', 1.9); emit('dust', 8, this.x, this.y - 6, this.H * 0.3); }
  act(name) {
    if (BUSY.includes(this.state)) return;
    this.interrupt(); this.lastTouch = T; this.obey('idle'); // làm xong động tác thì đứng yên tại chỗ
    if (name === 'jump') { this.jump(); this.say('nhay'); }
    else if (name === 'dance') { this.set('dance', 7); this.say('mua'); }
    else if (name === 'sit') { this.obey((this.sitFlip = !this.sitFlip) ? 'kneel' : 'sit'); this.decide(); }
    else if (name === 'sleep') { this.obey('sleep'); this.decide(); this.say('ngu'); }
    else if (name === 'rieng') this.show();
    else if (name === 'stretch') this.set('stretch', 2.4);
    else if (name === 'happy') { this.set('happy', 3); this.say('cham'); }
    
  }
  groove() { // chạy lại quanh hộp nhạc, nhảy một lúc, nghỉ một lúc rồi nhảy tiếp
    if (this.perch && Math.abs(juke.x - this.x) > this.H * 4) { this.perch && this.drop(); return true; }
    if (this.dancedAt > T - 2) { this.dancedAt = 0; this.set(Math.random() < 0.5 ? 'kneel' : 'sit', rand(7, 13)); if (Math.random() < 0.4) this.say('nghinhac', {}, false); return true; }
    const x = juke.spot(this), go = () => { this.dir = juke.x > this.x ? 1 : -1; this.style = juke.move(); this.set('nhac', rand(20, 38)); };
    if (!cfg.dungYen && !this.perch && Math.abs(x - this.x) > this.H * 0.35) this.walkTo(x, Math.abs(x - this.x) > this.H * 2, go); else go(); return true;
  }
  show() { // tiết mục riêng, mở ở bậc Bạn bè
    if (this.art.isImage) return false; if (this.suit) return this.perform(this.suit.id); const q = this.quy(); if (q.length && (this.level < 2 || Math.random() < 0.6)) return this.perform(pick(q));
    if (this.level < 2) return false; if (this.id === 'linhnhi') { this.set('muaquat', 12); this.say('muaquat'); return true; } if (this.id === 'mai') { this.set('tungbanh', 5.4); this.boDone = 0; this.say('tungbanh'); return true; } if (this.id !== 'lunette') return false;
    this.fly({}); this.say('phantrang'); return true;
  }
  quy() { return Object.values(this.muon || this.worn || {}).filter((k) => QUY.includes(k)); } // món đắt tiền có hiệu ứng riêng
  stepQuy(dt) {
    if (this.macQuy !== (this.muon || this.worn)) { this.macQuy = this.muon || this.worn; this.dsQuy = this.quy(); } if (!this.dsQuy.length || this.art.isImage) return; const H = this.H, st = this.state, v = Math.hypot(this.vx, this.vy), nhanh = ['fly', 'jump', 'fall', 'drag', 'hunt', 'phantrang'].includes(st) || (st === 'walk' && this.run);
    for (const k of this.dsQuy) {
      if (k === 'canhphuong' && nhanh && v > 30 && this.every('phuong', dt, 0.05)) emit('fire', 1, this.x - Math.sign(this.vx) * H * 0.16, this.y - H * 0.34, H * 0.2);
      else if (k === 'mayngu' && st === 'walk' && this.every('may', dt, 0.22)) emit('moon', 1, this.x - this.dir * H * 0.3, this.y - H * 0.06, 8);
      else if (k === 'kiemtrang' && ['walk', 'jump', 'dance'].includes(st) && this.every('kiem', dt, 0.16)) emit('moon', 1, this.x - this.dir * H * (this.side ? 0 : 0.3), this.y - H * 0.55, H * 0.1);
      else if (k === 'rongcon') { if (!this.phunAt) this.phunAt = T + rand(12, 30); if (T > this.phunAt) { this.phunAt = T + rand(25, 60); if (!this.side && ['idle', 'happy', 'dance', 'sit', 'kneel', 'nhac'].includes(st) && !this.script) this.phun(); } }
    }
  }
  phun(n = 5) { // rồng con phun lửa về phía sau lưng chủ
    const s = this.dir, H = this.H, x = this.x + s * H * 0.41, y = this.y - H * 0.52; for (let i = 0; i < n; i++) { const z = H * rand(0.13, 0.2), a = rand(-0.22, 0.22), d = H * rand(0.45, 0.75); flyEl(LUA(z), 'left:0;top:0;opacity:0', [0, 0.15, 1].map((k) => ({ transform: `translate(${x + s * d * k - z / 2}px, ${y + d * a * k - z / 2}px) scaleX(${s}) scale(${0.5 + k})`, opacity: k === 1 ? 0 : k ? 1 : 0.6, offset: k })), 620 + i * 90); } emit('puff', 2, x + s * H * 0.5, y, 8);
  }
  fly(o) { // các tiết mục bay: Phấn trăng, cưỡi chổi, Hằng Nga, phong hoả luân
    const m = this.H * 1.3, wide = o.wide ? Math.min(innerWidth * 0.36, 620) : this.H * 1.05; this.air = { lift: 0.85, wob: 0.17, dur: 9.5, sp: 1.35, fx: 'moon', pose: 'glide', ...o, wide, x: clampTo(this.x, Math.max(m, wide + this.half), innerWidth - Math.max(m, wide + this.half)), y: this.y, x0: this.x }; this.air.lift = Math.min(this.air.lift, Math.max(0.12, this.y / this.H - 1.02 - this.air.wob)); this.perch = null; this.set('phantrang');
  }
  perform(id) { // tiết mục của bộ trang phục đang mặc
    this.say('bo' + id); this.boDone = 0; this.boAct = DIENBO[id] || id; this.boPose = ''; this.boBo = id;
    if (id === 'phuthuy') this.fly({ pose: 'cuoichoi', wide: true, lift: 0.95, sp: 0.95, dur: 11 }); else if (id === 'hangnga') this.fly({ lift: 1.15, wob: 0.08, sp: 0.6, fx: 'petal', dur: 11 }); else if (id === 'aladin' || id === 'mayngu') this.fly({ pose: 'luot', wide: true, lift: 0.8, wob: 0.09, sp: 0.95, fx: 'moon', dur: 11 }); else if (id === 'canhphuong') this.fly({ wide: true, lift: 1, sp: 1.15, fx: 'fire', dur: 10 }); else if (id === 'natra') this.fly({ wide: true, lift: 0.14, wob: 0.03, sp: 1.9, fx: 'fire', dur: 8.5 });
    else { this.set('bo', { tethien: 7.2, giong: 6, thachsanh: 11, rung: 7.2, medusa: 6, holy: 9, arthur: 5, sam: 4.5, taysung: 8.6, sontinh: 5.4, thuytinh: 6, mynuong: 7, duongtang: 6.5, batgioi: 6, soi: 4.6, thosan: 4.4, tho: 4, rua: 4.4, nguulang: 7, chucnu: 7, lolem: 6.8, hoangtu: 4.6, thanden: 8, kiemtrang: 5.4, vuongnganha: 5, rongcon: 3.8 }[id] || 5); if (id === 'taysung') this.art.gun(`<g transform="scale(1.15)">${gunOf(this)}</g>`); if (id === 'rung' || id === 'taysung') { const a = this.x, b = innerWidth - this.x; this.dir = b > a ? 1 : -1; } }
    return true;
  }
  stepCookie() { // tung bánh lên cao rồi há miệng đớp
    const u = T - this.since, H = this.H, z = H * 0.2, m = this.mouth(); if (this.boDone < 1 && u > 1) { this.boDone = 1; const x0 = this.x + this.dir * H * 0.2, y0 = this.y - H * 0.42, x1 = m.x, y1 = m.y, P = []; for (let i = 0; i <= 14; i++) { const k = i / 14; P.push({ transform: `translate(${x0 + (x1 - x0) * k}px, ${y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * H * 0.95}px) translate(-50%, -50%) rotate(${k * 760}deg)` }); }
      flyEl(COOKIE(z), 'left:0;top:0', P, 1500); gunSound('nem'); }
    if (this.boDone < 2 && u > 2.5) { this.boDone = 2; emit('crumb', 7, m.x, m.y, 10); emit('star', 6, this.x, this.y - H * 0.75, H * 0.4); gunSound('hit'); }
  }
  stepSuit(dt) { // hiệu ứng đi kèm
    const u = T - this.since, a = this.boAct, H = this.H, up = this.y - this.ph * 0.6, once = (k, at) => u > at && this.boDone < k && (this.boDone = k, true);
    if (a === 'tethien' && this.every('bo', dt, 0.16)) emit('moon', 1, this.x, this.y - H * 0.5, H * 0.5);
    else if (a === 'giong') { const n = Math.floor(u * 4.4 / (Math.PI * 2)); if (once(n + 1, 0.8 + n * 1.43)) { emit('dust', 8, this.x, this.y - 5, H * 0.45); emit('leaf', 5, this.x, up, H * 0.55); gunSound('hit'); } }
    else if (a === 'thachsanh' && this.every('bo', dt, 0.36)) { emit('note', 1, this.x, up - H * 0.2, H * 0.45); juke.pluck(); for (const p of pets) if (p !== this && !p.stay && !p.script && ['idle', 'sit', 'kneel'].includes(p.state) && Math.random() < 0.05) emit('heart', 1, p.x, p.y - p.ph * 0.9, 8); }
    else if (a === 'arthur') { if (once(1, 0.8)) { emit("star", 9, this.x - this.dir * H * 0.42, this.y - H * 0.78, H * 0.18); gunSound('go'); } if (u > 0.8 && this.every('bo', dt, 0.07)) emit("moon", 1, this.x - this.dir * H * 0.42, this.y - H * 0.75, H * 0.16); }
    else if (a === 'sam' && once(1, 1.5)) { bolt(this.x - this.dir * H * 0.32, this.y - H * 0.72); emit("star", 8, this.x - this.dir * H * 0.32, this.y - H * 0.72, H * 0.25); gunSound('boom'); }
    else if (a === 'rung') { const n = Math.floor(u / 2.4); if (once(n + 1, n * 2.4 + 1.32)) arrow(this); }
    else if (a === 'taysung') { const hx = this.x - this.dir * H * 0.28, hy = this.y - H * 0.42;
      if (u > 0.35 && u < 2.4 && this.every('bo', dt, 0.14)) emit('moon', 1, hx, hy, H * 0.12); if (once(1, 3.65)) emit('star', 5, hx, hy, H * 0.12);
      for (const [k, at] of [[2, 4.6], [3, 5.15]]) if (once(k, at)) { corkShot(this); emit('puff', 2, this.x + this.dir * H * 0.38, this.y - H * 0.44, 5); }
      if (u > 6.2 && u < 7 && this.every('bo', dt, 0.22)) emit('puff', 1, this.x + this.dir * H * 0.24, this.y - H * 0.47, 3); }
    else if (a === 'medusa' && once(1, 1)) { emit('star', 6, this.x + this.dir * H * 0.3, up, 20); for (const p of pets) if (p !== this && !p.script && !p.trip && CALM.includes(p.state) && Math.abs(p.y - this.y) < H) { p.stone = T + 4.6; emit('dust', 8, p.x, p.y - p.H * 0.4, p.H * 0.3); } }
    else if (a === 'holy' && this.every('bo', dt, 0.09)) { const r = u * 2.6 + rand(-0.1, 0.1); emit('foxfire', 1, this.x + Math.cos(r) * H * 0.62, this.y - H * 0.35 + Math.sin(r) * H * 0.2, 3); }
    else if (a === 'but') { if (once(1, 0.5)) emit('puff', 9, this.x, this.y - H * 0.3, H * 0.4); if (this.every('bo', dt, 0.12)) emit(Math.random() < 0.5 ? 'star' : 'moon', 1, this.x, up, H * 0.6); }
    else if (a === 'mualua' && this.boBo === 'mynuong' && !this.script) { if (this.every('bo', dt, 0.2)) emit(Math.random() < 0.6 ? 'petal' : 'moon', 1, this.x, up - H * 0.2, H * 0.5); }
    else if (a === 'sontinh') { const n = Math.floor(u / 1.8); if (once(n + 1, n * 1.8 + 0.85)) { emit('dust', 12, this.x + this.dir * H * 0.3, this.y - 5, H * 0.5); emit('star', 5, this.x, up - H * 0.3, H * 0.4); gunSound('boom'); if (!this.script) for (const s of [-1, 1]) flyEl(NUINHO(H * 0.42), `left:0;top:0`, [0, 1, 1, 0].map((k, i) => ({ transform: `translate(${this.x + s * H * (0.62 + n * 0.12) - H * 0.21}px, ${this.y - H * 0.4 * k}px) scaleY(${k ? 1 : 0.1})`, opacity: k || (i ? 0 : 1), offset: [0, 0.18, 0.8, 1][i] })), 1700); } }
    else if (a === 'thuytinh') { if (this.every('bo', dt, 0.09)) emit('giot', 2, this.x + Math.sin(u * 2.4) * H * 0.6, this.y - H * 0.95, H * 0.12); if (once(1, 0.3) || once(2, 2.6)) gunSound('splash'); }
    else if (a === 'duongtang' && this.every('bo', dt, 0.3)) emit(Math.random() < 0.5 ? 'moon' : 'star', 1, this.x, up - H * 0.25, H * 0.45);
    else if (a === 'batgioi') { const n = Math.floor(u / 1.2); if (u < 4.4 && once(n + 1, n * 1.2 + 0.5)) { emit('dust', 6, this.x - this.dir * H * 0.45, this.y - 5, H * 0.2); gunSound('hit'); } }
    else if (a === 'soi') { if (once(1, 0.7)) { gunSound('go'); emit('moon', 5, this.x, this.y - H * 1.05, H * 0.35); } if (u > 0.7 && u < 3 && this.every('bo', dt, 0.24)) emit('note', 1, this.x, this.y - H * 1.05, H * 0.25); }
    else if (a === 'chayda') { if (this.every('bo', dt, 0.14)) emit('dust', 1, this.x - this.dir * H * 0.2, this.y - 4, 8); }
    else if (a === 'rutmai') { if (once(1, 3.05)) { emit('star', 7, this.x, up, H * 0.4); gunSound('pop'); } }
    else if (a === 'thoisao') { if (this.every('bo', dt, 0.34)) emit('note', 1, this.x - this.dir * H * 0.2, up - H * 0.15, H * 0.3); }
    else if (a === 'mualua' && this.boBo === 'chucnu' && !this.script) { if (this.every('bo', dt, 0.14)) emit(Math.random() < 0.5 ? 'star' : 'moon', 1, this.x, up, H * 0.5); }
    else if (a === 'xoay') { if (this.every('bo', dt, 0.2)) emit('moon', 1, this.x, this.y - H * 0.25, H * 0.4); }
    else if (a === 'tanghoa') { if (u > 0.6 && this.every('bo', dt, 0.45)) emit(Math.random() < 0.5 ? 'heart' : 'petal', 1, this.x - this.dir * H * 0.34, this.y - H * 0.55, 12); }
    else if (a === 'thanden') { if (once(1, 0.02)) emit('puff', 12, this.x, this.y - H * 0.3, H * 0.4); if (this.every('bo', dt, 0.3)) emit('puff', 1, this.x, this.y - 6, H * 0.2); if (u % 4 > 2.6 && this.every('bo2', dt, 0.12)) emit('star', 1, this.x, this.y - H * 0.95, H * 0.5); }
    else if (a === 'muakiem') { const n = Math.floor(u / 1.3); if (u < 3.9 && once(n + 1, n * 1.3 + 0.55)) vetTrang(this); if (once(4, 4.1)) { emit('moon', 12, this.x - this.dir * H * 0.2, this.y - H, H * 0.4); gunSound('go'); } }
    else if (a === 'phunlua') { for (const [k, at] of [[1, 0.7], [2, 1.3], [3, 1.9], [4, 2.5]]) if (once(k, at)) { this.phun(6); gunSound('nem'); } }
    else if (this.boBo === 'vuongnganha' && a === 'hung' && !this.script) { if (this.every('bo', dt, 0.09)) emit(Math.random() < 0.5 ? 'star' : 'moon', 1, this.x + Math.cos(u * 3) * H * 0.6, this.y - H * 0.85 + Math.sin(u * 3) * H * 0.2, 4); }
    else if (a === 'thosan') { if (u > 0.5 && u < 3.6 && this.every('bo', dt, 0.26)) emit('note', 1, this.x + this.dir * H * 0.42, this.y - H * 0.62, 12); if (once(1, 0.5) || once(2, 1.5) || once(3, 2.5)) gunSound('go'); }
    else if ((a === 'tam' || a === 'khando') && this.every('bo', dt, 0.6)) emit(a === 'tam' ? 'petal' : 'heart', a === 'tam' ? 3 : 1, this.x - this.dir * H * 0.3, up, H * 0.25);
  }
  stepMoon(dt) { // bay lượn hình số tám, rắc phấn trăng
    const a = this.air, u = T - this.since; if (!a || u > a.dur) { this.air = null; this.floatDown('happy'); return; } const k = Math.min(1, u / 1.4), e = k * k * (3 - 2 * k), ox = this.x, oy = this.y;
    this.x = a.x0 + (a.x - a.x0) * e + Math.sin(u * a.sp) * a.wide * e; this.y = Math.max(this.H * 1.05, a.y - e * this.H * a.lift - Math.sin(u * 2.7) * this.H * a.wob * e); this.vx = (this.x - ox) / Math.max(dt, 0.004); this.vy = (this.y - oy) / Math.max(dt, 0.004); if (Math.abs(this.vx) > 25) this.dir = this.vx > 0 ? 1 : -1;
    if (this.every('moon', dt, a.fx === 'fire' ? 0.035 : 0.06)) emit(a.fx, 1, this.x - this.dir * this.H * 0.18, a.fx === 'fire' ? this.y - 4 : this.y - this.H * 0.42, a.fx === 'fire' ? 9 : this.H * 0.16);
  }
  welcome() { // bạn rời máy một lúc rồi quay lại
    if (juke.playing || this.stay || this.level < 1 || this.perch || this.script || !(CALM.includes(this.state) || this.state === 'sleep') || cfg.dungYen) return false; const x = mouse.x + (this.x > mouse.x ? 1 : -1) * this.H * 0.55, hi = () => { this.dir = mouse.x > this.x ? 1 : -1; this.set('happy', 3); this.say('quayve'); emit('heart', 4, this.x, this.y - this.ph * 0.8, this.H * 0.3); };
    this.interrupt(); if (Math.abs(x - this.x) > this.H * 0.5) this.walkTo(x, true, hi); else hi(); return true;
  }
  stalk() { // báo trước rồi mới đuổi
    this.dir = mouse.x > this.x ? 1 : -1; this.set('aim', 3); this.say('sapbat'); emit('text', 1, this.x, this.y - this.ph - 4, 2, '!'); this.nextChase = T + rand(300, 600);
  }
  climb(force) { // tìm mép cửa sổ vừa tầm rồi nhảy lên
    if (!cfg.cuaSo) return false; const spots = [];
    for (const w of world.wins) if (w.id !== this.perch && w.y > this.H * 0.95 && w.y < FLOOR() - this.H * 0.35 && this.y - w.y < 1000) for (const [a, b] of this.inside(w.segs)) if (b - a > this.H * 0.9) spots.push({ a, b, y: w.y, id: w.id });
    if (!spots.length) return false;
    const s = pick(spots), x = rand(s.a + this.half, s.b - this.half), [lo, hi] = this.range();
    const from = clampTo(x + (Math.random() < 0.5 ? -1 : 1) * rand(80, 220), lo, hi);
    this.walkTo(from, force, () => { const w = world.wins.find((k) => k.id === s.id); if (w) this.leapTo(clampTo(x, w.x + 20, w.x + w.w - 20), w.y); else this.set('idle', 1); });
    return true;
  }

  obey(kind) { this.stay = kind; } // giữ đúng lệnh từ menu cho tới khi bạn chạm vào
  tell(state, sec, ...say) { if (!this.stay) { this.interrupt(); this.set(state, sec); } this.say(...say); } // báo tin: đang giữ lệnh thì chỉ nói, không đổi dáng
  decide() {
    if (focus.on) { this.set('read'); return; }
    if (food.on) { this.set('reach'); return; }
    if (stars.on) { this.set('gather'); return; }
    if (this.stay) { this.set(this.perch && ['kneel', 'sit'].includes(this.stay) ? 'ledge' : this.stay); return; }
    if (juke.playing && this.groove()) return;
    if (this.wantWatch()) { this.set('watch', rand(25, 60)); this.peekAt = T + rand(5, 10); if (!world.full) this.say('xem', {}, false); return; }
    if (T > this.nextTrip && !cfg.dungYen && !this.perch && !tag.on && !pets.some((p) => p.trip)) { this.stroll(); return; }
    const r = Math.random(), quiet = T - this.lastTouch;
    if (this.level >= 4 && T > (this.nextPurse || 60) && !this.perch && !world.busy && !world.full && T - mouse.moved < 60) { this.nextPurse = T + 600; chibi.purse(this.id).then((ok) => { if (!ok) return; if (CALM.includes(this.state) && !this.script && !playing() && !focus.on) { this.interrupt(); this.hand('tuisao', '<path d="M14 18 Q6 30 10 38 Q14 44 24 44 Q34 44 38 38 Q42 30 34 18Z" fill="#c98fd0"/><path d="M13 8 Q18 12 24 8 Q30 12 35 8 L33 18 H15Z" fill="#c98fd0"/><path d="M13 18 H35" stroke="#ffd34d" stroke-width="4"/><path d="M24 23 l3 6 l6.500 1 l-4.700 4.500 l1.100 6.500 l-5.900 -3.100 l-5.900 3.100 l1.100 -6.500 l-4.700 -4.500 l6.500 -1z" fill="#ffd34d" stroke-width="2.200"/>'); this.say('tuisao'); } else wallet(15); }); }
    if (quiet > 120 && r > 0.965 && !world.full && !duo.now && this.show()) return;
    if (quiet > 180 && r < 0.22 && this.level >= 3 && !this.perch && !cfg.dungYen && T - mouse.moved < 600 && Math.abs(mouse.x - this.x) > this.H * 0.8) { this.walkTo(mouse.x + (this.x > mouse.x ? 1 : -1) * this.H * 0.45, false, () => { this.set('sleep', rand(60, 120)); this.say('nguben', {}, false); }); return; }
    if (quiet > 180 && r < 0.22) { this.set('sleep', rand(40, 100)); this.say('ngu', {}, false); return; }
    if (!cfg.dungYen) {
      if (r < 0.45) { const [a, b] = this.range(), x = rand(a, b); if (Math.abs(x - this.x) > this.H * 0.4) { this.walkTo(x); return; } }
      else if (r < 0.57 && this.climb(false)) return;
      else if (r < 0.62 && this.perch) { const s = this.seg(); if (s) { this.walkTo(this.x < (s.a + s.b) / 2 ? s.a : s.b, false, () => this.leapTo(clampTo(this.x + this.dir * this.H * 0.8, this.half, innerWidth - this.half), this.y + 1)); return; } }
      else if (T > this.nextChase && T - mouse.moved < 4 && !world.busy && !world.full && !pets.some((p) => p.chaseEnd > T || p.state === 'aim')) { this.stalk(); return; }
    }
    if (r < 0.76) { this.set(this.perch && Math.random() < 0.7 ? 'ledge' : Math.random() < 0.55 ? 'kneel' : 'sit', rand(8, 20)); return; }
    if (r < 0.8) { this.set('dance', 5.3); return; }
    if (r < 0.84) { this.jump(0.6); return; }
    if (r < 0.89) { this.set('stretch', 2.4); return; }
    this.set('idle', rand(3, 8)); if (Math.random() < 0.35) this.say('noi', {}, false);
  }
  wantWatch() { return cfg.nhinCung && (world.busy || world.full) && !this.script; }

  step(dt) {
    const st = this.state, lying = st === 'splat' && !(this.art.isImage && this.art.own('te'));
    if (st === 'hunt') this.rot = approach(this.rot, clampTo(this.vy / 900, -1, 1) * 22, 6, dt); else if (st !== 'fly') this.rot = approach(this.rot, lying ? (this.rot >= 0 ? 88 : -88) : this.nghieng || 0, lying ? 16 : 11, dt);
    this.lie = approach(this.lie, lying ? 1 : 0, lying ? 16 : 11, dt); this.swing = approach(this.swing, 0, 5, dt); this.open = approach(this.open, 0, 6, dt);
    if (this.stone) { if (T < this.stone && !['drag', 'fly', 'fall', 'getup'].includes(st) && !playing()) return; this.stone = 0; this.root.style.filter = ''; emit('dust', 6, this.x, this.y - this.H * 0.4, this.H * 0.3); if (st === 'idle' && !this.stay) this.set('stretch', 2.4); if (CALM.includes(st)) this.say('hetda', {}, false); }
    if (st === 'drag') return;
    if (st === 'hang') { this.stepHang(dt); return; }
    if (st === 'hunt') { this.stepHunt(dt); return; }
    if (st === 'card') { if (cards.on) cards.move(this, dt); else this.floatDown('idle'); return; }
    if (st === 'duel') { if (gun.on) gun.move(this, dt); else gun.release(this, 'idle'); return; }
    if (st === 'cau') { if (cau.on) cau.move(this, dt); else { this.duelH = 0; this.art.setHeight(this.H); this.floatDown('idle'); } return; }
    if (st === 'phantrang') { this.stepMoon(dt); return; }
    if (st === 'stroll') { this.stepStroll(dt); return; }
    if (st === 'away') { if (T > this.until || playing() || focus.on) this.comeBack(); return; }
    if (st === 'fall' || st === 'fly' || st === 'jump') { this.stepAir(dt); return; }

    // bám theo mặt đất / cửa sổ
    const s = this.seg();
    if (s === false) { this.drop(); this.say('roi', {}, false); return; }
    this.y = s ? s.y : FLOOR() - (this.nang || 0); // nang: đang đứng trên núi trong vở Sơn Tinh
    if (!s) this.x = clampTo(this.x, this.half, innerWidth - this.half);
    if (st === 'walk') {
      if (cfg.dungYen && !this.script && !this.goal) { this.set('idle', 2); return; }
      const left = (this.target - this.x) * this.dir, ease = Math.min(1, 0.25 + (T - this.since) * 2, 0.3 + Math.max(0, left) / (this.H * 0.35));
      const d = (this.run ? Math.max(210, cfg.tocDo * 2.6) * (this.H / 200) : cfg.tocDo) * (this.run ? Math.max(ease, 0.6) : ease) * dt; this.x += this.dir * Math.min(d, Math.max(0, left) + 0.5); this.dist += d;
      if (left <= 1) { const g = this.goal; this.goal = null; this.set('idle', this.script ? Infinity : rand(2, 6)); if (g) g(); }
      return;
    }
    if (st === 'gather') { if (stars.on) stars.run(this, dt); else this.set('idle', 1); return; }
    if (st === 'present') { if (T > this.until) this.receive(); return; }
    if (st === 'pat') {
      if (this.every('h', dt, 0.32)) emit('heart', 1, this.x, this.y - this.ph, this.H * 0.25);
      if (T - this.pat.last > 0.9) { if (this.kneelPat) this.set('kneel', rand(6, 14)); else this.set('happy', 1.2); this.pat.n = 0; } return;
    }
    if (st === 'culet') { // hết cù thì thở, cù lâu quá thì chạy mất
      if (this.every('ha', dt, 0.55)) emit('text', 1, this.x + rand(-0.3, 0.3) * this.H, this.y - this.ph - 4, 6, pick(['ha', 'hi', 'haha'])); const b = this.bung;
      if (T - this.since > 5) { b.rest = T + 7; b.n = 0; this.say('culetthua'); const side = mouse.x > this.x ? -1 : 1, [lo2, hi2] = this.range(), x = clampTo(this.x + side * this.H * 2.2, lo2, hi2); if (!cfg.dungYen && Math.abs(x - this.x) > this.H * 0.8) this.walkTo(x, true, () => { this.dir *= -1; this.set('tired', 3); }); else this.set('tired', 3); }
      else if (T - b.last > 0.8) { b.n = 0; this.set('tired', 1.8); } return;
    }
    if (st === 'read') { if (!focus.on) this.set('idle', 1); return; }
    if (st === 'reach') { if (!food.on) this.set('idle', 1.5); else food.guide(this, dt); return; }
    if (st === 'watch') {
      const f = world.focus; this.tilt = approach(this.tilt, f ? clampTo((f.x + f.w / 2 - this.x) / 500, -1, 1) * this.dir : 0, 3, dt);
      if (T > this.peekAt + 2.8) { this.peekAt = T + rand(12, 26); this.cheer = Math.random() < (world.full ? 0.4 : 0.2) ? T + 1.6 : 0; }
      if (!this.wantWatch()) { this.set('stretch', 2.4); return; }
      if (T > this.until && !world.full) { this.set('idle', rand(20, 40)); this.watchRest = true; }
      return;
    }
    if (st === 'aim') { if (Math.abs(mouse.x - this.x) > 12) this.dir = mouse.x > this.x ? 1 : -1; if (world.busy || world.full) { this.set('idle', 2); return; } }
    if (st === 'sleep' && this.every('z', dt, 0.9)) emit('z', 1, this.x + this.H * 0.28, this.y - this.ph * 0.8, 4);
    if (this.shiny === undefined || this.shinyFor !== this.worn) { this.shinyFor = this.worn; this.shiny = Object.values(this.worn || {}).some((k) => ITEMS.WEAR[k] && ITEMS.WEAR[k].glow); }
    if (this.shiny && this.every('shine', dt, 1.1)) emit('moon', 1, this.x, this.y - this.H * 0.45, this.H * 0.38); // món huyền thoại thì lấp lánh
    this.stepQuy(dt); if (st === 'nhac') { if (!juke.playing) { this.set('happy', 2.2); return; } if (juke.bar !== this.bar) { this.bar = juke.bar; if (this.bar % 2 === 0) this.style = juke.move(this.style); } if (T > this.until) this.dancedAt = T; }
    if (st === 'tungbanh') this.stepCookie();
    if (st === 'bo') { this.stepSuit(dt); if (this.kick) this.kick = approach(this.kick, 0, 7, dt); }
    if (st === 'muaquat' && this.every('petal', dt, 0.13)) emit('petal', 1, this.x, this.y - this.ph * 0.75, this.H * 0.55);
    if (st === 'dance' && this.every('n', dt, 0.45)) emit('note', 1, this.x, this.y - this.ph * 0.9, this.H * 0.4);
    if (st === 'splat' && this.every('s', dt, 0.4)) emit('star', 1, this.x, this.y - this.H * 0.45, this.H * 0.3);
    if (st === 'spicy' && this.every('f', dt, 0.045)) { const m = this.mouth(); emit('fire', 1, m.x + this.dir * this.H * 0.12, m.y, 7); }
    if (st === 'sulk' && this.every('p', dt, 1.3)) emit('puff', 3, this.x + this.dir * this.H * 0.2, this.y - this.ph * 0.95, 8);
    if (st === 'tired' && this.every('w', dt, 0.5)) emit('sweat', 1, this.x + (this.art.isImage ? 0 : this.dir * this.H * rand(0.02, 0.16)), this.y - (this.art.isImage ? this.ph * 0.82 : this.H * 0.68), 3);
    // đang rảnh mà người dùng bắt đầu gõ phím / chơi game thì lại ngồi xem
    if (['idle', 'sit', 'kneel', 'ledge'].includes(st) && !juke.playing && !this.stay && !this.watchRest && T - this.since > 1.2 && !focus.on && !food.on && this.wantWatch()) this.decide();
    if (T > this.until) {
      this.watchRest = false;
      if (st === 'aim') this.startHunt(14);
      else if (st === 'crouch') { this.vy = this.jumpV; this.vx = this.jumpX || 0; this.perch = null; this.set('jump'); }
      else if (st === 'splat') this.set('getup', 0.9);
      else if (st === 'getup') {
        this.thrown = this.thrown.filter((k) => T - k < 90);
        if (this.thrown.length >= 4 && !focus.on && !playing()) { this.thrown = []; this.set('sulk', 45); this.say('doi'); this.gain(-3); } else this.set('idle', 2);
      } else if (st === 'sulk') { this.set('idle', 2); }
      else if (this.script) this.until = Infinity;
      else this.decide();
    }
  }
  land(y, id) {
    this.y = y; this.perch = id; this.landed = T;
  }
  stepAir(dt) {
    const st = this.state, y0 = this.y;
    this.vy += (this.soft ? G * 0.3 : G) * dt; if (this.soft) { this.vy = Math.min(this.vy, 380); this.vx = approach(this.vx, 0, 2, dt); } this.x += this.vx * dt; this.y += this.vy * dt; if (st === 'fly') this.rot += this.spin * dt;
    const lo = this.half * 0.8, hi = innerWidth - lo;
    if (this.x < lo || this.x > hi) { this.x = clampTo(this.x, lo, hi); if (Math.abs(this.vx) > 300) emit('star', 4, this.x, this.y - this.H / 2); this.vx *= -0.55; this.spin *= -0.7; }
    if (this.y - this.H < 0 && this.vy < 0 && st !== 'jump') { this.y = this.H; this.vy *= -0.35; }
    const on = this.vy > 0 ? this.landingOn(y0, this.y) : null, gy = on ? on.y : FLOOR();
    if (this.y < gy) return;
    const v = this.vy, id = on ? on.id : null; this.land(gy, id);
    if (st === 'fall' && this.after) { const a = this.after; this.after = null; this.soft = false; this.vx = this.vy = 0; this.greeted = true; this.set(a, a === 'tired' ? 3.2 : a === 'dance' ? 4.5 : 2.2); return; }
    if (st === 'jump') {
      this.vy = this.vx = 0; emit('dust', 4, this.x, this.y - 4, this.H * 0.2);
      this.set('idle', this.script ? Infinity : 1.2); if (id && !this.script) this.say('lencao', {}, false);
      return;
    }
    if (st === 'fly') {
      if (v > 700 && !this.bounced) { this.bounced = true; this.perch = null; this.vy = -v * 0.36; this.vx *= 0.6; this.spin *= 0.6; emit('dust', 5, this.x, this.y - 5); return; }
      this.rot = ((this.rot + 180) % 360 + 360) % 360 - 180; this.splat(); this.say('te');
    } else if (!this.greeted) { this.greeted = true; this.vx = 0; this.set('happy', 2.5); setTimeout(() => { if (this.root.isConnected) { const k = deY.hello(this); this.say(k, deY.v || {}, false); deY.v = null; } }, pets.indexOf(this) * 1700); }
    else if (v > 1500) { this.rot = 1; this.splat(); this.say('roi'); }
    else { this.vx = this.vy = 0; emit('dust', 4, this.x, this.y - 4, this.H * 0.2); this.set('idle', 1.5); }
  }

  /* ---- Đuổi bắt chuột ---- */
  startHunt(sec, game = false) { this.interrupt(); this.perch = null; this.hunt = { game, v: 0, dash: 0, rest: 0, next: T + rand(4, 6.5) }; this.vx = this.vy = 0; this.chaseEnd = T + sec; this.set('hunt'); }
  floatDown(then) { this.chaseEnd = 0; this.vx *= 0.3; this.vy = 0; this.soft = true; this.after = then; this.bounced = false; this.set('fall'); } // hạ xuống nhẹ nhàng rồi làm việc tiếp theo
  stepHunt(dt) { // chạy tự do hai chiều, có quán tính nên đổi hướng gấp là né được
    const q = this.hunt, H = this.H, cx = this.x, cy = this.y - H * 0.5;
    if (T > this.chaseEnd || (!q.game && (world.busy || world.full))) { this.say('met'); this.floatDown('tired'); return; }
    const mx = clampTo(mouse.x, 0, innerWidth), my = clampTo(mouse.y, 0, innerHeight), dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1, live = !q.game || tag.inside();
    if (live && T - this.since > 0.8 && Math.abs(dx) < H * 0.24 && Math.abs(dy) < H * 0.36) { // chạm được con trỏ
      if (q.game) { tag.finish(this); return; }
      this.chaseEnd = 0; this.set('hang', 3.6); this.say('bat'); this.gain(2); emit('heart', 5, mouse.x, mouse.y, 24); return;
    }
    const top = q.game ? tag.speed() : 400 * clampTo(innerWidth / 1500, 0.8, 1.6);
    if (T < q.rest) { this.vx = approach(this.vx, 0, 7, dt); this.vy = approach(this.vy, 0, 7, dt); } // khựng lại lấy hơi sau cú lao
    else if (q.warn) { this.vx = approach(this.vx, 0, 9, dt); this.vy = approach(this.vy, 0, 9, dt); if (T > q.warn) { q.warn = 0; q.dash = T + 0.4; const v = Math.min(top * 2.3, q.reach / 0.36); this.vx = Math.cos(q.aim) * v; this.vy = Math.sin(q.aim) * v; } }
    else if (T < q.dash) { if (this.every('trail', dt, 0.04)) emit('puff', 1, this.x, this.y - H * 0.2, 6); if (q.dash - T <= dt) { q.rest = T + 0.8; q.next = T + rand(4, 7) / (q.game ? tag.agile() : 1); } }
    else {
      let ax = dx / d, ay = dy / d; for (const o of pets) if (o !== this && o.state === 'hunt') { const ex = this.x - o.x, ey = this.y - o.y, e = Math.hypot(ex, ey) || 1; if (e < H * 1.1) { ax += ex / e * 0.9; ay += ey / e * 0.9; } } // tản ra để bao vây
      const k = 1 - Math.exp(-(q.game ? (1.9 + 0.9 * (1 - tag.left / TAG_TIME)) * tag.agile() : 2) * dt); this.vx += (ax * top - this.vx) * k; this.vy += (ay * top - this.vy) * k;
      if (T > q.next && d > H * 1.1 && d < H * 5) { q.warn = T + 0.6; q.aim = Math.atan2(dy, dx); q.reach = d + H * 0.8; /* khoá hướng ngay lúc hiện dấu ! nên né sang bên là thoát */ emit('text', 1, this.x, this.y - this.ph - 4, 2, '!'); if (q.game && Math.random() < 0.5) this.say('duoilao', {}, false); }
    }
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.x < this.half || this.x > innerWidth - this.half) { this.x = clampTo(this.x, this.half, innerWidth - this.half); this.vx *= -0.3; }
    const roof = H * 0.55; if (this.y < roof || this.y > FLOOR()) { this.y = clampTo(this.y, roof, FLOOR()); this.vy *= -0.2; }
    const sp = Math.hypot(this.vx, this.vy); this.dist += Math.max(sp, 60) * 0.75 * dt; if (Math.abs(this.vx) > 40) this.dir = this.vx > 0 ? 1 : -1; else if (Math.abs(dx) > 20) this.dir = dx > 0 ? 1 : -1;
    if (sp > 200 && this.y < FLOOR() - 8 && this.every('air', dt, 0.13)) emit(this.id === 'lunette' ? 'star' : 'puff', 1, this.x - this.dir * H * 0.2, this.y - H * 0.05, 8);
  }
  stepHang(dt) {
    const ox = this.x; this.x = approach(this.x, mouse.x, 22, dt); this.y = Math.min(FLOOR(), approach(this.y, mouse.y + this.H * 0.86, 22, dt));
    this.swing = clampTo(this.swing + (this.x - ox) * 0.5, -38, 38);
    if (Math.hypot(mouse.vx, mouse.vy) > 3800 && !this.after) { this.vx = clampTo(mouse.vx * 0.4, -1500, 1500); this.vy = clampTo(mouse.vy * 0.4, -1200, 900); this.bounced = false; this.spin = 420; this.set('fly'); this.say('nem'); }
    else if (T > this.until) { if (this.after) this.floatDown(this.after); else { this.vx = this.vy = 0; this.bounced = false; this.set('fall'); } }
  }

  /* ---- Vẽ ---- */
  draw() {
    if (this.stone) { this.root.style.filter = 'grayscale(1) brightness(.88) contrast(1.15)'; return; } // hoá đá thì đứng im
    const st = this.state, u = T - this.since, img = this.art.isImage, h = this.H, near = T - mouse.moved < 4 || st === 'aim';
    const lookAt = food.on && food.held ? food.held : mouse;
    const lookX = near ? clampTo((lookAt.x - this.x) / 260, -1, 1) * this.dir : 0, lookY = near ? clampTo((lookAt.y - (this.y - h * 0.62)) / 260, -1, 1) : 0;
    const peek = st === 'watch' && (T > this.peekAt || u < 0.5), back = st === 'watch' ? !peek : st === 'sulk' && u % 9 < 7.5;
    if (back !== this.back) { this.back = back; this.turnAt = T; }
    const toUser = this.talking() && !this.script && ['sit', 'ledge', 'read'].includes(st); // nói với bạn thì quay ra nhìn bạn
    this.side = !toUser && !this.nhinThang && (st === 'duel' || (st === 'cau' && (this.cauPose || 'cau') === 'cau') || (st === 'bo' && (this.boPose || ['rung', 'danh', 'do', 'cao', 'ne', 'chayda'].includes(this.boAct) || (this.boAct === 'taysung' && u > 3.9 && u < 5.8))) || (st === 'card' && this.cardSide) || (st === 'gather' && Math.abs(this.vx) > 60) || SIDE.includes(st) || (!!this.script && (st === 'idle' || st === 'reach')) || ((st === 'jump' || st === 'crouch') && Math.abs(st === 'jump' ? this.vx : this.jumpX || 0) > 60));
    const env = { x: (this.x + (this.treo ? Math.sin(this.treo.g) * this.treo.P : 0)) * this.dir * 300 / h, y: (this.y + (this.dy || 0)) * 300 / h, rot: st === 'drag' || st === 'hang' ? this.swing * this.dir : this.rot };
    if (this.dir !== this.lastDir) { this.lastDir = this.dir; if (this.art.flip) this.art.flip(env); }
    const running = st === 'walk' && this.run || st === 'hunt', aloft = st === 'hunt' && this.y < FLOOR() - 6, q0 = this.hunt;
    const gliding = st === 'hunt' && ((aloft && this.id === 'lunette') || (q0 && T < q0.dash)), ready = st === 'hunt' && q0 && (q0.warn || T < q0.rest);
    this.root.style.display = st === 'away' ? 'none' : '';
    this.root.style.zIndex = st === 'card' || st === 'duel' || st === 'cau' ? 4 : '';
    this.art.pose(st === 'cau' ? this.cauPose || 'cau' : st === 'duel' ? this.duelPose || 'duel' : st === 'bo' && this.boPose ? this.boPose : st === 'card' ? (this.cardPose || 'idle') : st === 'stroll' ? 'walk' : st === 'present' ? 'offer' : st === 'phantrang' ? (this.air && this.air.pose === 'luot' ? 'walk' : this.air && this.air.pose) || 'glide' : st === 'hunt' ? (ready ? (T < q0.rest ? 'tired' : 'aim') : gliding ? 'glide' : 'walk') : st, T, this.talking(), { u: st === 'duel' ? T - (this.poseAt || 0) : u, dist: this.dist, vy: this.vy, swing: this.swing, lookX, lookY, env, run: running, back, side: this.side, mode: this.teaMode, hold: st === 'duel' ? this.duelHold : st === 'bo' && this.boPose ? 'gun' : this.hold, kick: this.kick, belt: st === 'duel', kneel: st === 'pat' && this.kneelPat, move: Math.abs(this.vx) > 30, peek: !back, act: this.boAct, khoi: this.khoi, gr: juke.gr(), style: this.style, tilt: this.tilt, cheer: this.cheer > T, open: this.open, hand: this.handA, vui: this.vui, du: this.treo ? this.treo.k : undefined });
    let sx = 1, sy = 1, r = 0, dx = 0, dy = 0; const q = (k) => { sy *= 1 + k; sx *= 1 - k * 0.7; };
    if (img) {
      const w = this.dist / this.art.cycle() * Math.PI * 2;
      if (['walk', 'hunt', 'stroll', 'gather'].includes(st)) { dy = -Math.abs(Math.sin(w)) * h * 0.035; r = Math.sin(w) * 3.2; q(Math.cos(w * 2) * -0.018); }
      else if (['happy', 'yum', 'hifive'].includes(st)) { const j = Math.abs(Math.sin(u * 7)); dy = -j * h * 0.08; q(j * 0.05 - 0.03); }
      else if (st === 'culet') { r = Math.sin(T * 17) * 6; q(Math.sin(T * 14) * 0.03); }
      else if (st === 'chocma') { r = -6 * Math.exp(-u * 3); q(-0.08 * Math.exp(-u * 4)); }
      else if (st === 'phung') q(0.03 + Math.sin(T * 3) * 0.015);
      else if (st === 'dua') { dy = -Math.abs(Math.sin(T * (this.vx ? 9 : 4))) * h * 0.03; r = this.vx ? Math.sin(T * 9) * 3 : 0; }
      else if (st === 'pat' || st === 'hug') { r = Math.sin(T * 7) * 4; q(-0.05 + Math.sin(T * 14) * 0.015); }
      else if (st === 'crouch') q(-0.17 * Math.min(1, u / 0.12));
      else if (st === 'jump') q(this.vy < 0 ? 0.08 : 0.02);
      else if (st === 'nhac') { const g = juke.gr() || { ph: 0, en: 0 }, b = g.ph * Math.PI, e = 0.55 + 0.6 * g.en, hop = Math.abs(Math.cos(b)); r = Math.sin(b) * 9 * e; dx = Math.sin(b) * h * 0.03; dy = -hop * h * 0.045 * e; q(hop * 0.05 - 0.03); }
      else if (st === 'dance') { const b = T * 7.2; r = Math.sin(b) * 9; dx = Math.sin(b) * h * 0.05; dy = -Math.abs(Math.sin(b)) * h * 0.05; q(Math.cos(b * 2) * 0.04); }
      else if (st === 'stretch') q(Math.sin(Math.min(1, u / 2.4) * Math.PI) * 0.09);
      else if (['getup', 'yuck', 'spicy'].includes(st)) r = Math.sin(T * 22) * 4;
      else if (st === 'chew' || st === 'talk') q(Math.sin(T * 14) * 0.025);
      else if (st === 'fall') q(0.05);
      else if (['idle', 'sit', 'kneel', 'tea', 'sleep', 'read', 'watch', 'ledge', 'tired', 'sulk', 'reach'].includes(st)) q(Math.sin(T * (st === 'sleep' ? 1.6 : 2.6)) * 0.013);
      else if (st === 'duel') { if (this.duelPose === 'ouch') r = Math.sin(T * 30) * 6; else if (this.duelPose === 'giveup') r = Math.sin(T * 8) * 9; else if (this.duelPose === 'walk') { dy = -Math.abs(Math.sin(w)) * h * 0.035; r = Math.sin(w) * 3; } else q(Math.sin(T * 2.6) * 0.013); }
      if (this.talking()) q(0.014 * Math.sin(T * 15));
    } else { if (st === 'happy' || st === 'yum') dy = -Math.abs(Math.sin(u * 7)) * h * 0.05; if (st === 'jump') q(this.vy < 0 ? 0.05 : 0); }
    if (T - this.landed < 0.32) q(-0.17 * (1 - (T - this.landed) / 0.32) * Math.cos((T - this.landed) * 12));
    const tk = (T - this.turnAt) / 0.5; if (tk < 1 && !img) dy -= Math.sin(tk * Math.PI) * h * 0.025; // nhún nhẹ khi xoay người
    this.dy = dy;
    const ph = this.ph, mid = ph / 2; let tf;
    if (st === 'drag' || st === 'hang') tf = `translate(0,${-ph * 0.9}px) rotate(${this.swing * this.dir}deg) translate(0,${ph * 0.9}px)`;
    else tf = `translate(0,${this.lie * (mid - this.art.lieHalf()) - mid}px) rotate(${this.rot}deg) translate(0,${mid}px) rotate(${r}deg) scale(${sx},${sy})`;
    if (this.treo) { const q = this.treo; tf = `translate(0,${-q.P}px) rotate(${-q.g * this.dir * 180 / Math.PI}deg) translate(0,${q.P}px)`; } // ngồi xích đu: cả người xoay quanh xà treo, cứng theo dây
    if (st === 'gather') { // giỏ hứng sao trên đầu
      if (!this.basket) { const e = this.basket = document.createElement('div'); e.className = 'food'; e.style.transform = 'translate(-999px, -999px)'; e.innerHTML = `<svg viewBox="0 0 80 44" width="100%"><g ${window.STROKE}><path d="M4 8 H76 L66 40 H14Z" fill="#d9a35c"/><path d="M8 18 H72 M11 28 H69 M24 9 L28 39 M40 9 V39 M56 9 L52 39" fill="none" stroke="#a8733a" stroke-width="2.600"/><path d="M2 8 H78" stroke-width="8"/><path d="M3 8 H77" stroke="#efc588" stroke-width="3.500"/></g></svg>`; document.body.append(e); }
      this.basket.style.width = h * 0.56 + 'px'; this.basket.style.transform = `translate(${this.x}px, ${this.y - h * 0.98 + Math.sin(this.dist / 9) * 2}px) translate(-50%,-50%) rotate(${clampTo(this.vx / 90, -7, 7)}deg)`; this.basket.style.display = '';
    } else if (this.basket) this.basket.style.display = 'none';
    if (this.giftEl) this.giftEl.style.transform = `translate(${this.x + this.dir * h * 0.36}px, ${this.y - h * 0.46 + Math.sin(T * 4) * 3}px) translate(-50%,-50%) scale(${1 + Math.sin(T * 5) * 0.06})`;
    const cloudy = this.id !== 'lunette' && (st === 'card' || aloft || (st === 'fall' && this.soft)); if (cloudy !== this.cloudOn) { this.cloudOn = cloudy; this.cloud.classList.toggle('on', cloudy); }
    if (cloudy) this.cloud.style.width = h * 0.62 + 'px';
    this.root.style.transform = `translate3d(${this.x + dx}px, ${this.y + (this.treo ? 0 : dy)}px, 0)`;
    this.flipEl.style.transform = `scaleX(${this.dir * (img && cfg.anhNhinSangTrai ? -1 : 1)})`;
    this.bodyEl.style.transform = tf;
    if (this.words) { const n = this.voice.word(); this.words.forEach((s, k) => { if (k <= n) s.classList.add('said'); }); if (n >= this.words.length - 1) this.words = null; }
    const tall = this.lie > 0.5 ? h * 0.55 : h * (this.low ? 0.9 : 1.02), top = this.y + dy - tall - (['dance', 'happy', 'jump', 'yum'].includes(st) ? h * 0.05 : 0);
    const place = (el, up) => { const w = el.offsetWidth; el.style.transform = `translate(${clampTo(this.x - w / 2, 6, innerWidth - w - 6)}px, ${Math.max(6, top - el.offsetHeight - up)}px)`; };
    if (this.bubble.classList.contains('on')) place(this.bubble, this.tag.classList.contains('on') ? 40 : 8);
    if (this.tag.classList.contains('on')) place(this.tag, 6);
  }

  /* ---- Chuột ---- */
  box() { if (this.treo) { const h = this.H, x = this.x + Math.sin(this.treo.g) * (this.treo.P - h * 0.35); return [x - h * 0.3, this.y - h * 0.86, x + h * 0.3, this.y]; } if (this.nghieng < -40) { const h = this.H; return [this.x - h * 0.36, this.y - h * 0.84, this.x + h * 0.4, this.y - h * 0.14]; } /* đang nằm võng */ const h = this.H, flat = this.lie > 0.5, w = flat ? h * 0.5 : this.pw * 0.45; return [this.x - w, this.y - (flat ? h * 0.5 : this.ph * (this.low ? 0.88 : 0.98)), this.x + w, this.y + 2]; }
  hit(x, y) { const b = this.box(); return x > b[0] && x < b[2] && y > b[1] && y <= b[3]; }
  tickle(x, y) { // cù lét: rê chuột qua lại trên bụng
    const b = this.bung = this.bung || { n: 0, last: -99, x, dir: 0, run: 0, rest: 0 }, d = x - b.x; b.x = x; if (!d) return;
    if (!this.hit(x, y) || y < this.y - this.ph * (this.low ? 0.32 : 0.42) || T < b.rest || BUSY.includes(this.state) || this.script || !['idle', 'walk', 'sit', 'kneel', 'ledge', 'happy', 'stretch', 'sleep', 'dance', 'culet', 'chocma', 'phung', 'nhac'].includes(this.state)) { b.run = b.n = 0; return; }
    if (T - b.last > 0.7) b.n = 0; if (Math.sign(d) !== b.dir) { if (b.run > this.H * 0.06) { b.n++; b.last = T; } b.dir = Math.sign(d); b.run = 0; } b.run += Math.abs(d);
    if (this.state !== 'culet' && b.n >= 5) { this.stay = null; this.interrupt(); this.lastTouch = T; this.set('culet'); this.say('culet'); if (T - this.patGain > 25) { this.patGain = T; this.gain(1); } }
  }
  hover(x, y) { // xoa đầu
    this.tickle(x, y); const p = this.pat, onHead = this.hit(x, y) && y < this.y - this.ph * (this.low ? 0.4 : 0.5);
    if (!onHead || BUSY.includes(this.state) || ['read', 'tea', 'reach', 'gather', 'present', 'stroll', 'chew', 'yuck', 'spicy', 'yum'].includes(this.state)) { p.x = x; p.run = 0; return; }
    const d = x - p.x; p.x = x; if (!d) return;
    if (T - p.last > 0.9) p.n = 0;
    if (Math.sign(d) !== p.dir) { if (p.run > this.H * 0.06) { p.n++; p.last = T; } p.dir = Math.sign(d); p.run = 0; }
    p.run += Math.abs(d);
    if (this.state === 'pat') p.last = T;
    else if (p.n >= 3) {
      const sulk = this.state === 'sulk'; this.kneelPat = this.state === 'kneel'; this.stay = null; this.interrupt(); this.lastTouch = T; this.set('pat'); p.last = T; chibi.task('xoa', 1); this.say(sulk ? 'hetdoi' : 'xoa');
      if (sulk) this.gain(2); else if (T - this.patGain > 25) { this.patGain = T; this.gain(1); }
    }
  }
  grabStart() { this.stay = null; this.soft = false; this.after = null; this.interrupt(); this.chaseEnd = 0; this.perch = null; this.rot = 0; this.lie = 0; this.set('drag'); this.say('keo'); }
  letGo(vx, vy) {
    const sp = Math.hypot(vx, vy), k = sp > 2600 ? 2600 / sp : 1; this.vx = vx * k; this.vy = vy * k; this.bounced = false;
    if (sp > 650) { if (Math.abs(vx) > 40) this.dir = vx > 0 ? 1 : -1; this.rot = this.swing * this.dir; this.spin = Math.min(900, 220 + Math.abs(vx) * 0.35); this.thrown.push(T); this.set('fly'); this.say('nem'); }
    else { this.vx *= 0.5; this.vy = Math.max(0, this.vy); this.set('fall'); }
  }
  handAt(x, y) { // con trỏ có đang ở trên một bàn tay không
    if (this.art.isImage || !this.art.hands || this.lie > 0.3 || this.back || this.script || this.trip || !this.greeted || !['idle', 'walk', 'sit', 'kneel', 'ledge', 'happy', 'stretch', 'dance', 'nhac', 'chocma'].includes(this.state)) return null;
    const b = this.box(); if (x < b[0] - 20 || x > b[2] + 20 || y < b[1] || y > b[3] + 6) return null; const R = Math.max(14, this.H * 0.085); let best = null; for (const h of this.art.hands()) { if (!h) continue; const d = Math.hypot(h.x - x, h.y - y); if (d < R && (!best || d < best.d)) best = { x: h.x, y: h.y, d, R }; } return best;
  }
  cheek(x, y) { const k = this.low ? [0.55, 0.28] : [0.68, 0.42]; return x !== undefined && this.lie < 0.5 && Math.abs(x - this.x) < this.H * 0.21 && y > this.y - this.H * k[0] && y < this.y - this.H * k[1]; }
  poked(x) { // chọc má: vài cái thì nhột, nhiều quá thì phụng phịu
    this.stay = null; this.interrupt(); this.chaseEnd = 0; chibi.task('goi', 1); this.pokes = (this.pokes || []).filter((k) => T - k < 7); this.pokes.push(T); if (Math.abs(x - this.x) > 3) this.dir = x > this.x ? 1 : -1;
    if (this.pokes.length >= 5) { this.pokes = []; this.set('phung', 4); this.say('chocgian'); emit('puff', 4, this.x, this.y - this.ph * 0.95, 10); return; }
    this.set('chocma', 1.2); if (this.pokes.length % 2) this.say('chocma'); gunSound('tick'); if (this.level >= 3) emit('heart', 1, this.x, this.y - this.ph * 0.8, 10);
  }
  click(x, y) {
    if (this.state === 'tea') { this.lastTouch = T; this.say('cham', {}, false); emit('heart', 2, this.x, this.y - this.ph * 0.8, 14); return; }
    if (this.state === 'present') { this.receive(); return; }
    if (BUSY.includes(this.state) || this.state === 'pat') return;
    if (this.state === 'read') { this.say('docbam', { phut: Math.ceil(focus.left / 60) }); return; }
    if (['reach', 'gather', 'chew', 'yum', 'yuck', 'spicy'].includes(this.state)) return;
    if (this.state === 'sulk' || this.state === 'phung') { this.say('doibam'); return; }
    if (this.script === ban.now && ban.now) return;
    if (this.state !== 'sleep' && this.cheek(x, y)) { this.poked(x); return; }
    const asleep = this.state === 'sleep'; this.stay = null; this.interrupt(); this.chaseEnd = 0; this.set('happy', 2.2); chibi.task('goi', 1); this.say(asleep ? 'day' : 'cham'); if (this.level >= 3) emit('heart', 3, this.x, this.y - this.ph * 0.8, this.H * 0.3);
  }
  dbl() { if (['happy', 'idle', 'pat'].includes(this.state)) { this.act('jump'); this.stay = null; } }
}
