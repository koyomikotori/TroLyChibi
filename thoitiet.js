// Hỏi thời tiết thật từ Open-Meteo (CC BY 4.0). Đây là chỗ DUY NHẤT của ứng dụng gọi ra mạng, và chỉ chạy khi người dùng đã tự chọn thành phố trong Cài đặt.
const https = require('https'), http = require('http');
const GIA = process.env.CHIBI_METEO || ''; // máy chủ giả, chỉ để kiểm tra
const TIM = (GIA || 'https://geocoding-api.open-meteo.com') + '/v1/search', XEM = (GIA || 'https://api.open-meteo.com') + '/v1/forecast';
const TAT = { 'sai gon': 'Ho Chi Minh City', saigon: 'Ho Chi Minh City', sg: 'Ho Chi Minh City', hcm: 'Ho Chi Minh City', tphcm: 'Ho Chi Minh City', 'tp hcm': 'Ho Chi Minh City', 'ho chi minh': 'Ho Chi Minh City', 'tp ho chi minh': 'Ho Chi Minh City', 'thanh pho ho chi minh': 'Ho Chi Minh City', hn: 'Hanoi', 'ha noi': 'Hanoi' };
const khongDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
function lay(url) {
  return new Promise((ok, loi) => {
    const r = (url.startsWith('http:') ? http : https).get(url, { headers: { 'User-Agent': 'TroLyChibi' }, timeout: 8000 }, (s) => {
      if (s.statusCode !== 200) { s.resume(); loi(new Error('HTTP ' + s.statusCode)); return; }
      let b = ''; s.setEncoding('utf8'); s.on('data', (c) => { b += c; if (b.length > 3e5) r.destroy(new Error('qua dai')); }); s.on('end', () => { try { ok(JSON.parse(b)); } catch (e) { loi(e); } }); s.on('error', loi);
    }); r.on('timeout', () => r.destroy(new Error('qua lau'))); r.on('error', loi); setTimeout(() => r.destroy(new Error('qua lau')), 12000).unref();
  });
}
const so = (v) => typeof v === 'number' && Number.isFinite(v);
async function tim(ten) { // tên thành phố -> tối đa 5 nơi, nơi ở Việt Nam và nơi đông dân lên trước
  let q = khongDau(String(ten || '')).trim().replace(/\s+/g, ' ').slice(0, 60); if (q.length < 2) return []; q = TAT[q.toLowerCase().replace(/\./g, '').trim()] || q;
  const d = await lay(`${TIM}?name=${encodeURIComponent(q)}&count=20&language=vi&format=json`), l = (Array.isArray(d.results) ? d.results : []).filter((k) => k && so(k.latitude) && so(k.longitude) && typeof k.name === 'string'), out = [];
  l.sort((a, b) => (b.country_code === 'VN') - (a.country_code === 'VN') || (b.population || 0) - (a.population || 0));
  for (const k of l) { // chỉ giữ tới 0,1 độ (khoảng 11 km): đủ cho thời tiết mà không lộ chỗ ở chính xác
    const o = { ten: k.name.slice(0, 60), phu: [...new Set([k.admin1, k.country])].filter((s) => typeof s === 'string' && s !== k.name).join(', ').slice(0, 80), lat: Math.round(k.latitude * 10) / 10, lon: Math.round(k.longitude * 10) / 10 }; if (!out.some((x) => x.lat === o.lat && x.lon === o.lon)) out.push(o); if (out.length > 4) break;
  }
  return out;
}
const MUA = (m) => (m >= 51 && m <= 67) || (m >= 80 && m <= 82) || m >= 95, TUYET = (m) => (m >= 71 && m <= 77) || m === 85 || m === 86;
// '' nghĩa là không có gì đặc biệt (trời nóng mà nhiều mây): để ứng dụng chọn ngẫu nhiên
const doan = (do_, ma) => (TUYET(ma) ? 'tuyet' : MUA(ma) ? 'mua' : do_ < 15 ? 'tuyet' : do_ <= 24 ? 'la' : ma <= 2 ? 'hoa' : '');
const TEN = (m) => (TUYET(m) ? 'có tuyết' : m >= 95 ? 'có giông' : MUA(m) ? 'đang mưa' : m >= 45 ? 'sương mù' : m === 3 ? 'nhiều mây' : 'trời quang');
async function xem(o) {
  const d = await lay(`${XEM}?latitude=${o.lat}&longitude=${o.lon}&current=temperature_2m,weather_code`), c = d.current || {}; if (!so(c.temperature_2m) || !so(c.weather_code)) throw new Error('thieu du lieu');
  return { kieu: doan(c.temperature_2m, c.weather_code), do: Math.round(c.temperature_2m), ta: TEN(c.weather_code), luc: Date.now() };
}
const hop = (v) => v === null || (!!v && typeof v === 'object' && typeof v.ten === 'string' && v.ten.length <= 60 && so(v.lat) && so(v.lon) && Math.abs(v.lat) <= 90 && Math.abs(v.lon) <= 180);
module.exports = { tim, xem, hop, doan };
