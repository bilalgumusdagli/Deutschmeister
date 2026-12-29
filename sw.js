const id='dm-luzern-v5',files=['./','index.html','app.js','practice.js','pairs.js','listen.js','deck.js','style.css','icon192.png','icon512.png','see.svg','app.webmanifest']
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
  if(url.pathname.startsWith(new URL('audio/',self.registration.scope).pathname)&&url.pathname.endsWith('.mp3')){event.respondWith(fromRecording(req));return}
  event.respondWith((async()=>{
    const c=await caches.open(id)
    if(req.mode==='navigate'){
      try{return await fetch(req)}catch{return (await c.match('index.html'))||Response.error()}
    }
    return (await c.match(req,{ignoreSearch:true}))||fetch(req)
  })())
})
// Safari can request arbitrary byte ranges. Keep a small local cache of whole MP3 files only.
const recordings='dm-lessons-12'
async function fromRecording(req){
 const shelf=await caches.open(recordings)
 const key=new Request(req.url)
 let response=await shelf.match(key)
 if(!response){
  response=await fetch(key)
  if(response.status!==200||!response.headers.get('content-type')?.startsWith('audio/'))return response
  try{
   await shelf.put(key,response.clone())
   const all=await shelf.keys()
   if(all.length>100)await Promise.all(all.slice(0,all.length-100).map(k=>shelf.delete(k)))
  }catch{}
 }
 const range=req.headers.get('range')
 if(!range)return response
 const m=/^bytes=(\d+)-(\d*)$/.exec(range)
 if(!m)return fetch(req)
 const buf=await response.arrayBuffer(),size=buf.byteLength
 const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),size-1):size-1
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+size,'Accept-Ranges':'bytes'}})
}
