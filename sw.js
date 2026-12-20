/* LİNA — çevrimdışı önbellek (service worker)
   Site kabuğu önbellekten anında açılır, arkada güncellenir.
   İçerik (content.json) her zaman önce internetten denenir. Panel hiç önbelleğe alınmaz. */
const VER = "lina-v4";
const CORE = [
  "./", "index.html", "404.html", "offline.html", "site.webmanifest",
  "assets/css/fonts.css", "assets/css/site.css", "assets/js/site.js",
  "assets/data/content.json", "assets/data/content.js",
  "assets/img/icon.svg", "assets/img/icon-192.png", "assets/img/hero-kapi.svg",
  "assets/fonts/barlow-condensed-latin-800-normal.woff2", "assets/fonts/barlow-condensed-latin-ext-800-normal.woff2",
  "assets/fonts/ibm-plex-sans-latin-400-normal.woff2", "assets/fonts/ibm-plex-sans-latin-ext-400-normal.woff2",
  "assets/fonts/ibm-plex-sans-latin-600-normal.woff2", "assets/fonts/ibm-plex-mono-latin-500-normal.woff2",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VER).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;                 // GitHub API, WhatsApp vb. dokunma
  if (/panel\.(html|js|css)$/.test(url.pathname)) return;      // panel her zaman canlı
  if (req.headers.get("range")) return;                         // video akışı tarayıcıya kalsın

  // İçerik: önce internet, olmazsa önbellek
  if (url.pathname.endsWith("/content.json") || url.pathname.endsWith("/content.js")) {
    e.respondWith(fetch(req, { cache: "no-store" }).then(r => { const cp = r.clone(); caches.open(VER).then(c => c.put(url.pathname.endsWith(".json") ? "assets/data/content.json" : "assets/data/content.js", cp)); return r; })
      .catch(() => caches.match(url.pathname.endsWith(".json") ? "assets/data/content.json" : "assets/data/content.js")));
    return;
  }
  // Sayfa geçişleri: önce internet, yoksa önbellek, o da yoksa çevrimdışı sayfası
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VER).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(m => m || caches.match("index.html") || caches.match("offline.html"))));
    return;
  }
  // Diğer dosyalar: önbellekten anında, arkada güncelle
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r.ok && r.type === "basic") { const cp = r.clone(); caches.open(VER).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
