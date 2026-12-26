/* Guarda o jogo inteiro para abrir sem internet. Só mexe nos caches que começam com "encantaria-". */
const VERSION = "encantaria-v29";
const SHELL = ["./", "estilo.css", "texto.woff2", "titulo.woff2", "sprites.js", "arte.js", "arte2.js", "dados.js", "batalha.js", "som.js", "three.min.js", "tela.js", "mundo.js", "cena3d.js", "despertar.js", "rede.js", "dupla.js", "jogo.js", "fofo.js", "manifest.webmanifest", "icons/encantaria-192.png", "icons/encantaria-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("encantaria-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Serve sempre a cópia da mesma versão (evita misturar arquivos velhos e novos); versão nova chega pelo sw.js.
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
