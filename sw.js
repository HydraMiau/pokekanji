const CACHE_NAME = "pokekanji-offline-v3";
const SPRITE_CACHE = "pokekanji-sprites-v1";
const CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./pokekanji_expansion.js",
  "./pokekanji_ultimate.js",
  "./pokekanji_tryhard.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_FILES.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  // Borra cachés viejas del código, pero CONSERVA siempre SPRITE_CACHE
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== SPRITE_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // 1. Archivos propios del juego (Red primero -> Caché si estás offline)
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((h) => h || caches.match(req, { ignoreSearch: true }) || caches.match("./index.html"))
        )
    );
    return;
  }

  // 2. Sprites y retratos Pokémon (PMDCollab / PokeAPI) en caché permanente CORS
  if (url.hostname === "raw.githubusercontent.com") {
    event.respondWith(
      caches.open(SPRITE_CACHE).then(async (cache) => {
        const hit = await cache.match(req.url);
        if (hit) return hit;
        try {
          const res = await fetch(req.url, { mode: "cors" });
          if (res && res.ok) cache.put(req.url, res.clone());
          return res;
        } catch (e) {
          return new Response("", { status: 404 });
        }
      })
    );
    return;
  }

  // 3. Fuentes de Google
  if (url.hostname.includes("fonts.googleapis.com") || url.hostname.includes("fonts.gstatic.com")) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
          const res = await fetch(req);
          if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
          return res;
        } catch (e) {
          return new Response("", { status: 404 });
        }
      })
    );
  }
});