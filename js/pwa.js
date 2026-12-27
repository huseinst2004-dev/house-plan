'use strict';
// تسجيل عامل الخدمة (يعمل عند التشغيل من http/https فقط)
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
