// Caches the app shell so the installed app opens instantly.
// The video streams from the network (browsers request it in ranges),
// and is kept in a separate cache after a full download for offline use.
const SHELL = 'neon-coast-shell-v2';
const MEDIA = 'neon-coast-media-v2';
const SHELL_FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)));
  self.skipWaiting();
});

// Other apps live on the same address, so only delete this app's own old copies.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('neon-coast-') && ![SHELL, MEDIA].includes(k)).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
  // fetch the whole video once in the background so it can play offline later
  e.waitUntil(
    caches.open(MEDIA).then(async (c) => {
      if (!(await c.match('flying-car.mp4'))) {
        try { await c.add(new Request('flying-car.mp4', { cache: 'reload' })); } catch (_) {}
      }
    })
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  if (url.pathname.endsWith('.mp4')) {
    e.respondWith(serveVideo(e.request));
    return;
  }
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request))
  );
});

async function serveVideo(request) {
  const cached = await caches.match('flying-car.mp4', { cacheName: MEDIA });
  if (!cached) return fetch(request);
  const range = request.headers.get('range');
  if (!range) return cached;
  // answer byte-range requests from the cached copy (needed by Safari)
  const buf = await cached.arrayBuffer();
  const m = /bytes=(\d+)-(\d*)/.exec(range);
  const start = Number(m[1]);
  const end = m[2] ? Number(m[2]) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}
