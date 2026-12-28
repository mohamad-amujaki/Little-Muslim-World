import assert from 'node:assert/strict';
import {readFileSync as read, existsSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const json = path => JSON.parse(read(path, 'utf8'));
const data = json('art/production/manifest.json');
const palette = json('art/production/palette.json');
assert.equal(data.version,palette.version);
assert.equal(data.plates.length,10);
assert.equal(readdirSync('art/plates').filter(x=>/\.(png|webp)$/i.test(x)).length,10);
for(const [i,p] of data.plates.entries()){
  assert.equal(p.frame,i+1);
  assert.ok(p.file.startsWith('plates/'+String(i).padStart(2,'0')+'-'));
  const bytes=read('art/'+p.file);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),p.sha256,p.file);
  assert.ok(p.width>=1440 && p.height>=810);
}
assert.equal(palette.colors.length,16);
for(const index of [0,2]) assert.equal(new Set(palette.colors.map(c=>c[index])).size,16);
for(const [,label,hex,r,m] of palette.colors){
  assert.match(hex,/^#[0-9A-F]{6}$/);
  assert.ok(r>=0 && r<=1 && m>=0 && m<=1);
  assert.ok(read('art/production/palette.gpl','utf8').includes(label));
}
assert.equal(read('art/blender/LMW-Reference-v'+data.version+'.blend').toString('ascii',0,7),'BLENDER');
assert.equal(read('art/Little-Muslim-World-Art-Bible-v'+data.version+'.pdf').toString('ascii',0,5),'%PDF-');
const html=read('preview/Little-Muslim-World-Playable-v'+json('package.json').version+'.html','utf8');
assert.deepEqual(data.actors.map(a=>a.name),['Kamil','Maryam','Noor']);
for (const {name,actorId,frame} of data.actors) {
  assert.ok(html.includes(name));
  assert.ok(data.plates[frame-1].file.endsWith('-'+name.toLowerCase()+'.png'));
  for(const lod of ['eco','detail']) assert.ok(existsSync('public/models/'+actorId+'-'+lod+'.glb'));
}
for(const file of ['main','explore','personalization','studio'])
  assert.doesNotMatch(read('src/'+file+'.tsx','utf8'),/\bZayd\b/);
for (const dir of ['dist/art','public/art']) assert.ok(!existsSync(dir));
console.log('PASS | 10 plates | 16 materials | Blender + PDF headers | Kamil, Maryam, Noor | art outside web build');
for(const lod of ['detail','eco']){
 const name='models/zayd-'+lod+'.glb';
 const bytes=read('public/'+name);
 assert.deepEqual(bytes,read('dist/'+name));
 assert.ok(html.includes('data:model/gltf-binary;base64,'+bytes.toString('base64')),name+' is out of date in the demo');
}
assert.ok(html.includes('data:image/webp;base64,'+read('public/portraits/zayd.webp').toString('base64')));
assert.ok(html.includes('Lihat salam dari dekat'));
for(const image of ['concept','front','side','back','hero','palm','face-three','walk-1','eco-wave']){
 assert.equal(read('art/kamil/'+image+'.png').toString('ascii',1,4),'PNG');
}
console.log('PASS | Kamil in game and offline HTML | character study renders');
const gallery=read('art/kamil/index.html','utf8');
for(const [,ref] of gallery.matchAll(/(?:src|href|poster)="([^"]+)"/g))assert.ok(existsSync('art/kamil/'+ref),ref);
for(const pose of ['front','face-three','hero'])assert.ok(!read('art/kamil/'+pose+'.png').equals(read('art/kamil/before/'+pose+'.png')));
for(const label of ['Tertawa','Penasaran','Wajah','Lirik','Studio hangat','Cahaya siang'])assert.ok(html.includes(label));
console.log('PASS | comparison gallery, motion review and Kamil expression controls');
for(const lod of ['detail','eco']){
 const name='models/maryam-'+lod+'.glb';
 const bytes=read('public/'+name);
 assert.deepEqual(bytes,read('dist/'+name));
 assert.ok(html.includes('data:model/gltf-binary;base64,'+bytes.toString('base64')));
}
assert.ok(html.includes('data:image/webp;base64,'+read('public/portraits/maryam.webp').toString('base64')));
for(const image of ['bust-wave','front','side','back','hero','palm','face-three','walk-7','walk-19','eco-wave','friends']){
 assert.equal(read('art/maryam/'+image+'.png').toString('ascii',1,4),'PNG');
}
const maryamGallery=read('art/maryam/index.html','utf8');
for(const [,ref] of maryamGallery.matchAll(/(?:src|href|poster)="([^"]+)"/g))assert.ok(existsSync('art/maryam/'+ref),ref);
for(const pose of ['front','face-three','hero'])assert.ok(!read('art/maryam/'+pose+'.png').equals(read('art/maryam/before/'+pose+'.png')));
console.log('PASS | Maryam in game and offline HTML | character consistency gallery');
for(const lod of ['detail','eco']){
 const name='models/noor-'+lod+'.glb',bytes=read('public/'+name);
 assert.deepEqual(bytes,read('dist/'+name));
 assert.ok(html.includes('data:model/gltf-binary;base64,'+bytes.toString('base64')));
}
for(const image of ['noor','noor-reaction-curious','noor-reaction-happy']){
 const path='portraits/'+image+'.webp';assert.ok(html.includes('data:image/webp;base64,'+read('public/'+path).toString('base64')));
}
for(const [dir,imgs] of [['art/noor',['hero','front','side','back','laugh','blink','surprise','look','curious','cheer','eco-wave','before/front']],['art/ecosystem',['friends',...['kamil','maryam'].flatMap(a=>['run','hop','cheer','share','read'].map(c=>a+'/'+c))]]])
 for(const img of imgs)assert.equal(read(dir+'/'+img+'.png').toString('ascii',1,4),'PNG');
const ecosystem=read('art/ecosystem/index.html','utf8');
for(const [,ref] of ecosystem.matchAll(/(?:src|href|poster)="([^"]+)"/g)) assert.ok(existsSync('art/ecosystem/'+ref),ref);
assert.ok(!read('art/noor/front.png').equals(read('art/noor/before/front.png')));
for(const label of ['Pendamping Noor','Sapa sahabat','Semua sahabat bersama','Kenali huruf Arab'])assert.ok(html.includes(label),label);
console.log('PASS | Noor companion and new expressions | motion library | all three actor gallery');
for(const lod of ['detail','eco']){
 const name='models/village-'+lod+'.glb',bytes=read('public/'+name);
 assert.deepEqual(bytes,read('dist/'+name));assert.ok(html.includes('data:model/gltf-binary;base64,'+bytes.toString('base64')));
}
const fallback=read('public/village-fallback.webp');assert.deepEqual(fallback,read('dist/village-fallback.webp'));assert.ok(html.includes('data:image/webp;base64,'+fallback.toString('base64')));
assert.equal(read('models/village.blend').toString('ascii',0,7),'BLENDER');
for(const image of ['day','night','golden','mosque','market','garden','fountain','eco-day'])assert.equal(read('art/village/'+image+'.png').toString('ascii',1,4),'PNG');
for(const [,ref] of read('art/village/index.html','utf8').matchAll(/(?:src|href)="([^"]+)"/g))assert.ok(existsSync('art/village/'+ref),ref);
for(const label of ['Suasana desa','Siram bunga','Alirkan air','Nyalakan lentera'])assert.ok(html.includes(label),label);
console.log('PASS | Living Village source + actual GLBs + render gallery + embedded fallback and environment controls');
