const CACHE="anas-birds-v14";
const PHOTOS="anas-birds-photos-v1";
const STATIC=["icon-512.png?v=14","icon-192.png?v=14","icon-maskable-512.png?v=14","apple-touch-icon.png?v=14","favicon.ico?v=14","manifest.webmanifest","manifest.json","species.json","fonts/inter-var-latin.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(STATIC)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==PHOTOS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
 if(e.request.method!=="GET")return;
 // Bundled species thumbs: cache-first (runtime-filled, ~291 small files, not precached at install).
 if(u.origin===location.origin&&u.pathname.includes("/photos/")){
  e.respondWith(caches.open(PHOTOS).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(resp=>{
   if(resp.ok)c.put(e.request,resp.clone());return resp;}))));return;}
 if(STATIC.some(s=>u.pathname.endsWith("/"+s.split("?")[0]))){e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));return;}
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));});
