// This worker serves only a generic offline fallback. No protected data or app responses are cached.
const CACHE="eachpace-offline-v1";
const OFFLINE="/app/offline.html";
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const response=await fetch(OFFLINE,{cache:"no-store",credentials:"omit",redirect:"error"});
  if(!response.ok||!response.headers.get("content-type")?.includes("text/html"))throw Error("Offline shell unavailable");
  const cache=await caches.open(CACHE);await cache.put(OFFLINE,response);
 })());
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith("eachpace-offline-")&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());
});
self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET"||request.mode!=="navigate"||url.origin!==self.location.origin||!["/app/","/app/index.html"].includes(url.pathname))return;
 event.respondWith((async()=>{
  try{return await fetch(request,{cache:"no-store"});}catch{
   return await (await caches.open(CACHE)).match(OFFLINE)||new Response("Reconnect to open eachpace.",{status:503,headers:{"Content-Type":"text/plain;charset=utf-8","Cache-Control":"no-store"}});
  }
 })());
});
