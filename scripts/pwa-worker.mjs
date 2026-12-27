// Immutable versioned app shell. No player data is cached or transmitted.
export function workerSource({revision, files, bytes, integrity}) {
return `const CACHE_PREFIX='lmw-offline-', CACHE=CACHE_PREFIX+${JSON.stringify(revision)};
const FILES=${JSON.stringify(files)}, BYTES=${bytes}, INTEGRITY=${JSON.stringify(integrity)};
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
  event.ports[0].postMessage({complete,revision:${JSON.stringify(revision)},bytes:BYTES});
 })());
 // Explicit adult retry repairs an evicted/missing cache without touching other caches.
 if(event.data==='LMW_REPAIR'&&event.ports[0])event.waitUntil((async()=>{
  try{const cache=await caches.open(CACHE);const missing=(await Promise.all(FILES.map(async path=>(await cache.match(path))?null:path))).filter(Boolean);
   await cache.addAll(missing.map(path=>new Request(path,{cache:'reload',integrity:INTEGRITY[path]})));
   event.ports[0].postMessage({complete:true,revision:${JSON.stringify(revision)},bytes:BYTES});
  }catch{event.ports[0].postMessage({complete:false,revision:${JSON.stringify(revision)},bytes:BYTES});}
 })());
});
`;
}
