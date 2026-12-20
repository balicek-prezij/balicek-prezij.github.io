// Offline režim: appka funguje i bez internetu (kromě videí).
// Vždy se nejdřív zkusí stáhnout nejnovější verze ze serveru,
// mezipaměť se použije jen bez internetu.
// Číslo verze zvyšuje nástroj _nastroje/doplnit.js automaticky.
const VERZE = "prezij2027-v16";
const SOUBORY = ["./", "index.html", "app.js", "obsah.js", "santa.js", "dny.js", "rozvrh.js", "manifest.webmanifest",
  "ikony/ikona-192.png", "ikony/ikona-512.png", "ikony/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERZE).then(c => c.addAll(SOUBORY.map(u => new Request(u, { cache: "reload" }))))
    .catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERZE).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // U hlavní stránky (navigace) se nesmí předat původní požadavek s volbami, proto jen adresa.
  const pozadavek = e.request.mode === "navigate"
    ? new Request(url.href, { cache: "no-cache", credentials: "same-origin" })
    : new Request(e.request, { cache: "no-cache" });
  e.respondWith(
    fetch(pozadavek).then(r => {
      if (r.ok) {
        const kopie = r.clone();
        caches.open(VERZE).then(c => c.put(e.request.mode === "navigate" ? "./" : e.request, kopie));
      }
      return r;
    }).catch(() =>
      caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === "navigate" ? caches.match("./") : undefined))
    )
  );
});
