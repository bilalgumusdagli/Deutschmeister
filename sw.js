const id='dm-luzern-v4',files=['./','index.html','app.js','practice.js','deck.js','style.css','icon192.png','icon512.png','see.svg','app.webmanifest']
self.addEventListener('install',event=>event.waitUntil(
  caches.open(id).then(c=>c.addAll(files)).then(()=>self.skipWaiting())
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()) if(name.startsWith('dm-luzern-v')&&name!==id)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url)
  if(req.method!=='GET'||url.origin!==location.origin)return
  event.respondWith((async()=>{
    const c=await caches.open(id)
    if(req.mode==='navigate'){
      try{return await fetch(req)}catch{return (await c.match('index.html'))||Response.error()}
    }
    return (await c.match(req,{ignoreSearch:true}))||fetch(req)
  })())
})
