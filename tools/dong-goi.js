// Đóng gói bản Windows vào ban-phat-hanh/TroLyChibi. Chạy: npm run dong-goi (chạy được trên Windows, macOS, Linux)
const fs = require('fs'), path = require('path');
(async () => {
  const { downloadArtifact } = await import('@electron/get'), asar = await import('@electron/asar'), unzip = require('extract-zip');
  const root = path.join(__dirname, '..'), out = path.join(root, 'ban-phat-hanh', 'TroLyChibi'), tmp = path.join(root, 'ban-phat-hanh', 'tam'), pkg = require('../package.json');
  if (fs.existsSync(out)) { console.error('Đã có thư mục ' + out + '. Xoá hoặc đổi tên nó rồi chạy lại.'); process.exit(1); }
  const zip = await downloadArtifact({ version: pkg.devDependencies.electron, artifactName: 'electron', platform: 'win32', arch: 'x64' });
  await unzip(zip, { dir: out }); fs.renameSync(path.join(out, 'electron.exe'), path.join(out, 'TroLyChibi.exe')); fs.rmSync(path.join(out, 'resources', 'default_app.asar'), { force: true });
  fs.mkdirSync(tmp, { recursive: true }); for (const n of fs.readdirSync(root)) if (/\.(js|html)$/.test(n) || ['loi-thoai.json', 'icon.png'].includes(n)) fs.copyFileSync(path.join(root, n), path.join(tmp, n));
  const { name, productName, version, description, main } = pkg; fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ name, productName, version, description, main }));
  for (const m of ['koffi', '@koromix/koffi-win32-x64']) { const s = path.join(root, 'node_modules', m); if (!fs.existsSync(s)) { console.error(`Thiếu ${m}. Chạy: npm install --force --no-save @koromix/koffi-win32-x64@${pkg.dependencies.koffi}`); process.exit(1); } fs.cpSync(s, path.join(tmp, 'node_modules', m), { recursive: true }); }
  await asar.createPackageWithOptions(tmp, path.join(out, 'resources', 'app.asar'), { unpack: '*.node' }); fs.rmSync(tmp, { recursive: true, force: true });
  for (const n of ['HUONG-DAN.txt', 'TU-LAM-NHAN-VAT.md']) fs.writeFileSync(path.join(out, n), fs.readFileSync(path.join(root, n), 'utf8').replace(/\r?\n/g, '\r\n')); for (const n of ['vi-du', 'docs']) fs.cpSync(path.join(root, n), path.join(out, n), { recursive: true });
  for (const n of ['nhan-vat', 'giong-noi', 'nhac', 'trang-phuc/dau', 'trang-phuc/mat', 'trang-phuc/co', 'trang-phuc/tay', 'trang-phuc/chan', 'trang-phuc/ao', 'trang-phuc/lung']) fs.mkdirSync(path.join(out, n), { recursive: true });
  console.log('Xong: ' + out);
})().catch((e) => { console.error(e); process.exit(1); });
