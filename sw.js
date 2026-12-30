const scope=self.registration.scope;
const prefix="niseko-"+encodeURIComponent(scope)+"-", C=prefix+"cf7c8178e8";
const core=["./","index.html","manifest.json","icon.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(core)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>
 Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const req=e.request;
 if(req.method!=="GET"||!req.url.startsWith(scope))return;
 const path=req.url.slice(scope.length).split("?")[0];
 if(path&&!core.includes(path)&&!/^(lang|maps)\/[a-zA-Z-]+\.(js|webp)$/.test(path))return;
 const ready=caches.open(C);
 const net=fetch(req).then(r=>{
  if(!r.ok)throw Error("Unavailable");
  return r;
 });
 const write=net.then(r=>{const copy=r.clone();return ready.then(c=>c.put(req,copy))});
 e.waitUntil(write.catch(()=>{}));
 e.respondWith(ready.then(async c=>{
  const old=await c.match(req,{ignoreSearch:!path||path==="index.html"});
  if(!old)return net;
  return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),2500))]);
 }));
});
