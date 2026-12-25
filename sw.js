/* Obanimi Kitchen public beta PWA. Only cache this app's exact paths. */
'use strict';
const ROOT = new URL('./', self.location.href);
const PREFIX = 'obanimi-kitchen-pwa:' + ROOT.pathname + ':';
const CACHE = PREFIX + '2.1.1-pwa-beta1';
const INDEX = new URL('index.html', ROOT).href;
const ASSETS = ['index.html','manifest.webmanifest','icons/kitchen-192.png','icons/kitchen-512.png'].map(p => new URL(p, ROOT).href);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(url => new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== ROOT.origin) return;
  const isAppPage = e.request.mode === 'navigate' && (url.pathname === ROOT.pathname || url.pathname === new URL('index.html', ROOT).pathname);
  if (!isAppPage && !ASSETS.includes(url.href)) return;
  const key = isAppPage ? INDEX : url.href;
  e.respondWith(caches.open(CACHE).then(cache => cache.match(key)).then(saved => saved || fetch(e.request)));
});
