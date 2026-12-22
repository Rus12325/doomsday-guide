/* Офлайн-режим веб-версии. Статика: сначала кэш, в фоне обновляем (stale-while-revalidate).
   Данные с других доменов (события, remote.json, GitHub) не кэшируем здесь — у приложения свой кэш. */
const CACHE='dls-v1.10.0';
const FILES=['./','index.html','style.css','app.js','features.js','talents-data.js','talents.js','buildings-data.js','research-data.js','alliancetech-data.js','extra.js','config.js','heroes-data.js','remote-data.js','bridge.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request);
    const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r;}).catch(()=>hit);
    return hit||net;
  }));
});
