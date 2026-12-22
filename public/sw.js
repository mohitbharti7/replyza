// Replyza Service Worker — Offline Shell Caching & Android Web Share Target
const CACHE_NAME = 'replyza-shell-v2';
const SHARE_CACHE_NAME = 'replyza-share-v1';
const SHARE_PAYLOAD_KEY = '/_shared-payload.json';
const SHARE_IMAGE_KEY = '/_shared-image';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== SHARE_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1. Intercept Android Web Share Target POST requests
  if (event.request.method === 'POST' && url.pathname === '/_share-target') {
    event.respondWith(
      (async () => {
        try {
          const formData = await event.request.formData();
          const title = (formData.get('title') || '').toString().trim();
          const text = (formData.get('text') || '').toString().trim();
          const sharedUrl = (formData.get('url') || '').toString().trim();
          const mediaFile = formData.get('media');

          const shareCache = await caches.open(SHARE_CACHE_NAME);

          let hasImage = false;
          let imageType = 'image/png';
          if (mediaFile && typeof mediaFile === 'object' && mediaFile.size > 0) {
            hasImage = true;
            imageType = mediaFile.type || 'image/png';
            await shareCache.put(
              SHARE_IMAGE_KEY,
              new Response(mediaFile, {
                headers: { 'Content-Type': imageType }
              })
            );
          } else {
            await shareCache.delete(SHARE_IMAGE_KEY);
          }

          const combinedText = [text, title !== text ? title : '', sharedUrl]
            .filter(Boolean)
            .join(' ')
            .trim();

          await shareCache.put(
            SHARE_PAYLOAD_KEY,
            new Response(
              JSON.stringify({
                text: combinedText,
                hasImage,
                imageType,
                timestamp: Date.now()
              }),
              { headers: { 'Content-Type': 'application/json' } }
            )
          );
        } catch (err) {
          console.error('[SW Share Target Error]', err);
        }

        return Response.redirect('/?shared=1', 303);
      })()
    );
    return;
  }

  // Only handle same-origin GET requests below
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  // Serve locally cached shared payload/image back to the app
  if (url.pathname === SHARE_PAYLOAD_KEY || url.pathname === SHARE_IMAGE_KEY) {
    event.respondWith(
      caches.open(SHARE_CACHE_NAME).then((cache) =>
        cache.match(url.pathname).then((res) => res || new Response('', { status: 404 }))
      )
    );
    return;
  }

  // 2. Never cache API requests
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // 3. Network-first for HTML navigation (keeps app fresh, falls back to cached shell offline)
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // 4. Stale-while-revalidate for static assets
  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.json')
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const fetchPromise = fetch(event.request)
          .then((networkRes) => {
            if (networkRes && networkRes.ok) {
              const copy = networkRes.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return networkRes;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })
    );
  }
});
