var cacheName='casiopiyano-pages-58e1b50ba3f9421b',build='202612221726',files=['index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
var root=self.registration.scope;
self.addEventListener('install',event=>event.waitUntil((async()=>{
    var cache=await caches.open(cacheName);                                // Sayfanın az önce inen kopyası yeniden indirilmez, yalnız doğrulanır.
    await cache.addAll(files.map(f=>new Request(root+f,{cache:'no-cache',credentials:'omit'})));
    await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
    var old=await caches.keys();
    await Promise.all(old.filter(k=>k.startsWith('casiopiyano-pages-')&&k!==cacheName).map(k=>caches.delete(k)));
    await self.clients.claim()
})()));
self.addEventListener('message',event=>{if(event.data==='build')event.source?.postMessage({build})});
self.addEventListener('fetch',event=>{
    var req=event.request;
    if(req.method!=='GET'||!req.url.startsWith(root))return;
    var name=req.url.slice(root.length).split('?')[0]||'index.html';
    if(!files.includes(name))return;
    event.respondWith((async()=>{
        var cache=await caches.open(cacheName),key=root+name,saved=await cache.match(key);
        if(name!=='index.html')return saved||fetch(req);
        var network=fetch(req,{cache:'no-cache'}).then(res=>{
            if(!res.ok||res.redirected||!res.headers.get('Content-Type')?.includes('text/html')){if(saved)throw Error('yanıt');return res}
            var tag=res.headers.get('ETag');
            if(saved&&tag&&tag!==saved.headers.get('ETag')){var copy=res.clone();cache.put(key,copy).catch(()=>{})}
            return res
        });
        if(!saved)return network.catch(()=>Response.error());
        return Promise.race([network,new Promise(done=>setTimeout(done,4000))]).then(res=>res||saved).catch(()=>saved)      // Zayıf bağlantıda dört saniye bekler.
    })())
});