/* Service worker Redline FA : l'app s'ouvre même sans réseau.
   ⚠️ À CHAQUE MODIFICATION de l'app, augmente VERSION (ex. "1.0.1") :
   les iPhone verront alors « Nouvelle version disponible ». */
const VERSION = "1.1.0";
const SHELL = "rl-shell-" + VERSION;
const DATA = "rl-data";
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/app.css",
  "js/config.js",
  "js/content.js",
  "js/app.js",
  "fonts/bebas-neue-latin-400-normal.woff2",
  "fonts/oswald-latin-400-normal.woff2",
  "fonts/oswald-latin-500-normal.woff2",
  "fonts/oswald-latin-700-normal.woff2",
  "img/logo.png",
  "img/favicon.png",
  "img/banner.jpg",
  "img/bienvenue.jpg",
  "img/discord.svg",
  "img/fivem.svg",
  "img/tiktok.svg",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("rl-shell-") && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (e) => {
  if (e.data === "skipWaiting") self.skipWaiting();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Données du site (joueurs, actualités, entreprises…) : réseau d'abord, dernière copie si hors ligne
  if (url.pathname.includes("/api/") && url.pathname.endsWith(".php")) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(DATA).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || Response.error()))
    );
    return;
  }

  // Fichiers de l'application : cache d'abord (ouverture instantanée)
  if (url.origin === self.location.origin) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(req, copy)); }
          return res;
        }).catch(() => (req.mode === "navigate" ? caches.match("index.html") : Response.error()));
      })
    );
  }
});

/* Notifications envoyées par le bot Discord Redline (nouvelle actualité sur le site) */
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(
    self.registration.showNotification(d.title || "Redline FA", {
      body: d.body || "Nouvelle annonce",
      icon: "icons/icon-192.png",
      badge: "icons/icon-192.png",
      tag: "redline-annonce",
      renotify: true,
      data: { url: "./#/accueil" },
    })
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) if ("focus" in c) { c.navigate(e.notification.data.url).catch(() => {}); return c.focus(); }
      return self.clients.openWindow(e.notification.data.url);
    })
  );
});
