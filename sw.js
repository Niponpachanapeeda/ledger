// Service worker: ทำให้แอปเปิดได้แม้ออฟไลน์
// ถ้าแก้ไฟล์แอปแล้วอัปโหลดใหม่ ให้เปลี่ยนเลขเวอร์ชันด้านล่างด้วย
const VER = 'ledger-v1';
const SHELL = [
  './',
  'index.html',
  'config.js',
  'fonts.css',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'fonts/prompt-thai-400-normal.woff2',
  'fonts/prompt-thai-500-normal.woff2',
  'fonts/prompt-thai-600-normal.woff2',
  'fonts/prompt-latin-400-normal.woff2',
  'fonts/prompt-latin-500-normal.woff2',
  'fonts/prompt-latin-600-normal.woff2'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VER).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== VER; }).map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.clients.claim(); })
  );
});

// ไฟล์ของแอปเอง: ใช้ของในเครื่องก่อน แล้วอัปเดตเบื้องหลัง
// คำขอไป Google Apps Script (ข้ามโดเมน) ไม่แตะต้อง ปล่อยผ่านตามปกติ
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      const net = fetch(req).then(function (res) {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VER).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
