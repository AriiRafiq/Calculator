'use strict';

// Bump CACHE when any cached file changes so users get the update.
const CACHE = 'calculator-v1';
const FILES = [
    './',
    'index.html',
    'styles.css',
    'script.js',
    'manifest.json',
    'icons/icon.png',
    'icons/apple-touch-icon-180x180.png'
];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// Network first (so updates show up), fall back to cache when offline.
self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    event.respondWith(
        fetch(event.request)
            .then(response => {
                const copy = response.clone();
                caches.open(CACHE).then(cache => cache.put(event.request, copy));
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});
