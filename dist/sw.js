const CACHE_PREFIX='lmw-offline-', CACHE=CACHE_PREFIX+"4b5c0c3343c6ea774d68";
const FILES=["/assets/NotoNaskhArabic-Regular-eYvXvGtQ.ttf","/assets/index-BRfIXGkl.js","/assets/index-MIBc5dvw.css","/assets/react-three-cwviCWtC.js","/assets/three-CQ9qLTnw.js","/icons/icon-192.png","/icons/icon-512.png","/icons/icon-maskable-512.png","/index.html","/licenses/NOTO-FONT-COPYRIGHT.txt","/manifest.webmanifest","/models/maryam-detail.glb","/models/maryam-eco.glb","/models/noor-detail.glb","/models/noor-eco.glb","/models/village-detail.glb","/models/village-eco.glb","/models/zayd-detail.glb","/models/zayd-eco.glb","/portraits/maryam.webp","/portraits/noor-reaction-curious.webp","/portraits/noor-reaction-happy.webp","/portraits/noor.webp","/portraits/zayd.webp","/village-fallback.webp"], BYTES=11483964, INTEGRITY={"/assets/NotoNaskhArabic-Regular-eYvXvGtQ.ttf":"sha256-jGfqovAIaHJij8P392A4b4PIvlxemhujo4iRI3sqx8s=","/assets/index-BRfIXGkl.js":"sha256-DYfERUcw2SgqWaAaB2PfQmSL+3nOEBQZAgtZribabKg=","/assets/index-MIBc5dvw.css":"sha256-uz1gYc+Ti00eXQoPFA305PeC054/BfXI1CyAQAY2Jj4=","/assets/react-three-cwviCWtC.js":"sha256-C+NjjcMe6l0JQJlx2zb+qHU9XOh9EwRTbiySnkNSBSo=","/assets/three-CQ9qLTnw.js":"sha256-cOx37DbrzGq4Hv+9TnwjxhGAZB2jdWaeR4rtgTIqfPc=","/icons/icon-192.png":"sha256-mR352iBPmbYg/fyhXEtBNPX7rph8SDHfIwSg7PxnNM8=","/icons/icon-512.png":"sha256-dJlAd3h2zOQlzXsO6KwaNUiaIro2X0i/TZ94QFKih+Y=","/icons/icon-maskable-512.png":"sha256-dJlAd3h2zOQlzXsO6KwaNUiaIro2X0i/TZ94QFKih+Y=","/index.html":"sha256-kdinylMUsNJAdjGx9qPHQw7TaigRYrYXZWCcQr9dDqc=","/licenses/NOTO-FONT-COPYRIGHT.txt":"sha256-B1+ROCh12hxLSR8frPJYb1VEhwUTMmTZjOFcq2IRsSU=","/manifest.webmanifest":"sha256-r5Mmo4DANdQSy/HAiEKr/Q0jT2vJSdC7qzfBN78vP5o=","/models/maryam-detail.glb":"sha256-Enje7EMx2I2qMqa591iCOp/TCvfHZLbXv3ONXo2kqvU=","/models/maryam-eco.glb":"sha256-Qk62KtiYf8s+6JiOpqaExHnpXJjvt+3rlsINr7hcJBw=","/models/noor-detail.glb":"sha256-Y1UILsiVlY2QLaWMnrtDx/HsE15BN89dkHw81zq7KKk=","/models/noor-eco.glb":"sha256-eFXvulYp5sArkynCN79E8k/fj9mmD9jzGyKDJAspfyk=","/models/village-detail.glb":"sha256-ufH1fdUGaRmZSKegO8vSVZJucYttNxKS5+8QYyKXvuY=","/models/village-eco.glb":"sha256-ErIwGI6gcqgRUIqbBqcUMtvwoMkz8yMwalYKDIovoEk=","/models/zayd-detail.glb":"sha256-BXJbgl6DjiJ8M8iFiGp6Uwy7ysEPI8EukRaS1eG0MUM=","/models/zayd-eco.glb":"sha256-p9I71KfQtv4kDH02hZ9Xsj6GZm7K0Sas5WXZc5wnlX4=","/portraits/maryam.webp":"sha256-+tisK6LnSeHP2HILI0Eh9C9L7VFbzhxx7GyAk8zloYQ=","/portraits/noor-reaction-curious.webp":"sha256-AV2pXIUwIpoirk7Z8yU7ax9Ga8fSpERl7fNxw98zfyU=","/portraits/noor-reaction-happy.webp":"sha256-0/9v2Q4H/8kbgbScojpvUCOEgZRqfQIj2GjklkZPuVA=","/portraits/noor.webp":"sha256-UemX8qBly/UbCW71uuqZTo/rHZgdXabCnce8Hd2rO7k=","/portraits/zayd.webp":"sha256-O8b86AgIfhNd44qPqIwfBKKkraxT8+t/zww0JTU/vmo=","/village-fallback.webp":"sha256-2npNKXEwcSNsTljR1GwjseE3SwM28tG0dTss1xBDMTw="};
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
  event.ports[0].postMessage({complete,revision:"4b5c0c3343c6ea774d68",bytes:BYTES});
 })());
 // Explicit adult retry repairs an evicted/missing cache without touching other caches.
 if(event.data==='LMW_REPAIR'&&event.ports[0])event.waitUntil((async()=>{
  try{const cache=await caches.open(CACHE);const missing=(await Promise.all(FILES.map(async path=>(await cache.match(path))?null:path))).filter(Boolean);
   await cache.addAll(missing.map(path=>new Request(path,{cache:'reload',integrity:INTEGRITY[path]})));
   event.ports[0].postMessage({complete:true,revision:"4b5c0c3343c6ea774d68",bytes:BYTES});
  }catch{event.ports[0].postMessage({complete:false,revision:"4b5c0c3343c6ea774d68",bytes:BYTES});}
 })());
});
