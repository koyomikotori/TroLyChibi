// Giọng "líu lo": tổng hợp trực tiếp từ câu chữ, không cần file. Có hai kiểu:
//   Nhật (mặc định): phách đều, 5 nguyên âm, liền hơi.   Việt: mỗi tiếng lên xuống theo dấu thanh.
window.createVoice = function () {
  let ctx = null, noise = null, live = null;
  const FORM = { a: [1000, 1650], ă: [950, 1700], â: [700, 1500], e: [720, 2400], ê: [520, 2650], i: [370, 3100], y: [370, 3100], o: [760, 1200], ô: [530, 950], ơ: [620, 1500], u: [400, 900], ư: [430, 1550] };
  const TONE = { '\u0301': [1, 1.1, 1.38], '\u0300': [0.96, 0.86, 0.76], '\u0309': [0.96, 0.76, 1.06], '\u0303': [1.05, 0.86, 1.42], '\u0323': [0.94, 0.82, 0.7] };
  const FLAT = [1.04, 1.06, 1.03];
  const WHO = { linhnhi: { f0: 345, rate: 1 }, lunette: { f0: 415, rate: 0.9, gain: 0.66 }, mai: { f0: 375, rate: 1.1, gain: 0.85 } };
  const MOOD = { ngu: [0.8, 0.62], te: [0.82, 0.68], roi: [1.1, 0.95], nem: [1.25, 1.1], keo: [1.14, 1.12], mua: [1.08, 1], xoa: [1.06, 0.88], nhay: [1.18, 1.1], day: [1.05, 1.15] };
  const NUM = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  const readNum = (n) => n < 10 ? NUM[n] : n < 20 ? 'mười' + (n % 10 ? ' ' + NUM[n % 10] : '') : n < 100 ? NUM[Math.floor(n / 10)] + ' mươi' + (n % 10 ? ' ' + NUM[n % 10] : '') : String(n).split('').map((d) => NUM[d]).join(' ');

  // Tách câu thành các tiếng: { word, tone, v1, v2, onset, len, pause }
  function parse(line) {
    const out = [];
    line.split(/\s+/).filter(Boolean).forEach((word, wi) => {
      const parts = /^\d+/.test(word) ? readNum(parseInt(word, 10)).split(' ') : [word];
      parts.forEach((part) => {
        const d = part.toLowerCase().normalize('NFD');
        const mark = Object.keys(TONE).find((k) => d.includes(k));
        const plain = d.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC');
        const letters = plain.replace(/[^a-zăâđêôơư]/g, ''), vs = letters.replace(/^(qu|gi(?=[aăâeêoôơuư]))/, '').match(/[aăâeêioôơuưy]+/);
        const pause = /[.…!?]$/.test(part) ? 0.16 : /[,~:;]$/.test(part) ? 0.09 : 0;
        if (!vs) { if (out.length) out[out.length - 1].pause += pause; return; }
        const v = vs[0];
        out.push({ wi, tone: mark ? TONE[mark] : FLAT, short: mark === '\u0323', v1: FORM[v[0]], v2: FORM[v[v.length - 1]], onset: letters.slice(0, letters.indexOf(v)), len: Math.min(0.5, 0.115 + 0.05 * (v.length - 1) + (/~/.test(part) ? 0.12 : 0)), pause, ask: /\?/.test(part) });
      });
    });
    return out;
  }
  function schedule(c, dest, line, who, event, t0) {
    const W = WHO[who] || WHO.linhnhi, [mp, mr] = MOOD[event] || [1, 1], syl = parse(line), nodes = [], marks = [];
    if (!noise || noise.sampleRate !== c.sampleRate) { noise = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate); const n = noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1; }
    let t = t0;
    syl.forEach((s, i) => {
      const dur = s.len / (W.rate * mr) * (s.short ? 0.75 : 1), drift = 1.05 - 0.1 * i / Math.max(1, syl.length - 1);
      const f0 = W.f0 * mp * drift * (0.97 + Math.random() * 0.06), T = s.ask ? [s.tone[0], s.tone[1] * 1.1, s.tone[2] * 1.3] : s.tone;
      if (/^(s|x|ch|tr|th|kh|ph|h|t|c|k|gi|r|v|d)/.test(s.onset)) { // phụ âm: một chút hơi
        const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), hiss = /^(s|x|ch|tr|ph|kh)/.test(s.onset), nd = hiss ? 0.045 : 0.018;
        n.buffer = noise; f.type = 'bandpass'; f.frequency.value = /^(s|x)/.test(s.onset) ? 5600 : hiss ? 3600 : 2200; f.Q.value = 0.9;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(hiss ? 0.13 : 0.1, t + 0.006); g.gain.linearRampToValueAtTime(0, t + nd);
        n.connect(f).connect(g).connect(dest); n.start(t, Math.random() * 0.2, nd + 0.02); nodes.push(n); t += nd * 0.6;
      }
      const o = c.createOscillator(), env = c.createGain(), nasal = /^(m|n|ng|nh)/.test(s.onset) ? 0.035 : 0.012;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * T[0], t); o.frequency.linearRampToValueAtTime(f0 * T[1], t + dur * 0.5); o.frequency.linearRampToValueAtTime(f0 * T[2], t + dur);
      env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1, t + nasal); env.gain.setValueAtTime(1, t + dur * 0.65); env.gain.linearRampToValueAtTime(0, t + dur);
      [[0, 7, 0.95], [1, 9, 0.6]].forEach(([k, q, amp]) => { // hai cộng hưởng tạo ra nguyên âm, trượt khi là nguyên âm đôi
        const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.Q.value = q; g.gain.value = amp;
        f.frequency.setValueAtTime(s.v1[k], t); f.frequency.linearRampToValueAtTime(s.v2[k], t + dur * 0.8); o.connect(f).connect(g).connect(env);
      });
      const lp = c.createBiquadFilter(), lg = c.createGain(); lp.type = 'lowpass'; lp.frequency.value = f0 * 1.6; lg.gain.value = 0.28; o.connect(lp).connect(lg).connect(env);
      env.connect(dest); o.start(t); o.stop(t + dur + 0.01); nodes.push(o);
      marks.push({ a: t - t0, b: t - t0 + dur, wi: s.wi });
      t += dur + 0.018 + s.pause / mr;
    });
    return { nodes, marks, end: t - t0 };
  }
  /* ---- Kiểu Nhật ----
     Chữ được đổi sang phách kiểu katakana: "Chào bạn" -> cha-o-ba-n. Mỗi phách dài gần bằng nhau, chỉ 5 nguyên âm,
     cả cụm dùng chung một nguồn âm nên liền hơi; cao độ thấp - cao - rồi hạ dần thay cho thanh điệu. */
  const JV = { a: [880, 1500, 2900], i: [340, 2750, 3500], u: [390, 1350, 2700], e: [560, 2250, 3000], o: [540, 960, 2800], N: [290, 1300, 2600] };
  const V5 = { a: 'a', ă: 'a', â: 'a', e: 'e', ê: 'e', i: 'i', y: 'i', o: 'o', ô: 'o', ơ: 'o', u: 'u', ư: 'u' };
  const C5 = [[/^ngh?|^nh|^n/, 'n'], [/^m/, 'm'], [/^ch|^tr/, 'ch'], [/^kh|^ph|^h/, 'h'], [/^th|^t/, 't'], [/^c|^k|^q/, 'k'], [/^s|^x/, 's'], [/^gi/, 'j'], [/^d/, 'y'], [/^g/, 'g'], [/^l|^r/, 'r'], [/^b/, 'b'], [/^đ/, 'd'], [/^v/, 'w'], [/^p/, 'p']];
  const END = [[/^(ng|nh|n)/, ['', 'N']], [/^m/, ['m', 'u']], [/^(ch|c)/, ['k', 'u']], [/^t/, ['t', 'o']], [/^p/, ['p', 'u']]];
  function morae(line) {
    const out = [];
    line.split(/\s+/).filter(Boolean).forEach((word, wi) => {
      const parts = /^\d+/.test(word) ? readNum(parseInt(word, 10)).split(' ') : [word];
      parts.forEach((part) => {
        const s = part.toLowerCase().normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC').replace(/[^a-zăâđêôơư]/g, '');
        const from = out.length;
        // từ nhiều âm tiết ("hehe") được tách tiếp: phụ âm đứng trước nguyên âm thuộc về tiếng sau
        for (const m of s.matchAll(/(qu|gi(?=[aăâeêoôơuư])|[^aăâeêioôơuưy]*)([aăâeêioôơuưy]+)([^aăâeêioôơuưy]*$)?/g)) {
          const c = /^g$/.test(m[1]) && /^i/.test(m[2]) ? 'j' : (C5.find(([r]) => r.test(m[1])) || [0, ''])[1];
          let vs = [...m[2]].map((v) => V5[v]).filter((v, i, a) => i < 5 && (v !== a[i - 1] || i > 1)); // nguyên âm trùng chỉ giữ khi kéo dài thật ("Áaaaa")
          if (vs.length > 2 && new Set(vs).size > 1) vs = vs.slice(0, 2);
          vs.forEach((v, i) => out.push({ wi, c: i ? '' : c, v }));
          const e = END.find(([r]) => r.test(m[3] || '')); if (e) out.push({ wi, c: e[1][0], v: e[1][1], weak: true });
        }
        if (out.length > from || out.length) {
          const l = out[out.length - 1];
          if (/~/.test(part)) l.long = 2.1;
          if (/[.…!?,~:;]$/.test(part)) { l.end = /[.…!?]$/.test(part) ? 0.13 : 0.07; if (/\?/.test(part)) l.ask = true; if (!l.long) l.long = 1.35; }
        }
      });
    });
    return out;
  }
  let soft = null, drift = null;
  function scheduleJa(c, dest, line, who, event, t0) {
    const W = WHO[who] || WHO.linhnhi, [mp, mr] = MOOD[event] || [1, 1], all = morae(line), nodes = [], marks = [], base = W.f0 * 0.91 * mp, beat = 0.103 / (W.rate * mr);
    if (!noise || noise.sampleRate !== c.sampleRate) { noise = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate); const n = noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1; }
    const N = 24, im = new Float32Array(N), re = new Float32Array(N); for (let k = 1; k < N; k++) im[k] = Math.pow(k, -1.45); // nguồn êm hơn sóng răng cưa
    soft = c.createPeriodicWave(re, im);
    const hiss = (t, d, freq, q, amp) => { const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + d * 0.35); g.gain.linearRampToValueAtTime(0, t + d); n.connect(f).connect(g).connect(dest); n.start(t, Math.random() * 0.15, d + 0.02); nodes.push(n); };
    if (!drift || drift.sampleRate !== c.sampleRate) { // dao động ngẫu nhiên chậm, giống dây thanh thật không bao giờ đứng yên
      const n = c.sampleRate * 2; drift = c.createBuffer(1, n, c.sampleRate); const d = drift.getChannelData(0), step = Math.floor(c.sampleRate * 0.045); let p = 0, q = Math.random() * 2 - 1;
      for (let i = 0; i < n; i++) { const k = i % step; if (!k) { p = q; q = i + step >= n ? 0 : Math.random() * 2 - 1; } const e = k / step; d[i] = p + (q - p) * e * e * (3 - 2 * e); }
    }
    const loop = (buf, to) => { const n = c.createBufferSource(); n.buffer = buf; n.loop = true; n.connect(to); nodes.push(n); return n; };
    const phrases = []; let cur = []; for (const m of all) { cur.push(m); if (m.end) { phrases.push(cur); cur = []; } } if (cur.length) phrases.push(cur);
    let t = t0;
    phrases.forEach((ph, pi) => {
      const o = c.createOscillator(), env = c.createGain(), start = t, top = base * (1 - 0.05 * Math.min(pi, 3)), n = ph.length, drop = Math.max(2, Math.ceil(n * 0.6)); // trọng âm rơi ở khoảng 60% cụm
      o.setPeriodicWave(soft); env.gain.setValueAtTime(0, t);
      // hơi thở đi qua cùng khoang miệng; rung nhẹ tăng dần về cuối cụm; cao độ và độ to dao động tự nhiên
      const breath = c.createGain(); breath.gain.value = 0.075; const air = loop(noise, breath);
      const jit = c.createGain(); jit.gain.value = 26; jit.connect(o.detune); const wob = loop(drift, jit);
      const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 5.2 + Math.random() * 0.8; vg.gain.setValueAtTime(3, t); vg.gain.linearRampToValueAtTime(20, t + 0.7); vib.connect(vg).connect(o.detune); nodes.push(vib);
      const shim = c.createGain(); shim.gain.value = 0.09; const sh = loop(drift, shim);
      const F = [[0, 3.6, 1], [1, 6, 0.6], [2, 7, 0.24]].map(([k, q, amp]) => { const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(JV[ph[0].v][k], t); g.gain.value = amp; o.connect(f).connect(g).connect(env); breath.connect(f); return f; });
      const lp = c.createBiquadFilter(), lg = c.createGain(); lp.type = 'lowpass'; lp.frequency.value = base * 1.5; lg.gain.value = 0.3; o.connect(lp).connect(lg).connect(env); const lev = c.createGain(); lev.gain.value = 0.62 * (W.gain || 1); shim.connect(lev.gain); env.connect(lev).connect(dest); // ngang độ to với kiểu Việt
      const pitch = (i) => top * (i === 0 && n > 2 ? 0.88 : i < drop ? 1.1 - 0.02 * i : 0.94 - 0.03 * (i - drop));
      o.frequency.setValueAtTime(pitch(0), t);
      ph.forEach((m, i) => {
        const near = (k) => { const w = m.long ? 0 : 0.14, z = ph[i + 1] ? JV[ph[i + 1].v] : JV[m.v]; return (JV[m.v][k] * (1 - w) + z[k] * w) * 0.96; };
        const dur = beat * (m.long || 1) * (m.weak ? 0.76 : 1) * (0.9 + Math.random() * 0.2) * (i === n - 1 ? 1.12 : 1), v = JV[m.v], on = m.c, loud = (m.v === 'N' ? 0.55 : m.weak ? 0.62 : i < drop ? 1 : 0.84) * (0.92 + Math.random() * 0.14);
        let a = t; // lúc nguyên âm bắt đầu
        const dip = (lvl, d) => { env.gain.linearRampToValueAtTime(lvl, t + 0.008); env.gain.setValueAtTime(lvl, t + d); a = t + d; };
        if (/^(k|t|p|ch|s|h)$/.test(on)) {
          const d = { k: 0.03, t: 0.026, p: 0.026, ch: 0.045, s: 0.052, h: 0.036 }[on]; dip(on === 'h' ? 0.12 : 0, d);
          if (on === 's') hiss(t, d + 0.008, m.v === 'i' ? 4200 : 6200, 1.2, 0.1); else if (on === 'ch') hiss(t + 0.014, d - 0.008, 3900, 1.4, 0.13);
          else if (on === 'h') hiss(t, d + 0.01, v[1], 1.5, 0.09); else hiss(t + d - 0.012, 0.016, on === 'k' ? v[1] * 1.15 : on === 't' ? 4300 : 1300, 1.3, 0.16);
        } else if (on === 'j') { dip(0.12, 0.036); hiss(t + 0.008, 0.032, 3500, 1.4, 0.09); } else if (/^(b|d|g)$/.test(on)) dip(0.16, 0.024); else if (on === 'r') dip(0.38, 0.016);
        else if (/^(n|m)$/.test(on)) { dip(0.42, 0.034); F.forEach((f, k) => f.frequency.linearRampToValueAtTime([280, on === 'm' ? 1000 : 1550, 2600][k], t + 0.012)); F.forEach((f, k) => f.frequency.setValueAtTime([280, on === 'm' ? 1000 : 1550, 2600][k], t + 0.03)); }
        else if (/^(y|w)$/.test(on)) { const g = JV[on === 'y' ? 'i' : 'u']; dip(0.6, 0.018); F.forEach((f, k) => f.frequency.linearRampToValueAtTime(g[k], t + 0.016)); }
        F.forEach((f, k) => { f.frequency.linearRampToValueAtTime(near(k), a + 0.042); f.frequency.setValueAtTime(near(k), Math.max(a + 0.043, t + dur - 0.004)); });
        env.gain.linearRampToValueAtTime(loud, a + 0.024); env.gain.linearRampToValueAtTime(loud * 0.8, t + dur - 0.002);
        const p = pitch(i) * (0.975 + Math.random() * 0.05); // cao độ lượn dần tới đích, không nhảy bậc
        o.frequency.setTargetAtTime(p, t, 0.034);
        if (m.ask) o.frequency.setTargetAtTime(p * 1.32, t + dur * 0.35, 0.05); else if (i === n - 1) o.frequency.setTargetAtTime(p * 0.88, t + dur * 0.4, 0.06);
        marks.push({ a: a - t0, b: t + dur - t0, wi: m.wi }); t += dur;
      });
      env.gain.linearRampToValueAtTime(0, t + 0.06); for (const [n, len] of [[o, 0], [vib, 0], [air, 0.2], [wob, 1.8], [sh, 1.8]]) { if (len) n.start(start, Math.random() * len); else n.start(start); n.stop(t + 0.08); } nodes.push(o); t += 0.05 + (ph[n - 1].end || 0) / mr;
    });
    return { nodes, marks, end: t - t0 };
  }
  let room = null;
  function chain(c, vol) {
    if (!room || room.sampleRate !== c.sampleRate) { const n = Math.floor(c.sampleRate * 0.16); room = c.createBuffer(1, n, c.sampleRate); const d = room.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * 0.35; d[i] = i < c.sampleRate * 0.008 ? 0 : y * Math.pow(1 - i / n, 3); } }
    const g = c.createGain(), k = c.createDynamicsCompressor(); g.gain.value = 0.75 * vol; k.threshold.value = -14; k.ratio.value = 4; const cv = c.createConvolver(), wet = c.createGain(); cv.buffer = room; wet.gain.value = 0.16; g.connect(cv).connect(wet).connect(k);
    g.connect(k).connect(c.destination); return g;
  }
  function stop() { if (!live) return; const l = live; live = null; l.out.gain.setTargetAtTime(0, ctx.currentTime, 0.012); for (const n of l.nodes) { try { n.stop(ctx.currentTime + 0.05); } catch {} } }
  return {
    parse,
    speak(line, who, event, vol, style) {
      ctx = ctx || new AudioContext(); if (ctx.state === 'suspended') ctx.resume();
      stop(); const out = chain(ctx, vol), t0 = ctx.currentTime + 0.03, r = (style === 'viet' ? schedule : scheduleJa)(ctx, out, line, who, event, t0);
      if (!r.marks.length) return null;
      live = { ...r, out, t0, vol }; return live;
    },
    stop,
    volume(v) { if (live) live.out.gain.value = 0.75 * v; },
    // 0: im, 1: đang trong câu nhưng ngậm miệng, 2: đang phát âm (há miệng)
    state() { if (!live) return 0; const t = ctx.currentTime - live.t0; if (t > live.end) { live = null; return 0; } return live.marks.some((m) => t >= m.a && t < m.a + (m.b - m.a) * 0.72) ? 2 : 1; },
    word() { if (!live) return 1e9; const t = ctx.currentTime - live.t0; let w = -1; for (const m of live.marks) if (t >= m.a - 0.02) w = m.wi; return w; },
    morae,
    async render(line, who, event, style) { const c = new OfflineAudioContext(1, 44100 * 5, 44100), r = (style === 'viet' ? schedule : scheduleJa)(c, chain(c, 1), line, who, event, 0.02); const b = await c.startRendering(); return { pcm: Array.from(b.getChannelData(0).subarray(0, Math.ceil((r.end + 0.1) * 44100))), marks: r.marks }; }
  };
};
