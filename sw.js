// Cache only this game's shell and the model actually requested by this device.
const root=self.registration.scope
const prefix='samara-'+root
const cacheName=prefix+'eede9843ba'+'23bf7ed28f3c2b05'
const index=new URL('index.html',root).href
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['index.html','app.webmanifest','goat-180.png','goat-192.png','goat-512.png']))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=e.request.url
 if(e.request.method!=='GET'||!url.startsWith(root))return
 const path=url.slice(root.length).split('?')[0]
 if(!/^(index\.html|app\.webmanifest|goat-(180|192|512)\.png|suspension\.js|(mobile|full)-[a-f0-9]+\.bin)?$/.test(path))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const key=!path||path==='index.html'?index:url
  const saved=await cache.match(key)
  if(saved)return saved
  const response=await fetch(e.request)
  if(response.ok)await cache.put(key,response.clone()).catch(()=>{})
  return response
 })())
})
