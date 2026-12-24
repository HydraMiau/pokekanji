const CACHE_NAME = "pokekanji-offline-v2";
const CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./pokekanji_expansion.js",
  "./pokekanji_ultimate.js",
  "./pokekanji_tryhard.js"
];

// 1. Al instalar, pre-cachear los archivos principales del juego
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_FILES.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

// 2. Limpiar cachés antiguas si en el futuro cambias CACHE_NAME
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 3. Interceptar peticiones para funcionar 100% sin conexión
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Archivos propios del juego (index.html y .js):
  // Red primero (para coger tus actualizaciones de GitHub) -> si no hay internet, usa caché!
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((hit) => hit || caches.match(req, { ignoreSearch: true }) || caches.match("./index.html"))
        )
    );
    return;
  }

  // Fuentes (Google Fonts) y Sprites/Retratos (PMDCollab / PokeAPI):
  // Caché primero -> si aún no se ha visto, lo descarga y guarda para el futuro offline!
  if (
    url.hostname.includes("fonts.googleapis.com") ||
    url.hostname.includes("fonts.gstatic.com") ||
    url.hostname.includes("raw.githubusercontent.com")
  ) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req)
          .then((res) => {
            if (res && (res.ok || res.type === "opaque")) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
            }
            return res;
          })
          .catch(() => new Response("", { status: 404 }));
      })
    );
  }
});
