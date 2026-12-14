const CACHE_NAME = 'ibadet-takip-v2.9.5';
const ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/utils.js',
  './js/firebase-config.js',
  './js/auth.js',
  './js/prayerTimes.js',
  './js/prayerGuide.js',
  './js/reminders.js',
  './js/teheccut.js',
  './js/kusluk.js',
  './js/widgetStudio.js',
  './js/islamic.js',
  './js/huzur.js',
  './js/ilahi.js',
  './js/store.js',
  './js/ui.js',
  './js/app.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/icon-512-circle.png',
  './icons/badge-96.png',
  './icons/apple-touch-icon.png',
  './images/postures/tekbir.png',
  './images/postures/kiyam.png',
  './images/postures/ruku.png',
  './images/postures/secde.png',
  './images/postures/kade.png',
  './images/postures/selam.png',
  './images/postures/kadin/tekbir.png',
  './images/postures/kadin/kiyam.png',
  './images/postures/kadin/ruku.png',
  './images/postures/kadin/secde.png',
  './images/postures/kadin/kade.png',
  './images/postures/kadin/selam.png',
  './audio/tekbir.mp3',
  './audio/subhaneke.mp3',
  './audio/ruku.mp3',
  './audio/semiallahu.mp3',
  './audio/rabbena_hamd.mp3',
  './audio/secde.mp3',
  './audio/celse.mp3',
  './audio/tahiyyat.mp3',
  './audio/sallibarik.mp3',
  './audio/kunut.mp3'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Kod dosyaları (HTML/JS/CSS) için önce ağ, çevrimdışıysa önbellek
  const isCode = /\.(html|js|css|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (isCode) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  // Medya (PNG/MP3) için önce önbellek
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./');
      return undefined;
    })
  );
});
