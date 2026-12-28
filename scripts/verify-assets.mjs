import {verifyKamil} from './verify-kamil.mjs';
// Real GLB CPU integration test: binary parsing, GLTFLoader, skeletal deformation,
// rig/morph compatibility, independent instances, and budget validation.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {AnimationMixer,Box3,Vector3,SkinnedMesh} from 'three';
const report=[];
for(const actor of ['zayd','maryam','noor']){
 let detail;
 for(const lod of ['detail','eco']){
  const file=`public/models/${actor}-${lod}.glb`,b=await readFile(file);
  assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);
  const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
  assert.ok(j.buffers.every(x=>!x.uri),'GLB must be self contained');assert.ok(!(j.images||[]).some(i=>i.uri));
  const primitives=j.meshes.flatMap(x=>x.primitives);const tris=primitives.reduce((sum,p)=>sum+j.accessors[p.indices].count/3,0);
  assert.ok(primitives.length<=2,`${file}: draw call budget ${primitives.length}`);
  assert.ok(primitives.every(p=>p.attributes.COLOR_0!==undefined&&p.attributes.JOINTS_0!==undefined&&p.attributes.WEIGHTS_0!==undefined));
  assert.ok(tris<28000&&b.length<1_450_000,`${file}: GLB budget`);
  const gltf=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  const bones=gltf.scene.getObjectsByProperty('isBone',true);assert.equal(bones.length,actor==='noor'?7:37);
  const meshes=gltf.scene.getObjectsByProperty('isSkinnedMesh',true);assert.equal(meshes.length,2);
  let blended=0;
  for(const mesh of meshes){const w=mesh.geometry.getAttribute('skinWeight');for(let i=0;i<w.count;i++){const weights=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)];assert.ok(Math.abs(weights.reduce((a,b)=>a+b,0)-1)<.015);if(weights.filter(x=>x>.02).length>1)blended++;}}
  assert.ok(blended>40,'deform weights must actually blend');
  const names=gltf.animations.map(x=>x.name).sort();assert.deepEqual(names,(actor==='noor'?['Idle','Walk','Wave','Hop','Cheer']:['Idle','Walk','Wave','Run','Hop','Cheer','Share','Read']).sort());
  gltf.scene.updateMatrixWorld(true);
  const box=new Box3().setFromObject(gltf.scene);assert.ok(box.min.y>=-.06&&box.max.y<1.9,'ground pivot and scale');
  const motion=clone(gltf.scene),sibling=clone(gltf.scene);
  const face=motion.getObjectsByProperty('isSkinnedMesh',true).find(x=>x.morphTargetDictionary);
  const siblingFace=sibling.getObjectsByProperty('isSkinnedMesh',true).find(x=>x.morphTargetDictionary);
  assert.ok(face&&siblingFace);
  for(const name of ['Blink','Smile','Surprise','LookLeft','LookRight','BrowLift','Laugh']){
   const k=face.morphTargetDictionary[name];assert.ok(Number.isInteger(k));
   const attr=face.geometry.morphAttributes.position[k];let i=-1;for(let ix=0;ix<attr.count;ix++){if(Math.abs(attr.getX(ix))+Math.abs(attr.getY(ix))+Math.abs(attr.getZ(ix))>.002){i=ix;break}}
   assert.ok(i>=0,`${name} actually changes vertices`);
   motion.updateMatrixWorld(true);const before=face.getVertexPosition(i,new Vector3());face.morphTargetInfluences[k]=1;
   assert.ok(face.getVertexPosition(i,new Vector3()).distanceTo(before)>.001,`${name} deforms mesh`);
   assert.equal(siblingFace.morphTargetInfluences[k],0,'morph state independent');
   face.morphTargetInfluences[k]=0;
  }
  const joint=actor==='noor'?'Star':'HandR';const bone=motion.getObjectByName(joint),sib=sibling.getObjectByName(joint);
  assert.notEqual(bone,sib);
  const initial=bone.getWorldPosition(new Vector3());const initialSibling=sib.getWorldPosition(new Vector3());
  const mixer=new AnimationMixer(motion);const wave=gltf.animations.find(x=>x.name==='Wave');mixer.clipAction(wave).play();
  mixer.setTime(actor==='noor'?wave.duration*.5:Math.min(.5,wave.duration*.4));motion.updateMatrixWorld(true);const raised=bone.getWorldPosition(new Vector3());
  assert.ok(raised.y>initial.y+(actor==='noor'?.025:.35),'Wave animation genuinely raises joint');
  assert.ok(sib.getWorldPosition(new Vector3()).distanceTo(initialSibling)<.001,'skeleton instances independent');
  // Check actual deformed skinned geometry, not merely bone transforms.
  const body=motion.getObjectsByProperty('isSkinnedMesh',true).find(m=>!m.morphTargetDictionary);
  const source=motion.getObjectsByProperty('isSkinnedMesh',true).find(m=>!m.morphTargetDictionary);
  const cloneBody=sibling.getObjectsByProperty('isSkinnedMesh',true).find(m=>!m.morphTargetDictionary);
  let moved=false;const n=body.geometry.getAttribute('position').count;
  for(let i=0;i<n;i+=Math.max(1,Math.floor(n/240))){if(source.getVertexPosition(i,new Vector3()).distanceTo(cloneBody.getVertexPosition(i,new Vector3()))>.015){moved=true;break}}
  assert.ok(moved,'vertices deform during Wave');mixer.stopAllAction();
  const extraMotion={};
  for(const name of names.filter(x=>!['Idle','Walk','Wave'].includes(x))){
   const action=mixer.clipAction(gltf.animations.find(a=>a.name===name)).reset().play();
   let change=0,min=Infinity,max=-Infinity;
   for(let k=0;k<13;k++){
    mixer.setTime(action.getClip().duration*k/12);motion.updateMatrixWorld(true);
    for(let i=0;i<n;i+=Math.max(1,Math.floor(n/400))){const v=source.getVertexPosition(i,new Vector3()).applyMatrix4(source.matrixWorld);
      assert.ok([v.x,v.y,v.z].every(Number.isFinite),name+' finite vertices');
      min=Math.min(min,v.y);max=Math.max(max,v.y);change=Math.max(change,v.distanceTo(cloneBody.getVertexPosition(i,new Vector3()).applyMatrix4(cloneBody.matrixWorld)));
    }
   }
   assert.ok(change>.027,name+' actually changes geometry');assert.ok(min>-.043,name+' penetrates ground '+min);assert.ok(max<2.3,name+' height budget');
   extraMotion[name]={sampledFrames:13,displacement:+change.toFixed(3),range:[+min.toFixed(3),+max.toFixed(3)]};
   mixer.stopAllAction();
  }
  const data={extraMotion,actor,lod,bytes:b.length,triangles:tris,drawCalls:primitives.length,bones:bones.length,blendedVertices:blended,clips:names,morphs:Object.keys(face.morphTargetDictionary),waveRaise:Number((raised.y-initial.y).toFixed(3))};
  if(actor!=='noor')data.anatomy=verifyKamil(clone(gltf.scene),gltf.animations,actor);
  else{
   const skin=body.geometry.attributes.skinIndex,sw=body.geometry.attributes.skinWeight;const tipCounts={};
   for(const name of ['TipTop','TipLeft','TipLowerLeft','TipLowerRight','TipRight']){
    const jointIndex=body.skeleton.bones.findIndex(b=>b.name===name);assert.ok(jointIndex>=0);
    let count=0;for(let i=0;i<skin.count;i++)for(let j=0;j<4;j++)if(skin.getComponent(i,j)===jointIndex&&sw.getComponent(i,j)>.05)count++;
    assert.ok(count>=10,name+' has weighted body geometry');tipCounts[name]=count;
   }
   data.tipWeightedVertices=tipCounts;
  }
  if(lod==='detail')detail=data;else{assert.ok(tris<detail.triangles*.80,'Eco triangle reduction >= 20%');assert.ok(b.length<detail.bytes,'Eco size reduction')}
  report.push(data);console.log('PASS',JSON.stringify(data));
 }
}
await writeFile('docs/ASSET_METRICS_V03.json',JSON.stringify(report,null,2)+'\n');
console.log('All six GLB assets passed the CPU integration checks.');
