import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildShell} from './build-pwa.mjs';
import {workerSource} from './pwa-worker.mjs';
const meta=JSON.parse(await readFile('dist/pwa-meta.json','utf8'));
assert.deepEqual(meta,await buildShell());
assert.equal(await readFile('dist/sw.js','utf8'),workerSource(meta));
const m=JSON.parse(await readFile('dist/manifest.webmanifest','utf8'));
assert.equal(m.start_url,'/');assert.equal(m.scope,'/');assert.equal(m.display,'standalone');
assert(m.icons.some(i=>i.purpose==='maskable'));assert(m.icons.some(i=>i.sizes==='192x192'));assert(m.icons.some(i=>i.sizes==='512x512'));
for(const i of m.icons){assert(meta.files.includes(i.src));const png=await readFile('dist'+i.src);assert.equal(png.subarray(1,4).toString(),'PNG');assert.equal(png.readUInt32BE(16),Number(i.sizes.split('x')[0]));assert.equal(png.readUInt32BE(20),Number(i.sizes.split('x')[1]));}
assert.deepEqual(meta.files.filter(p=>p.endsWith('.glb')).sort(),['/models/dash-lantern.glb',...['maryam','noor','village','zayd'].flatMap(actor=>['detail','eco'].map(lod=>'/models/'+actor+'-'+lod+'.glb'))].sort());
assert.deepEqual(meta.files.filter(p=>p.endsWith('.webp')).sort(),['/portraits/maryam.webp','/portraits/noor-reaction-curious.webp','/portraits/noor-reaction-happy.webp','/portraits/noor.webp','/portraits/zayd.webp','/village-fallback.webp']);
assert(meta.files.includes('/index.html'));assert(meta.files.includes('/manifest.webmanifest'));assert(meta.files.some(p=>p.endsWith('.woff2')||p.endsWith('.ttf')||p.endsWith('.css')));
assert(meta.files.every(p=>p.startsWith('/')&&!p.startsWith('//')&&!p.includes('..')));
console.log('PWA verification passed:',meta.files.length,'files;',meta.bytes,'bytes; revision',meta.revision);
