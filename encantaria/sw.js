/* Guarda o jogo inteiro para abrir sem internet. Só mexe nos caches que começam com "encantaria-". */
// músicas e efeitos ficam num cache próprio: só baixam de novo quando AUDIO muda
const AUDIO = "encantaria-audio-2";
const VERSION = "encantaria-v42";
const SHELL = ["./", "estilo.css", "texto.woff2", "titulo.woff2", "sprites.js", "arte.js", "arte2.js", "dados.js", "batalha.js", "som.js", "three.min.js", "tela.js", "mundo.js", "mundo3.js", "cena3d.js", "despertar.js", "golpes.js", "rede.js", "dupla.js", "lugares.js", "mundi.js", "modos.js", "mundo2.js", "mundo4.js", "diario.js", "jogo.js", "fofo.js", "manifest.webmanifest", "icons/encantaria-192.png", "icons/encantaria-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("encantaria-") && k !== VERSION && k !== AUDIO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Serve sempre a cópia da mesma versão (evita misturar arquivos velhos e novos); versão nova chega pelo sw.js.
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (/\/audio\/[\w-]+\.(ogg|m4a)$/.test(u.pathname)) return e.respondWith(caches.open(AUDIO).then(c => c.match(u.pathname).then(r => r || fetch(u.pathname, { cache: "reload" }).then(n => { if (n.ok && n.status === 200) c.put(u.pathname, n.clone()); return n; }))));
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
