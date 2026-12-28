/* Guarda o jogo inteiro para abrir sem internet. O endereço é dividido com outros apps: só mexe em caches que começam com "rancor-". */
const V='rancor-v6',ARQ=['./','index.html','estilo.css','three.min.js','dados.js','mundo.js','operario.js','regras.js','arte.js','motor.js','bichos.js','pactos.js','tela.js','jogo.js','manifest.webmanifest','fontes/titulo.woff2','fontes/texto.woff2','fontes/forte.woff2','icones/192.png','icones/512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('rancor-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// sempre do que está guardado: abre na hora, e todos os arquivos são da mesma versão. Versão nova chega pelo V.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL('./',location).pathname))return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))))});
