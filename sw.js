'use strict';
// عامل خدمة بسيط: يخزّن ملفات التطبيق ليعمل 100% بدون إنترنت
const CACHE = 'houseplan-v2';
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/base.css",
  "css/topbar.css",
  "css/stage.css",
  "css/tools.css",
  "css/dialog.css",
  "css/palette.css",
    "css/floors.css",
  "js/state.js",
  "js/items.js",
  "js/history.js",
  "js/geometry.js",
  "js/openings.js",
  "js/edit.js",
  "js/dialog.js",
  "js/render.js",
  "js/input.js",
  "js/ui.js",
  "js/palette.js",
  "js/pwa.js",
    "js/floors.js",
  "js/main.js",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
