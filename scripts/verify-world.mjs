import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Box3,Raycaster,Vector3} from 'three';
const layout=JSON.parse(await readFile('src/village-layout.json','utf8'));const result=[];
for(const lod of ['detail','eco']){
 const file='public/models/village-'+lod+'.glb',b=await readFile(file);
 assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());assert.ok(j.buffers.every(x=>!x.uri));assert.ok(!(j.images||[]).some(i=>i.uri));
 const prim=j.meshes.flatMap(x=>x.primitives),tris=prim.reduce((a,p)=>a+j.accessors[p.indices].count/3,0);
 assert.ok(prim.every(p=>p.attributes.COLOR_0!==undefined));assert.ok(prim.length<=10);assert.ok(tris<(lod==='detail'?70000:25000)&&b.length<3_000_000);
 assert.ok(prim.every(p=>{const a=j.accessors[p.attributes.COLOR_0];return a.componentType===5121&&a.normalized&&a.type==='VEC4'}),'compact normalized byte vertex color');
 const g=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');g.scene.updateMatrixWorld(true);
 const box=new Box3().setFromObject(g.scene);assert.ok(box.min.x<-7.8&&box.max.x>7.8&&box.min.z<-6.1&&box.max.z>6.1&&box.max.y>3);
 for(const obstacle of layout.obstacles){
  const node=g.scene.getObjectByName(obstacle.id[0].toUpperCase()+obstacle.id.slice(1));assert.ok(node,obstacle.id+' GLB node missing');
  const q=new Box3().setFromObject(node);assert.ok(q.min.x>=obstacle.x-obstacle.hx-.07&&q.max.x<=obstacle.x+obstacle.hx+.07&&q.min.z>=obstacle.z-obstacle.hz-.07&&q.max.z<=obstacle.z+obstacle.hz+.07,obstacle.id+' visual geometry outside collision footprint');
 }
 const island=g.scene.getObjectByName('Island');assert.ok(island);
 const groundRay=new Raycaster();
 for(const x of [-7.48,-5,0,5,7.48])for(const z of [-5.78,-3,0,3,5.78]){
  groundRay.set(new Vector3(x,.1,z),new Vector3(0,-1,0));const hit=groundRay.intersectObject(island,true)[0];
  assert.ok(hit&&hit.point.y>=-.001&&hit.point.y<=.060,`walkable ground at ${x},${z}`);
 }
 const glow=g.scene.getObjectByName('Glow');assert.ok(glow&&glow.material.emissiveIntensity>0);assert.ok(g.scene.getObjectByName('Canopies'));
 const row={lod,bytes:b.length,triangles:tris,meshPrimitives:prim.length,bounds:[box.min.toArray(),box.max.toArray()]};
 if(lod==='eco'){assert.ok(tris<result[0].triangles*.65);assert.ok(b.length<result[0].bytes*.65)}
 result.push(row);console.log('PASS',JSON.stringify(row));
}
await writeFile('docs/WORLD_METRICS_V04.json',JSON.stringify(result,null,2)+'\n');
console.log('Both environment GLBs passed CPU parse, collision footprint and LOD budget checks.');
