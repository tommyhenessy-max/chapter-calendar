const V="review-cal-v3";
const CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-180.png"];
const FONT_CSS="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;800&display=swap";
self.addEventListener("install",e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(V);
    await Promise.all(CORE.map(u=>c.add(u)));
    try{
      const r=await fetch(FONT_CSS,{mode:"cors"});
      const css=await r.clone().text();
      await c.put(FONT_CSS,r);
      const urls=[...css.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]);
      await Promise.all(urls.map(u=>fetch(u,{mode:"cors"}).then(x=>c.put(u,x)).catch(()=>{})));
    }catch(_){}
    self.skipWaiting();
  })());
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  const font=u.host==="fonts.googleapis.com"||u.host==="fonts.gstatic.com";
  if(u.origin!==location.origin&&!font)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:!font}).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(e.request,cp));return res}).catch(()=>font?Response.error():caches.match("./index.html"))));
});
