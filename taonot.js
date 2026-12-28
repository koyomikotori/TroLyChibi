// Máy tạo nốt: nghe cả bài nhạc rồi xếp nốt cho game nhịp. Chỉ là phép tính, chạy được trong Worker lẫn Node.
(function (root) {
  const SR = 22050, N = 1024, HOP = 220, FPS = SR / HOP; // khoảng 10 ms một khung
  function fftPlan(n) { const c = new Float32Array(n / 2), s = new Float32Array(n / 2), r = new Uint16Array(n), b = Math.log2(n); for (let i = 0; i < n / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / n); s[i] = -Math.sin(2 * Math.PI * i / n); } for (let i = 0; i < n; i++) { let q = 0; for (let k = 0; k < b; k++) if (i >> k & 1) q |= 1 << (b - 1 - k); r[i] = q; }
    return (re, im) => { for (let i = 0; i < n; i++) { const j = r[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let z = 2; z <= n; z <<= 1) { const h = z >> 1, st = n / z; for (let i = 0; i < n; i += z) for (let k = 0; k < h; k++) { const a = i + k, d = a + h, w = k * st, x = re[d] * c[w] - im[d] * s[w], y = re[d] * s[w] + im[d] * c[w]; re[d] = re[a] - x; im[d] = im[a] - y; re[a] += x; im[a] += y; } } }; }
  const med = (l) => { const a = [...l].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };

  /* ---- 1. Phổ: độ bật (onset) theo dải tần, độ lớn, cao độ gần đúng ---- */
  function spectrum(x) {
    const fft = fftPlan(N), win = new Float32Array(N), F = Math.max(1, Math.floor(x.length / HOP)), re = new Float32Array(N), im = new Float32Array(N), B = 60, edge = []; for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
    for (let i = 0; i <= B; i++) edge.push(Math.max(i + 1, Math.round(40 * Math.pow(9500 / 40, i / B) / (SR / N))));
    const env = new Float32Array(F), low = new Float32Array(F), mid = new Float32Array(F), high = new Float32Array(F), loud = new Float32Array(F), tone = new Float32Array(F), pitch = new Float32Array(F), chroma = Array.from({ length: 12 }, () => new Float32Array(F)), H = [new Float32Array(B), new Float32Array(B), new Float32Array(B)], mag = new Float32Array(N / 2);
    for (let f = 0; f < F; f++) {
      const o = f * HOP - N / 2; for (let i = 0; i < N; i++) { const j = o + i; re[i] = j >= 0 && j < x.length ? x[j] * win[i] : 0; im[i] = 0; } fft(re, im); let e = 0; for (let i = 1; i < N / 2; i++) { mag[i] = Math.hypot(re[i], im[i]); e += mag[i] * mag[i]; }
      const cur = H[f % 3], old = H[(f + 1) % 3]; for (let b = 0; b < B; b++) { let s = 0; const z = Math.max(edge[b] + 1, edge[b + 1]); for (let i = edge[b]; i < z && i < N / 2; i++) s += mag[i]; const v = Math.log(1 + 3 * s / (z - edge[b])), d = Math.max(0, v - Math.max(old[b], b ? old[b - 1] : 0, b < B - 1 ? old[b + 1] : 0)); cur[b] = v; env[f] += d; if (b < 13) low[f] += d; else if (b < 44) mid[f] += d; else high[f] += d; }
      loud[f] = Math.sqrt(e) / N; let best = 0, bi = 0, sum = 0; for (let i = 9; i < 90; i++) { sum += mag[i]; const c = mag[i] * (mag[i * 2] || 0) ** 0.5; if (c > best) { best = c; bi = i; } const p = ((Math.round(12 * Math.log2(i * SR / N / 440)) % 12) + 12) % 12; if (i > 12) chroma[p][f] += mag[i]; } pitch[f] = bi; tone[f] = sum / N;
    }
    for (let f = 0; f < 3 && f < F; f++) env[f] = low[f] = mid[f] = high[f] = 0;
    const flat = (a) => { const o = new Float32Array(F), R = 40; let s = 0; for (let i = 0; i < Math.min(R, F); i++) s += a[i]; for (let i = 0; i < F; i++) { if (i + R < F) s += a[i + R]; if (i - R - 1 >= 0) s -= a[i - R - 1]; o[i] = Math.max(0, a[i] - 1.05 * s / (Math.min(F - 1, i + R) - Math.max(0, i - R) + 1)); } let m = 0; for (const v of o) m += v * v; m = Math.sqrt(m / F) || 1; for (let i = 0; i < F; i++) o[i] = Math.min(6, o[i] / m); return o; };
    return { F, env: flat(env), low: flat(low), mid: flat(mid), high: flat(high), loud, tone, pitch, chroma };
  }

  // Tiếng bật đo mịn (3 ms một bước) bằng ba dải lọc đơn giản: dùng để đặt nốt đúng lúc tiếng vang lên
  const FH = 64, FF = SR / FH;
  function fine(x) {
    const n = Math.floor(x.length / FH), out = new Float32Array(n), a1 = 1 - Math.exp(-2 * Math.PI * 180 / SR), a2 = 1 - Math.exp(-2 * Math.PI * 1800 / SR); let l1 = 0, l2 = 0; const E = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
    for (let f = 0; f < n; f++) { let e0 = 0, e1 = 0, e2 = 0; for (let i = f * FH; i < (f + 1) * FH; i++) { l1 += (x[i] - l1) * a1; l2 += (x[i] - l2) * a2; const m = l2 - l1, h = x[i] - l2; e0 += l1 * l1; e1 += m * m; e2 += h * h; } E[0][f] = Math.log(1e-5 + e0 / FH); E[1][f] = Math.log(1e-5 + e1 / FH); E[2][f] = Math.log(1e-5 + e2 / FH); }
    for (let f = 10; f < n - 3; f++) { let s = 0; for (const e of E) { const now = (e[f] + e[f + 1] + e[f + 2]) / 3, old = (e[f - 1] + e[f - 2] + e[f - 3] + e[f - 4] + e[f - 5] + e[f - 6]) / 6; s += Math.max(0, now - old - 0.25); } out[f] = s; } return out;
  }
  const bat = (P, t, w) => { let m = 0, k = -1; for (let i = Math.max(1, Math.round((t - w) * FF)); i <= Math.min(P.length - 2, Math.round((t + w) * FF)); i++) if (P[i] > m) { m = P[i]; k = i; } return [m, k < 0 ? t : (k + 0.5) / FF]; };

  /* ---- 2. Tốc độ và phách ---- */
  function tempo(S) {
    const { F } = S, e = new Float32Array(F); for (let i = 0; i < F; i++) e[i] = S.env[i] + 0.8 * S.low[i]; const L = Math.min(F - 1, Math.round(FPS * 4.2)), ac = new Float32Array(L + 1); for (let k = 10; k <= L; k++) { let s = 0; for (let i = k; i < F; i++) s += e[i] * e[i - k]; ac[k] = s / (F - k); }
    const at = (k) => { const i = Math.floor(k), f = k - i; return i + 1 <= L ? ac[i] * (1 - f) + ac[i + 1] * f : 0; }; const cand = [];
    for (let bpm = 62; bpm <= 200; bpm += 0.25) { const p = 60 * FPS / bpm, pre = Math.exp(-0.5 * (Math.log2(bpm / 128) / 0.62) ** 2); let s = at(p) + 0.6 * at(p * 2) + 0.5 * at(p * 4) + 0.35 * at(p / 2) + 0.2 * at(p * 3); cand.push([s * pre, bpm]); }
    cand.sort((a, b) => b[0] - a[0]); const top = []; for (const c of cand) { if (!top.some((t) => Math.abs(t[1] / c[1] - 1) < 0.03)) top.push(c); if (top.length > 4) break; }
    // chỉnh mịn: tìm tốc độ và pha làm các vạch phách trùng tiếng bật nhất trên cả bài
    const comb = (bpm, a, z) => { const w = 2 * Math.PI * bpm / 60 / FPS; let r = 0, i = 0, r2 = 0, i2 = 0; for (let f = a; f < z; f++) { const v = e[f]; if (!v) continue; r += v * Math.cos(w * f); i += v * Math.sin(w * f); r2 += v * Math.cos(2 * w * f); i2 += v * Math.sin(2 * w * f); } return [Math.hypot(r, i) + 0.5 * Math.hypot(r2, i2), Math.atan2(i, r)]; };
    let bpm = top[0][1], span = 1.6; for (let st = 0.2; st > 0.0008; st /= 4, span /= 4) { let bs = -1, bb = bpm; for (let b = bpm - span; b <= bpm + span + 1e-9; b += st) { const s = comb(b, 0, F)[0]; if (s > bs) { bs = s; bb = b; } } bpm = bb; }
    // sửa trôi: mọi tiếng bật đều rơi vào lưới móc kép, nên dò lại theo lưới đó (mịn gấp bốn); gần số nguyên thì lấy số nguyên vì nhạc máy tính hay đặt vậy
    const g4 = (b) => { const w = 2 * Math.PI * b / 15 / FPS; let r = 0, i = 0; for (let f = 0; f < F; f++) { const v = Math.min(3, e[f]); if (v < 0.6) continue; r += v * Math.cos(w * f); i += v * Math.sin(w * f); } return Math.hypot(r, i); };
    { let bs = 0, bb = bpm; for (let b = bpm - 0.16; b <= bpm + 0.16; b += 0.004) { const v = g4(b); if (v > bs) { bs = v; bb = b; } } const tron = Math.round(bpm); if (Math.abs(bpm - tron) < 0.16 && g4(tron) > bs * 0.9) bb = tron; bpm = bb; }
    return { bpm, e, comb, top };
  }
  function beats(S) {
    const q = tempo(S), { F } = S, e = q.e, dur = F / FPS; let bpm = q.bpm; const P = 60 * FPS / bpm;
    // Đi theo phách bằng quy hoạch động: chịu được bài đổi nhịp nhẹ
    const sm = new Float32Array(F); for (let i = 1; i < F - 1; i++) sm[i] = 0.25 * e[i - 1] + 0.5 * e[i] + 0.25 * e[i + 1]; const C = new Float32Array(F), back = new Int32Array(F).fill(-1), lo = Math.round(P * 0.6), hi = Math.round(P * 1.6), pen = new Float32Array(hi + 1); for (let k = lo; k <= hi; k++) pen[k] = -9 * Math.log(k / P) ** 2 * 8;
    for (let i = 0; i < F; i++) { let b = 0, bi = -1; for (let k = lo; k <= hi && k <= i; k++) { const v = C[i - k] + pen[k]; if (v > b) { b = v; bi = i - k; } } C[i] = sm[i] + b; back[i] = bi; }
    let i = F - 1; for (let k = Math.max(0, F - Math.ceil(P * 1.2)); k < F; k++) if (C[k] > C[i]) i = k; const dp = []; while (i >= 0) { dp.push(i); i = back[i]; } dp.reverse();
    // Lưới đều cả bài: phần lớn nhạc làm bằng máy tính có tốc độ không đổi
    const fit = (b) => { const p = 60 * FPS / b; let bs = -1, bo = 0; for (let o = 0; o < p; o += 0.5) { let s = 0; for (let t = o; t < F - 1; t += p) { const k = Math.floor(t), f = t - k; s += sm[k] * (1 - f) + sm[k + 1] * f; } if (s > bs) { bs = s; bo = o; } } return [bs / (F / p), bo, p]; };
    let [gs, go, gp] = fit(bpm); let ds = 0; for (const k of dp) ds += sm[k]; ds /= Math.max(1, dp.length); const err = []; for (const k of dp) { const n = Math.round((k - go) / gp); err.push(Math.abs(k - go - n * gp) / FPS); } const off = err.filter((v) => v < 0.045).length / Math.max(1, err.length), steady = off > 0.6 || gs > ds * 0.86;
    let t; if (steady) { t = []; for (let k = go; k < F; k += gp) t.push(k / FPS); }
    else { t = dp.map((k) => k / FPS); const o = [...t]; for (let k = 0; k < t.length; k++) { let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; for (let j = Math.max(0, k - 4); j <= Math.min(o.length - 1, k + 4); j++) { const x = j - k; n++; sx += x; sy += o[j]; sxx += x * x; sxy += x * o[j]; } t[k] = n > 3 ? (sy * sxx - sx * sxy) / (n * sxx - sx * sx) : o[k]; } while (t[0] > P / FPS) t.unshift(t[0] - P / FPS); }
    return { t, bpm, steady, tin: Math.min(1, gs / 3), dur, top: q.top, off };
  }

  /* ---- 3. Xếp nốt ---- */
  const peak = (a, f, r) => { let m = 0; for (let i = Math.max(0, Math.round(f) - r); i <= Math.min(a.length - 1, Math.round(f) + r); i++) if (a[i] > m) m = a[i]; return m; };
  const mean = (a, f, z) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(f)); i < Math.min(a.length, Math.round(z)); i++) { s += a[i]; n++; } return n ? s / n : 0; };
  const LV = { de: { sub: 2, per: 5, add: 3.5, w: [1.5, 0, 0.55, 0], gap: 0.3, doi: 0 }, tb: { sub: 4, per: 6.5, add: 4.6, w: [1.35, 0.3, 1, 0.3], gap: 0.2, doi: 0.02 }, kho: { sub: 4, per: 12, add: 10, w: [1.2, 0.8, 1.05, 0.8], gap: 0.105, doi: 0.09 } };
  function analyse(x) {
    const S = spectrum(x), B = beats(S), P = S.P = fine(x), t = B.t; if (B.steady) { let bs = -1, bo = 0; for (let o = -0.03; o <= 0.03; o += 0.0015) { let s = 0; for (let k = 0; k < t.length - 1; k++) for (let j = 0; j < 4; j++) { const f = Math.round((t[k] + o + (t[k + 1] - t[k]) * j / 4) * FF - 0.5); if (f > 0 && f < P.length - 1) s += Math.min(2.5, P[f]) + 0.6 * (Math.min(2.5, P[f - 1]) + Math.min(2.5, P[f + 1])); } s *= 1 - Math.abs(o) * 2; if (s > bs) { bs = s; bo = o; } } for (let k = 0; k < t.length; k++) t[k] += bo; } const nb = t.length - 1; if (nb < 8) return { S, B, bar0: 0, seg: [], loi: 'ngan' };
    let bs = -1, bar0 = 0; const chr = (k) => S.chroma.map((c) => mean(c, t[k] * FPS, t[k + 1] * FPS)), cs = []; for (let k = 0; k < nb; k++) { const c = chr(k), m = Math.hypot(...c) || 1; cs.push(c.map((v) => v / m)); }
    for (let o = 0; o < 4; o++) { let s = 0, n = 0; for (let k = o; k < nb; k += 4) { s += peak(S.low, t[k] * FPS, 3) * 0.5 + (k ? (1 - cs[k].reduce((a, v, i) => a + v * cs[k - 1][i], 0)) * 5 : 0); n++; } if (s / n > bs) { bs = s / n; bar0 = o; } }
    const L = []; for (let k = 0; k < nb; k++) L.push(mean(S.loud, t[k] * FPS, t[k + 1] * FPS)); const top = [...L].sort((a, b) => b - a)[Math.floor(nb * 0.1)] || 1; // độ sôi của từng phách, 0 tới 1
    const act = []; for (let k = 0; k < nb; k++) { let s = 0; for (let j = 0; j < 4; j++) s += peak(S.env, (t[k] + (t[k + 1] - t[k]) * j / 4) * FPS, 2); act.push(s / 4); } const at = [...act].sort((a, b) => b - a)[Math.floor(nb * 0.1)] || 1; const en = L.map((v, k) => Math.min(1.15, 0.6 * v / top + 0.4 * act[k] / at));
    let s3 = 0, s4 = 0; for (let k = 0; k < nb; k++) { const d = t[k + 1] - t[k]; s3 += peak(S.env, (t[k] + d / 3) * FPS, 1) + peak(S.env, (t[k] + d * 2 / 3) * FPS, 1); s4 += peak(S.env, (t[k] + d / 4) * FPS, 1) + peak(S.env, (t[k] + d * 3 / 4) * FPS, 1) + 0.6 * peak(S.env, (t[k] + d / 2) * FPS, 1); } const ba = s3 / 2 > s4 / 2.6 * 1.45; // nhịp chùm ba
    // chia đoạn: mỗi lượt bốn ô nhịp; đoạn sôi nhất thì hát chung
    const step = 60 / B.bpm * 16 > 9.5 ? 8 : 16, first = (() => { for (let k = 0; k < nb; k++) if (en[k] > 0.18) return k; return 0; })(), seg = []; let k0 = bar0; while (k0 + 4 <= first) k0 += 4; for (let k = k0; k < nb; k += step) { const z = Math.min(nb, k + step); seg.push({ a: k, z, en: en.slice(k, z).reduce((a, v) => a + v, 0) / (z - k) }); } if (seg.length > 1 && seg[seg.length - 1].z - seg[seg.length - 1].a < step / 2) { const q = seg.pop(); seg[seg.length - 1].z = q.z; }
    const rank = seg.map((s, i) => [s.en, i]).slice(3).sort((a, b) => b[0] - a[0]).slice(0, Math.round(seg.length * 0.26)).map((r) => r[1]), live = seg.map((s) => s.en).reduce((a, v) => a + v, 0) / seg.length; let turn = 0; seg.forEach((s, i) => { if (rank.includes(i) && s.en > live * 1.04) { s.ai = 'chung'; turn = 0; } else { s.ai = turn ? 'ban' : 'npc'; turn ^= 1; } }); if (seg.length) { const l = seg[seg.length - 1]; if (l.ai === 'npc') l.ai = 'chung'; }
    return { S, B, bar0, en, seg, ba, nb };
  }
  function chart(A, lv, seed = 7) {
    const { S, B, en, seg, ba, nb } = A, Q = LV[lv], t = B.t; if (!seg.length) return []; let r = seed >>> 0 || 1; const rnd = () => ((r = Math.imul(r ^ r >>> 15, 1 | r) + 0x6D2B79F5 | 0, (r ^ r >>> 14) >>> 0) / 4294967296), out = [], sub = ba ? 3 : Q.sub, W = ba ? [1.35, lv === 'de' ? 0.2 : 0.75, lv === 'de' ? 0.3 : 0.85] : Q.sub === 2 ? [Q.w[0], Q.w[2]] : Q.w;
    const memo = new Map();
    for (const s of seg) for (let bar = s.a; bar < s.z; bar += 4) { // mỗi ô nhịp chọn những tiếng bật mạnh nhất, số lượng tuỳ độ sôi
      const end = Math.min(s.z, bar + 4, nb), slot = []; let e = 0; const near = []; for (let k = bar; k < end; k++) { e += en[k] / (end - bar); const d = t[k + 1] - t[k]; for (let j = 0; j < sub; j++) { const tm = t[k] + d * j / sub, f = tm * FPS, w = W[j]; if (!w) continue; let p = peak(S.env, f, 2) + 0.45 * peak(S.mid, f, 2) + 0.3 * peak(S.low, f, 2); const [bm, bt] = bat(S.P, tm, 0.032); p += 0.9 * Math.min(3, bm); slot.push({ t: tm, bt, bm, k, j, p, v: p * w * ((k - bar) === 0 && j === 0 ? 1.2 : 1), mid: peak(S.mid, f, 2), low: peak(S.low, f, 2) }); } }
      if (e < 0.13) continue; for (const c of slot) near.push(c.p); near.sort((a, b) => b - a); const nguong = Math.max(1.1, (near[Math.floor(near.length * 0.12)] || 0) * (lv === 'kho' ? 0.3 : 0.42)); const beat = (t[end] - t[bar]) / (end - bar), rate = Math.max(0.55, Math.min(1.25, beat / 0.47)), want = Math.max(1, Math.round((Q.per * 0.45 + Q.add * Math.max(0, e - 0.25)) * rate * (end - bar) / 4)), pickd = [];
      for (const c of [...slot].sort((a, b) => b.v - a.v)) { if (pickd.length >= want) break; if (c.p < nguong) continue; if (pickd.some((o) => Math.abs(o.t - c.t) < Q.gap)) continue; pickd.push(c); } pickd.sort((a, b) => a.t - b.t); if (!pickd.length) continue;
      const key = pickd.map((c) => (c.k - bar) * sub + c.j).join(), had = memo.get(key); let lanes = had && had.n < 3 ? had.l : null; if (had) had.n++;
      if (!lanes) { lanes = []; let last = out.length ? out[out.length - 1].l : Math.floor(rnd() * 4), lt = out.length ? out[out.length - 1].t : -9, lp = 0, same = 0; for (const c of pickd) { const f = c.t * FPS, p = med(S.pitch.slice(Math.max(0, Math.round(f) + 1), Math.round(f) + 6)), up = lp ? Math.sign(p - lp) : rnd() < 0.5 ? -1 : 1, fast = c.t - lt < 0.24; let l; if (!up && !fast && same < 2) l = last; else if (up) l = last + up * (rnd() < 0.3 ? 2 : 1); else l = last + (rnd() < 0.5 ? -1 : 1); if (l < 0) l = rnd() < 0.55 ? 3 : 1; if (l > 3) l = rnd() < 0.45 ? 0 : 2; if (fast && l === last) l = (last + 2) % 4; same = l === last ? same + 1 : 0; lanes.push(l); last = l; lt = c.t; lp = p; } memo.set(key, { l: lanes, n: 1 }); }
      pickd.forEach((c, i) => { const n = { t: c.bm > 0.9 ? c.t + (c.bt - c.t) * (B.steady ? 0.6 : 0.9) : c.t, l: lanes[i], d: 0, ai: s.ai, m: c.p, q: c.j / sub }; out.push(n); if (Q.doi && s.ai !== 'npc' && c.j === 0 && c.low > 2.2 && c.p > 3.5 && rnd() < Q.doi * 5) out.push({ ...n, l: (n.l + 2) % 4 }); });
    }
    out.sort((a, b) => a.t - b.t || a.l - b.l); const beat = 60 / B.bpm; let lastHold = -9;
    for (let i = 0; i < out.length; i++) { const n = out[i], nx = out.slice(i + 1, i + 5).find((o) => o.t > n.t + 0.01), gap = (nx && nx.ai === n.ai ? nx.t : n.t + beat * 2) - n.t; if (gap < beat * 0.95 || n.t - lastHold < beat * (lv === 'de' ? 6 : 4)) continue; const a = mean(S.tone, (n.t + 0.03) * FPS, (n.t + 0.12) * FPS), z = mean(S.tone, (n.t + gap * 0.55) * FPS, (n.t + gap * 0.8) * FPS); if (a > 0 && z > a * 0.62) { n.d = Math.min(beat * 4, gap - beat * (gap > beat * 1.6 ? 0.5 : 0.3)); if (n.d < 0.22) n.d = 0; else { lastHold = n.t + n.d; const tw = out[i + 1]; if (tw && tw.t === n.t) tw.d = n.d; } } }
    return out.map((n) => ({ t: +n.t.toFixed(4), l: n.l, d: +n.d.toFixed(3), ai: n.ai, m: +n.m.toFixed(1) }));
  }
  function make(x, seed) { const A = analyse(x), o = { bpm: +A.B.bpm.toFixed(2), deu: A.B.steady, tin: +A.B.tin.toFixed(2), ba: !!A.ba, dai: +A.B.dur.toFixed(2), phach: A.B.t.map((v) => +v.toFixed(4)), o0: A.bar0, doan: A.seg.map((s) => ({ a: +A.B.t[s.a].toFixed(3), z: +A.B.t[s.z].toFixed(3), ai: s.ai, en: +s.en.toFixed(2) })), not: {} }; for (const k in LV) o.not[k] = chart(A, k, seed); return o; }
  const api = { SR, FPS, make, analyse, chart, spectrum, beats, LV }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TAONOT = api;
  if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) root.onmessage = (e) => { try { root.postMessage({ ok: make(e.data.x, e.data.seed) }); } catch (err) { root.postMessage({ loi: String(err && err.message) }); } };
})(typeof self !== 'undefined' ? self : globalThis);
