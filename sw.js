/* ============================================================
   KartTrack - Service Worker
   Version: 1.0.0
   
   HOW TO UPDATE CACHE:
   - Increment CACHE_VERSION below (e.g., 'v1' -> 'v2')
   - This will automatically delete old cache and install new one
   ============================================================ */

const CACHE_VERSION = 'v1';
const CACHE_NAME = `karttrack-${CACHE_VERSION}`;

// Files to cache for offline use
const CACHE_FILES = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

// ===== INSTALL =====
self.addEventListener('install', (event) => {
  console.log(`[SW] Installing cache: ${CACHE_NAME}`);
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CACHE_FILES).catch(err => {
        console.warn('[SW] Some files failed to cache:', err);
      });
    }).then(() => {
      // Force activate immediately without waiting
      return self.skipWaiting();
    })
  );
});

// ===== ACTIVATE - Delete old caches =====
self.addEventListener('activate', (event) => {
  console.log(`[SW] Activating new cache: ${CACHE_NAME}`);
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith('karttrack-') && name !== CACHE_NAME)
          .map((oldCache) => {
            console.log(`[SW] Deleting old cache: ${oldCache}`);
            return caches.delete(oldCache);
          })
      );
    }).then(() => {
      // Take control of all open pages immediately
      return self.clients.claim();
    })
  );
});

// ===== FETCH - Cache First, then Network =====
self.addEventListener('fetch', (event) => {
  // Only handle same-origin requests and the splash image
  const url = new URL(event.request.url);
  
  // For external resources (CDN, images), try network first, then cache
  if (url.origin !== self.location.origin) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response && response.status === 200) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          return caches.match(event.request);
        })
    );
    return;
  }

  // For same-origin: Cache first, then network
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached version and update cache in background
        const fetchPromise = fetch(event.request).then(networkResponse => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, networkResponse.clone());
            });
          }
          return networkResponse;
        }).catch(() => {});
        
        return cachedResponse;
      }

      // Not in cache, fetch from network
      return fetch(event.request).then(response => {
        if (!response || response.status !== 200) return response;
        
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseClone);
        });
        
        return response;
      }).catch(() => {
        // Return offline fallback for HTML pages
        if (event.request.headers.get('accept')?.includes('text/html')) {
          return caches.match('./index.html');
        }
      });
    })
  );
});
