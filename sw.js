'use strict';
const PREFIX = 'itsumo-price:' + self.registration.scope + ':';
const CACHE = PREFIX + 'v2';
const ASSETS = ['index.html','style.css','core.js','app.js','pwa.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png'];
const urls = ASSETS.map(path => new URL(path, self.registration.scope).href);
const shell = urls[0];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(urls.map(url => new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  const clean = new URL(url); clean.search = ''; clean.hash = '';
  const isHome = request.mode === 'navigate' && (clean.href === self.registration.scope || clean.href === shell);
  const target = isHome ? shell : urls.includes(clean.href) ? clean.href : null;
  if (!target) return;
  event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(target)) || fetch(request)));
});
