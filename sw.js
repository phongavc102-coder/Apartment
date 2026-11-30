// Service worker – Q-Apartment BIM (PWA)
const V='qapt-v3', PDFC='qapt-pdf-v1';
const CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==PDFC).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return; const u=new URL(req.url); if(u.origin!==location.origin)return;
  if(u.pathname.toLowerCase().endsWith('.pdf')){ // PDF: lưu khi đã mở 1 lần
    if(req.headers.get('range'))return;
    e.respondWith(caches.open(PDFC).then(async c=>{const hit=await c.match(req,{ignoreSearch:true});if(hit)return hit;const r=await fetch(req);if(r.status===200)c.put(req,r.clone());return r;}));return;}
  if(req.mode==='navigate'){ // trang: ưu tiên mạng để luôn lấy bản mới, mất mạng thì dùng bản lưu
    e.respondWith(fetch(req).then(r=>{const cl=r.clone();caches.open(V).then(c=>c.put('./index.html',cl));return r;}).catch(()=>caches.match('./index.html')));return;}
  e.respondWith(caches.match(req).then(h=>h||fetch(req).then(r=>{if(r.status===200){const cl=r.clone();caches.open(V).then(c=>c.put(req,cl));}return r;})));
});
