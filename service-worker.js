const C='gm-v5',F=['./','index.html','style.css','app.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{const r=e.request;
 if(r.method!=='GET'||r.headers.has('range')||/\/assets\/videos\//.test(r.url))return;   /* let the browser stream videos (range requests) itself */
 e.respondWith(caches.match(r).then(x=>x||fetch(r)))});
