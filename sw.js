// Service Worker for Frostbite POS (Mobile Web App)
const CACHE_NAME = 'frostbite-pos-v1';
const urlsToCache = [
  './mobile_app.html',
  './style.css',
  './app.js',
  './seed.js',
  './manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) return response;
        return fetch(event.request);
      })
  );
});
