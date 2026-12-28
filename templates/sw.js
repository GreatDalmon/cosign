// Only public files are cached. Pages with account data never are.
const C="cosign-v1", FILES=["/offline/","/static/app.css","/static/icon-192.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n))))));
self.addEventListener("fetch",e=>{const r=e.request;
 if(r.mode==="navigate")e.respondWith(fetch(r).catch(()=>caches.match("/offline/")));
 else if(FILES.includes(new URL(r.url).pathname))e.respondWith(fetch(r).catch(()=>caches.match(r)));});
