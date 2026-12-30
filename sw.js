/* App-Pakete tragen ihren Fingerabdruck im Namen und ändern sich nie: Speicher zuerst.
   Alles andere: Netz zuerst, ohne oder bei lahmem Netz nach 3 Sekunden die gespeicherte Fassung. */
const LAGER = 'spielregal', DATEIEN = ['./', 'liste.bin', 'manifest.webmanifest', 'symbol-192.png', 'symbol-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const holen = async () => { const a = await fetch(u.href, { cache: 'no-cache' }); if (a.ok) await (await caches.open(LAGER)).put(key, a.clone()); return a; };
  const alt = async () => (await caches.open(LAGER)).match(key);
  if (/\/p-[0-9a-f]+\.bin$/.test(u.pathname)) { e.respondWith(alt().then(a => a || holen())); return; }
  const netz = holen(); e.waitUntil(netz.catch(() => {}));
  e.respondWith(Promise.race([netz, new Promise((_, nein) => setTimeout(nein, 3000))]).catch(async () => (await alt()) || netz));
});
