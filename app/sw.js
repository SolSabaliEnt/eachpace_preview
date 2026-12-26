// Retire only the old eachpace app service worker and its generic offline caches.
self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith("eachpace-offline-"))await caches.delete(name);await self.registration.unregister();})()));
