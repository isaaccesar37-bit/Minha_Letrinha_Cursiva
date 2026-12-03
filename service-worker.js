const CACHE_NAME = 'letrinha-cursiva-v34';
const APP_URL = new URL('./index.html', self.location).href;
const SHELL_URLS = [
  APP_URL,
  new URL('./manifest.webmanifest', self.location).href,
  new URL('./fundo-caderno.png', self.location).href,
  new URL('./Estrela%20Parabens.png', self.location).href,
  new URL('./icons/app-mark-192.png', self.location).href,
  new URL('./icons/app-mark-512.png', self.location).href,
  new URL('./icons/app-mark-maskable-512.png', self.location).href
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_URLS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)); }
    return response;
  }).catch(() => caches.match(event.request).then(cached => cached || (event.request.mode === 'navigate' ? caches.match(APP_URL) : undefined))));
});