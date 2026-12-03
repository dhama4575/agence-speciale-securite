// Service worker minimal : met en cache le logo et affiche une page de secours hors ligne.
const CACHE = 'ass-v1';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/icons/icon-192.png', '/images/logo-agence.jpg'])));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || r.url.includes('/admin') || r.url.includes('supabase.co')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).catch(() => new Response('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:system-ui;text-align:center;padding:3rem"><h2>Hors connexion</h2><p>Reconnectez-vous pour consulter AGENCE SPÉCIALE SÉCURITÉ.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
    return;
  }
  e.respondWith(caches.match(r).then((m) => m || fetch(r)));
});
