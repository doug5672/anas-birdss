const CACHE="anas-birds-v10";
const STATIC=["icon-512.png","icon-192.png","icon-maskable-512.png","apple-touch-icon.png","logo.png","favicon.ico","manifest.webmanifest","manifest.json","species.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(STATIC)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
 if(STATIC.some(s=>u.pathname.endsWith("/"+s))){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return;}
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));});
