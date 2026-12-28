// Exercise the exported GLB through the same Three loader, mixer and skinning used by the app.
import assert from 'node:assert/strict';
import {AnimationMixer,Vector3} from 'three';
export function verifyKamil(scene,animations){
 const body=scene.getObjectsByProperty('isSkinnedMesh',true).find(m=>!m.morphTargetDictionary);
 const {skinIndex,skinWeight,position}=body.geometry.attributes;
 const weighted=new Map();
 for(let i=0;i<position.count;i++)for(let j=0;j<4;j++){
  if(skinWeight.getComponent(i,j)<.55)continue;
  const name=body.skeleton.bones[skinIndex.getComponent(i,j)].name;
  if(!weighted.has(name))weighted.set(name,[]);
  weighted.get(name).push(i);
 }
 const fingers=[];
 for(const side of ['L','R']){
  for(const id of ['Thumb','Index','Middle','Ring','Little']){
   const base=scene.getObjectByName(id+'Base'+side),tip=scene.getObjectByName(id+'Tip'+side);
   assert.equal(base.parent.name,'Hand'+side);
   assert.equal(tip.parent,base);
   for(const b of [base,tip])assert.ok(weighted.get(b.name)?.length>=6,'Missing deformation '+b.name);
   fingers.push(tip);
  }
 }
 const mixer=new AnimationMixer(scene);
 const run=name=>mixer.clipAction(animations.find(a=>a.name===name)).reset().play();
 const sample=t=>{mixer.setTime(t);scene.updateMatrixWorld(true)};
 const v=new Vector3(),centroid=bone=>{
  const pts=weighted.get(bone.name);const sum=new Vector3();
  for(const i of pts)sum.add(body.getVertexPosition(i,v));
  return sum.divideScalar(pts.length).applyMatrix4(body.matrixWorld);
 };
 run('Wave');sample(.043);
 const start=fingers.map(t=>t.quaternion.clone());
 sample(31/24);
 const tips=fingers.slice(5).map(centroid);
 const wrist=scene.getObjectByName('HandR').getWorldPosition(new Vector3());
 assert.ok(wrist.y>1.19);
 for(let i=0;i<tips.length;i++){
  assert.ok(tips[i].y>wrist.y+.035,'Fingers should point up during Wave');
  assert.ok(start[i+5].angleTo(fingers[i+5].quaternion)>.05,'Fingers must open');
  for(let j=0;j<i;j++)assert.ok(tips[i].distanceTo(tips[j])>.017,'Fingertips overlap');
 }
 mixer.stopAllAction();run('Walk');
 const sole=['FootL','FootR'].flatMap(name=>weighted.get(name));
 const ground=[];
 for(let i=0;i<48;i++){
  sample((i*.5+1)/24);
  let low=Infinity;
  for(const id of sole)low=Math.min(low,body.getVertexPosition(id,v).applyMatrix4(body.matrixWorld).y);
  ground.push(low);
 }
 mixer.stopAllAction();mixer.uncacheRoot(scene);
 const min=Math.min(...ground),max=Math.max(...ground);
 console.log('Kamil ground envelope',min,max);
 assert.ok(min>-.008&&max<.012,'Foot contact during Walk');
 return {digits:fingers.length,walkSamples:ground.length,groundRange:[min,max].map(v=>+v.toFixed(5))};
}
