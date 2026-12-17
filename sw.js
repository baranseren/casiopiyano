
var cacheName='casiopiyano-pages-9c37d7ed85f76356',files=['index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
var root=self.registration.scope;
self.addEventListener('install',event=>event.waitUntil((async()=>{
    var cache=await caches.open(cacheName);
    await cache.addAll(files.map(f=>new Request(root+f,{cache:'reload',credentials:'omit'})));
    await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
    var old=await caches.keys();
    await Promise.all(old.filter(k=>k.startsWith('casiopiyano-pages-')&&k!==cacheName).map(k=>caches.delete(k)));
    await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
    var req=event.request;
    if(req.method!=='GET'||!req.url.startsWith(root))return;
    var name=req.url.slice(root.length).split('?')[0]||'index.html';
    if(!files.includes(name))return;
    event.respondWith((async()=>{
        var cache=await caches.open(cacheName),key=root+name;
        if(name!=='index.html')return (await cache.match(key))||fetch(req);
        try{
            var response=await fetch(req,{cache:'no-cache'});
            if(response.ok&&!response.redirected&&response.headers.get('Content-Type')?.includes('text/html'))return response;
            return (await cache.match(key))||response
        }catch(e){return (await cache.match(key))||Response.error()}
    })())
});
