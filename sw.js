const prefix='card-club:'+self.registration.scope+':'
const key=prefix+'1'
const files=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith(prefix)&&old!==key)await caches.delete(old)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.search=''
 if(url.href===self.registration.scope)url.pathname+='index.html'
 if(!files.some(f=>new URL(f,self.registration.scope).href===url.href))return
 event.respondWith((async()=>{
 const cache=await caches.open(key)
 try{
 const res=await fetch(req)
 if(res.ok){await cache.put(url.href,res.clone()).catch(()=>{});return res}
 return await cache.match(url.href)||res
 }catch{return await cache.match(url.href)||Response.error()}
 })())
})