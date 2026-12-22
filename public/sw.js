// Ne garde que les fichiers statiques versionnés et la page hors connexion.
// Les pages, les comptes et les données passent toujours par le réseau.
const CACHE = "xewle-static-v4";
const ICON = "/icons/icon-192.png";
const OFFLINE = "/offline.html";

// L'hébergeur redirige parfois les .html ; une navigation refuse une réponse redirigée, on en garde donc une copie nette.
async function storeCore() {
  const cache = await caches.open(CACHE);
  const page = await fetch(OFFLINE);
  if (!page.ok) throw new Error("Page hors connexion introuvable");
  await cache.put(OFFLINE, new Response(await page.blob(), { headers: { "content-type": "text/html; charset=utf-8" } }));
  await cache.add(ICON);
}

self.addEventListener("install", (event) => {
  event.waitUntil(storeCore().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE)));
    return;
  }

  if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
  }
});
