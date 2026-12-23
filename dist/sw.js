const CACHE='waz-invoice-offline-v2';
const SHELL=['./','index.html','style.css','core.js','app.js','pwa.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('waz-invoice-offline-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    // Revalidate on every connected visit; cached copies keep the app usable offline.
    try{
      const response=await fetch(event.request);
      if(response.ok&&response.type==='basic')await cache.put(event.request,response.clone());
      return response;
    }catch{
      return await cache.match(event.request,{ignoreSearch:true})|| (event.request.mode==='navigate'?await cache.match('index.html'):null)||Response.error();
    }
  })());
});
