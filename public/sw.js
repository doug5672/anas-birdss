const CACHE="anas-birds-v18";
const PHOTOS="anas-birds-photos-v1";
const STATIC=["./","index.html","icon-512.png?v=15","icon-192.png?v=15","icon-maskable-512-v2.png","apple-touch-icon.png?v=15","favicon.ico?v=15","logo.png","manifest.webmanifest","manifest.json","species.json","fonts/inter-var-latin.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE)
 // Cache each file on its own: one missing file must not fail the whole install
 // (addAll is atomic — that left the old SW serving a partial app).
 .then(c=>Promise.all(STATIC.map(u=>c.add(u).catch(()=>{}))))
 .then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==PHOTOS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
 if(e.request.method!=="GET")return;
 // Bundled species thumbs: cache-first (runtime-filled, 291 small files, not precached).
 // A 404 is never cached, so a photo uploaded later starts working; the page's
 // img-error fallback shows the full Wikimedia photo meanwhile.
 if(u.origin===location.origin&&u.pathname.includes("/photos/")){
  e.respondWith(caches.open(PHOTOS).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(resp=>{
   if(resp.ok)c.put(e.request,resp.clone());return resp;}))));return;}
 // species.json: network-first so the full species list is never stuck on a stale
 // cache-first copy; cached copy only as offline fallback.
 if(u.origin===location.origin&&u.pathname.endsWith("/species.json")){
  e.respondWith(fetch(e.request).then(resp=>{
   if(resp.ok){const cl=resp.clone();caches.open(CACHE).then(c=>c.put("species.json",cl));}
   return resp;}).catch(()=>caches.match("species.json")));return;}
 // Page itself: network-first (never a stale cached index), cached shell offline.
 if(u.origin===location.origin&&(u.pathname==="/"||u.pathname.endsWith("/index.html"))){
  e.respondWith(fetch(e.request).then(resp=>{
   if(resp.ok){const cl=resp.clone();caches.open(CACHE).then(c=>c.put("index.html",cl));}
   return resp;}).catch(()=>caches.match("index.html")));return;}
 if(STATIC.some(s=>s!=="./"&&s!=="index.html"&&u.pathname.endsWith("/"+s.split("?")[0]))){e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));return;}
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
