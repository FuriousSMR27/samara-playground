// Only keep large assets already requested by this device. A menu-only update
// must not download another copy of a model or the physics engine from the network.
const root=self.registration.scope
const prefix='samara-'+root
const cacheName=prefix+'e98231de805149d3'
const index=new URL('index.html',root).href
const shell=['index.html','app.webmanifest','goat-180.png','goat-192.png','goat-512.png','goat-maskable.png','goat-monochrome.png']
const largeFiles=["mobile-b30dada8bc04.bin","full-03a7c56765b7.bin","suspension-41eb1da859dc.js","media-ac6d22eac86b.gz","ground-3d349204e5aa.gz"]
const previous=async()=> (await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==cacheName&&/^[a-f0-9]{16}$/.test(key.slice(prefix.length)))
async function install(){
 const cache=await caches.open(cacheName)
 try{
  await cache.addAll(shell.map(file=>new Request(new URL(file,root),{cache:'reload'})))
  for(const name of await previous()){
   const old=await caches.open(name)
   const paths=(await old.keys()).map(req=>req.url.slice(root.length))
   for(const file of largeFiles){
    const type=file.split('-')[0]
    if(await cache.match(file))continue
    // Older versions embedded these packs. Both are required offline.
    if(type!=='media'&&type!=='ground'&&!paths.some(path=>path.startsWith(type+'-')||path===type+'.js'))continue
    const saved=await old.match(file)
    if(saved)await cache.put(file,saved)
    else await cache.add(file)
   }
  }
 }catch(error){
  // The previous worker must still be able to start the game offline.
  await caches.delete(cacheName)
  throw error
 }
}
self.addEventListener('install',e=>e.waitUntil(install()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await previous())await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=e.request.url
 if(e.request.method!=='GET'||!url.startsWith(root))return
 const path=url.slice(root.length).split('?')[0]||'index.html'
 if(!shell.includes(path)&&!largeFiles.includes(path))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const key=path==='index.html'?index:new URL(path,root).href
  const saved=await cache.match(key)
  if(saved)return saved
  const response=await fetch(e.request)
  if(response.ok)await cache.put(key,response.clone()).catch(()=>{})
  return response
 })())
})
