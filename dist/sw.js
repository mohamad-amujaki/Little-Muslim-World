const CACHE_PREFIX='lmw-offline-', CACHE=CACHE_PREFIX+"42abbc04861396f63626";
const FILES=["/assets/NotoNaskhArabic-Regular-eYvXvGtQ.ttf","/assets/index-CMqg9_Ja.js","/assets/index-DHPi6b45.css","/assets/react-three-cwviCWtC.js","/assets/three-CQ9qLTnw.js","/icons/icon-192.png","/icons/icon-512.png","/icons/icon-maskable-512.png","/index.html","/licenses/NOTO-FONT-COPYRIGHT.txt","/manifest.webmanifest","/models/maryam-detail.glb","/models/maryam-eco.glb","/models/noor-detail.glb","/models/noor-eco.glb","/models/village-detail.glb","/models/village-eco.glb","/models/zayd-detail.glb","/models/zayd-eco.glb","/portraits/maryam.webp","/portraits/noor.webp","/portraits/zayd.webp","/village-fallback.webp"], BYTES=10073308, INTEGRITY={"/assets/NotoNaskhArabic-Regular-eYvXvGtQ.ttf":"sha256-jGfqovAIaHJij8P392A4b4PIvlxemhujo4iRI3sqx8s=","/assets/index-CMqg9_Ja.js":"sha256-FYrs9Xhn6GfjQgenUnnsZPrZDuJbIN8z4KmbDrf1boA=","/assets/index-DHPi6b45.css":"sha256-D5JBd8ISDSjfFoZwvbRaGVXQACfv+sv8tK3zY5oei88=","/assets/react-three-cwviCWtC.js":"sha256-C+NjjcMe6l0JQJlx2zb+qHU9XOh9EwRTbiySnkNSBSo=","/assets/three-CQ9qLTnw.js":"sha256-cOx37DbrzGq4Hv+9TnwjxhGAZB2jdWaeR4rtgTIqfPc=","/icons/icon-192.png":"sha256-mR352iBPmbYg/fyhXEtBNPX7rph8SDHfIwSg7PxnNM8=","/icons/icon-512.png":"sha256-dJlAd3h2zOQlzXsO6KwaNUiaIro2X0i/TZ94QFKih+Y=","/icons/icon-maskable-512.png":"sha256-dJlAd3h2zOQlzXsO6KwaNUiaIro2X0i/TZ94QFKih+Y=","/index.html":"sha256-7WuPvOt+3KBURODCC8pCPvdklK2Kx1FzkzCMDbg6V1s=","/licenses/NOTO-FONT-COPYRIGHT.txt":"sha256-B1+ROCh12hxLSR8frPJYb1VEhwUTMmTZjOFcq2IRsSU=","/manifest.webmanifest":"sha256-r5Mmo4DANdQSy/HAiEKr/Q0jT2vJSdC7qzfBN78vP5o=","/models/maryam-detail.glb":"sha256-6Zrvz0gUUnhoQO+yDJsPCyrvlE1DT5r/nBXbzT0kyv0=","/models/maryam-eco.glb":"sha256-3+wcVUYyhlD/iOLrzlz15GFeE6+1r2DXQ6P3CBJha5c=","/models/noor-detail.glb":"sha256-aNLbhB1u/GZwX/pweB++o9Q46JIEKMB/8cvqwaYquJE=","/models/noor-eco.glb":"sha256-4yhPdCJTO6q3y7jtqc/yms2LyJEt2vuK8fLR0r2mqow=","/models/village-detail.glb":"sha256-ufH1fdUGaRmZSKegO8vSVZJucYttNxKS5+8QYyKXvuY=","/models/village-eco.glb":"sha256-ErIwGI6gcqgRUIqbBqcUMtvwoMkz8yMwalYKDIovoEk=","/models/zayd-detail.glb":"sha256-w5jo0jMmdcuqhwFtH4OJHOKThOFxrxbc2e4TsIvf2Qg=","/models/zayd-eco.glb":"sha256-fG5Sq8bMapTRInxzhS5uI+ggmb35pfAPxMvHN6Pd13Y=","/portraits/maryam.webp":"sha256-+tisK6LnSeHP2HILI0Eh9C9L7VFbzhxx7GyAk8zloYQ=","/portraits/noor.webp":"sha256-Gq4HxB1lD6rZUjgE4b6PvJo5XPZUUqDBbLPNfyQ8Gps=","/portraits/zayd.webp":"sha256-O8b86AgIfhNd44qPqIwfBKKkraxT8+t/zww0JTU/vmo=","/village-fallback.webp":"sha256-2npNKXEwcSNsTljR1GwjseE3SwM28tG0dTss1xBDMTw="};
const paths=new Set(FILES);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try { await cache.addAll(FILES.map(path=>new Request(path,{cache:'reload',integrity:INTEGRITY[path]}))); }
  catch(error){await caches.delete(CACHE);throw error;}
})()));
// No skipWaiting: old tabs keep their coherent build until closed.
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(CACHE_PREFIX)&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const r=event.request, u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin)return;
  const root=r.mode==='navigate'&&(u.pathname==='/'||u.pathname==='/index.html');
  if(!root&&(u.search||!paths.has(u.pathname)))return;
  const key=root?'/index.html':u.pathname;
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(key))||fetch(new Request(key,{integrity:INTEGRITY[key]}));})());
});
self.addEventListener('message',event=>{
 if(event.data==='LMW_STATUS'&&event.ports[0])event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const complete=(await Promise.all(FILES.map(path=>cache.match(path)))).every(Boolean);
  event.ports[0].postMessage({complete,revision:"42abbc04861396f63626",bytes:BYTES});
 })());
 // Explicit adult retry repairs an evicted/missing cache without touching other caches.
 if(event.data==='LMW_REPAIR'&&event.ports[0])event.waitUntil((async()=>{
  try{const cache=await caches.open(CACHE);const missing=(await Promise.all(FILES.map(async path=>(await cache.match(path))?null:path))).filter(Boolean);
   await cache.addAll(missing.map(path=>new Request(path,{cache:'reload',integrity:INTEGRITY[path]})));
   event.ports[0].postMessage({complete:true,revision:"42abbc04861396f63626",bytes:BYTES});
  }catch{event.ports[0].postMessage({complete:false,revision:"42abbc04861396f63626",bytes:BYTES});}
 })());
});
