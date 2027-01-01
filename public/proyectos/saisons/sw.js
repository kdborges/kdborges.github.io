// Cambia la versión cuando modifiques los archivos de la app.
const prefix = "saisons-" + self.registration.scope + "-";
const version = prefix + "1.2.1";
const assets = [
  "./",
  "logo.svg",
  "apple-touch-icon.png",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "../shared/base.css",
  "../shared/components.css",
  "appearance.css",
  "theme.css",
  "report.css",
  "insights.css",
  "locales/es.js",
  "locales/en.js",
  "i18n.js",
  "appearance.js",
  "storage.js",
  "tracking.js",
  "tracking-ui.js",
  "tracking-ui.css",
  "report.js",
  "management.js",
  "journal.js",
  "insights.js",
  "app.js",
].map((path) => new URL(path, self.registration.scope).href);
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(assets))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const id of await caches.keys())
        if (id.startsWith(prefix) && id !== version) await caches.delete(id);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.search = "";
  if (url.href === self.registration.scope + "index.html")
    url.pathname = url.pathname.slice(0, -10);
  if (!assets.includes(url.href)) return;
  event.respondWith(
    fetch(event.request).catch(() =>
      caches.open(version).then((cache) => cache.match(url.href)),
    ),
  );
});
