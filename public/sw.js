const CACHE="anas-birds-v12";
const STATIC=["icon-512.png?v=12","icon-192.png?v=12","icon-maskable-512.png?v=12","apple-touch-icon.png?v=12","logo.png?v=12","favicon.ico?v=12","manifest.webmanifest","manifest.json","species.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(STATIC)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
 if(STATIC.some(s=>u.pathname.endsWith("/"+s.split("?")[0]))){e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));return;}
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));});
