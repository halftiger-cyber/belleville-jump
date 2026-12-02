// Offline cache. Bump CACHE when you want phones to drop old files.
const CACHE = 'belleville-v5';
const PHASER = 'https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'portraits/amelie.png',
  'portraits/florence.png',
  'src/main.js',
  'src/shared.js',
  'src/sfx.js',
  'src/scenes/Boot.js',
  'src/scenes/Select.js',
  'src/characters.js',
  'src/background.js',
  'src/pixelate.js',
  'src/art/draw.js',
  'src/art/kids.js',
  'src/art/belleville.js',
  'src/scenes/Title.js',
  'src/scenes/Game.js',
  'src/scenes/UI.js',
  'src/objects/Player.js',
  'src/objects/Enemy.js',
  'src/levels/level1.js',
  PHASER,
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  // The pinned Phaser build never changes, so serve it from the cache first.
  if (url.origin !== location.origin) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
    return;
  }

  // Own files: try the network first so edits show up, fall back to the cache when offline.
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache' })
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request)),
  );
});
