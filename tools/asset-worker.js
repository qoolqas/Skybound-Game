// The Pages build prepends a map of relative image paths to content hashes.
const scope=self.registration.scope
const cacheName='skybound-images:'+scope
const keys=new Map(Object.entries(versions).map(([file,hash])=>{
  const url=new URL(file,scope).href
  return [url,url+'?v='+hash]
}))
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim()
  try{
    const cache=await caches.open(cacheName)
    const current=new Set(keys.values())
    for(const request of await cache.keys()){
      if(!current.has(request.url))await cache.delete(request)
    }
  }catch{/* Storage may be unavailable. */}
})()))

self.addEventListener('fetch',event=>{
  const request=event.request,key=keys.get(request.url)
  if(!key||request.method!=='GET'||request.headers.has('range'))return
  event.respondWith((async()=>{
    let cache
    try{
      cache=await caches.open(cacheName)
      const saved=await cache.match(key)
      if(saved)return saved
    }catch{/* Fall back to the network. */}
    const response=await fetch(request,{cache:'no-cache'})
    if(cache&&response.status===200&&!response.redirected&&response.headers.get('content-type')?.startsWith('image/')){
      event.waitUntil(cache.put(key,response.clone()).catch(()=>{}))
    }
    return response
  })())
})
