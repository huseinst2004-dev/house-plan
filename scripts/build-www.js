// ينسخ ملفات التطبيق إلى مجلد www ليستخدمه Capacitor عند بناء تطبيق الأندرويد
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, '..', 'www'), root = path.join(__dirname, '..');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'icons'])
  fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true });
console.log('تم النسخ إلى www');
