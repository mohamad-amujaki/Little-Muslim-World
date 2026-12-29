// Verify the actual built dependency graph, bytes and offline inclusion.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const {chunks}=JSON.parse(read('.performance-local/report.json','utf8'));
const byFile=new Map(chunks.map(c=>[c.file,c]));
const initial=new Set();
function visit(c){if(initial.has(c.file))return;initial.add(c.file);for(const name of c.imports){assert.ok(byFile.has(name),'unknown import '+name);visit(byFile.get(name))}}
const entries=chunks.filter(c=>c.entry);assert.equal(entries.length,1);entries.forEach(visit);
const initialChunks=chunks.filter(c=>initial.has(c.file));
assert.ok(initialChunks.every(c=>!c.three),'initial static graph includes Three/R3F');
assert.ok(chunks.some(c=>c.three&&!initial.has(c.file)),'3D must exist in deferred graph');
assert.ok(entries.some(c=>new Set(c.dynamicImports).size>=5),'all five optional 3D module boundaries expected');
const html=read('dist/index.html','utf8');
for(const c of chunks.filter(c=>c.three))assert.ok(!html.includes('/'+c.file),'HTML eagerly requests 3D');
const meta=JSON.parse(read('dist/pwa-meta.json','utf8'));
for(const c of chunks){
 const data=read('dist/'+c.file);
 assert.ok(meta.files.includes('/'+c.file),'chunk absent from offline shell');
 assert.equal(meta.integrity['/'+c.file],'sha256-'+createHash('sha256').update(data).digest('base64'));
 assert.equal(data.length,c.raw,'report raw size mismatch');
 assert.equal(gzipSync(data,{level:9}).length,c.gzip,'report gzip mismatch');
 assert.ok(data.length<=500_000,'individual JS chunk above 500 kB: '+c.file);
 for(const name of c.dynamicImports)assert.ok(byFile.has(name),'missing dynamic dependency '+name);
}
const sum=(arr,k)=>arr.reduce((a,c)=>a+c[k],0);
const raw=sum(initialChunks,'raw'),gzip=sum(initialChunks,'gzip');
assert.ok(raw<=550_000&&gzip<=180_000,'initial JS budget exceeded');
console.log(JSON.stringify({initial:{chunks:initialChunks.map(c=>c.file),raw,gzip},deferred:{chunks:chunks.length-initialChunks.length,raw:sum(chunks,'raw')-raw,gzip:sum(chunks,'gzip')-gzip},total:{raw:sum(chunks,'raw'),gzip:sum(chunks,'gzip')},offline:{files:meta.files.length,bytes:meta.bytes},largest:chunks.map(c=>({file:c.file,raw:c.raw})).sort((a,b)=>b.raw-a.raw)[0]},null,2));
console.log('PASS: no eager Three/R3F; 5 optional 3D boundaries; JS size budgets; all lazy chunks integrity-cached offline.');
