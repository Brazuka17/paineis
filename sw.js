/* Service worker: guarda sÃƒÂ³ os arquivos do app (cÃƒÂ³digo, estilos, ÃƒÂ­cones) para abrir rÃƒÂ¡pido e offline.
   Nunca guarda respostas do Google (dados das planilhas ou login). */
const VERSION = "paineis-v107";
const SHELL = ["./", "launcher.js", "app.css", "config.js", "core.js", "tema.js", "extras.js", "icones.js", "manifest.webmanifest",
  "financeiro/", "financeiro/manifest.webmanifest", "modules/financeiro.js", "modules/cltpj.js",
  "mercado/", "mercado/manifest.webmanifest", "modules/mercado.js",
  "viagens/", "viagens/manifest.webmanifest", "modules/viagens.js", "modules/viagens-gastos.js", "modules/paises.json",
  "icons/financeiro-192.png", "icons/mercado-192.png", "icons/viagens2-192.png", "icons/paineis-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // Google: sempre rede, nunca cache
  // Rede primeiro (pega versÃƒÂµes novas); cache sÃƒÂ³ se estiver sem internet.
  // cache: "no-cache" forÃƒÂ§a conferir com o servidor (o GitHub Pages manda guardar por 10 min).
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
