// Exercise the exported GLB through the same Three loader, mixer and skinning used by the app.
import assert from 'node:assert/strict';
import {AnimationMixer,Vector3,Raycaster,Quaternion} from 'three';
export function verifyKamil(scene,animations,actor='zayd'){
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
 const head=scene.getObjectByName('Head'),neck=scene.getObjectByName('Neck');
 scene.updateMatrixWorld(true);
 const neckSpan=head.getWorldPosition(new Vector3()).distanceTo(neck.getWorldPosition(new Vector3()));
 assert.ok(neckSpan>.095&&neckSpan<.12,'Child neck joint span');
 for(const clip of animations){
  for(const tr of clip.tracks){
   if(!tr.name.endsWith('.quaternion'))continue;
   const a=tr.values, n=a.length;
   const dot=Math.abs(a[0]*a[n-4]+a[1]*a[n-3]+a[2]*a[n-2]+a[3]*a[n-1]);
   assert.ok(dot>.998,'Loop closes '+clip.name+' '+tr.name);
   for(let i=4;i<n;i+=4){
    const d=Math.abs(a[i-4]*a[i]+a[i-3]*a[i+1]+a[i-2]*a[i+2]+a[i-1]*a[i+3]);
    assert.ok(d>.97,'Abrupt keyframe '+clip.name+' '+tr.name);
   }
  }
 }
 const headRest=head.getWorldPosition(new Vector3()),qRest=head.getWorldQuaternion(new Quaternion());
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
 console.log(actor+' ground envelope',min,max);
 assert.ok(min>-.008&&max<.012,'Foot contact during Walk');
 const result={neckSpan:+neckSpan.toFixed(3),loopContinuity:true,shoulderEdges:tunicGeometry(body,actor),digits:fingers.length,walkSamples:ground.length,groundRange:[min,max].map(v=>+v.toFixed(5))};
 if(actor==='maryam'){
  const face=scene.getObjectsByProperty('isSkinnedMesh',true).find(m=>m.morphTargetDictionary);
  const ray=new Raycaster();let count=0;
  function occlusion(label='Rest'){
   scene.updateMatrixWorld(true);body.computeBoundingSphere();face.computeBoundingSphere();body.computeBoundingBox();face.computeBoundingBox();
   const q=head.getWorldQuaternion(new Quaternion()).multiply(qRest.clone().invert());
   const origin=head.getWorldPosition(new Vector3());
   const d=new Vector3(0,0,1).applyQuaternion(q);
   for(const x of [-.09,-.06,-.03,0,.03,.06,.09])for(const y of [1.37,1.42,1.47,1.52,1.57]){
    const o=new Vector3(x,y,-2).sub(headRest).applyQuaternion(q).add(origin);
    ray.set(o,d);const hits=ray.intersectObjects([face,body],false);
    assert.ok(hits.length&&hits[0].object===body,'Hijab must occlude rear face '+x+','+y+' '+label);count++;
   }
  }
  occlusion();
  for(const [name,frames] of [['Idle',[.5,1.25]],['Wave',[.5,31/24]],['Walk',[.21,.71]],['Run',[.18,.48]],['Hop',[.4,.75]],['Cheer',[.4,1]],['Share',[.7,1.2]],['Read',[1,1.7]]]){
   mixer.stopAllAction();run(name);
   for(const t of frames){sample(t);occlusion(name+' '+t)}
  }
  mixer.stopAllAction();mixer.uncacheRoot(scene);
  result.rearCoverageRays=count;
 }
 return result;
}

// A single garment island must connect each cuff to the torso. The sleeve seam
// must have exactly two incident faces with opposite edge directions.
function tunicGeometry(mesh,actor){
 const {index,attributes:{position:p}}=mesh.geometry;
 const parent=Array.from({length:p.count},(_,i)=>i);
 function find(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 const edges=new Map();
 for(let j=0;j<index.count;j+=3){
  for(let k=0;k<3;k++){
   const a=index.getX(j+k),b=index.getX(j+(k+1)%3);
   parent[find(a)]=find(b);
   const x=Math.abs((p.getX(a)+p.getX(b))*0.5),y=(p.getY(a)+p.getY(b))*0.5;
   if(x<.094||x>.285||y<1.027||y>1.207)continue;
   const key=[Math.min(a,b),Math.max(a,b)].join(':');
   const directed=edges.get(key)||[0,0];
   directed[+(a<b)]++;edges.set(key,directed);
  }
 }
 const spans=new Map();
 for(let i=0;i<p.count;i++){
  const key=find(i),a=spans.get(key)||[0,0,0];
  a[0]=Math.min(a[0],p.getX(i));a[1]=Math.max(a[1],p.getX(i));a[2]=Math.max(a[2],p.getY(i));
  spans.set(key,a);
 }
 const garment=[...spans.entries()].find(([, [l,r,h]])=>l<-.31&&r>.31&&h>1.21);
 assert.ok(garment,'Both sleeves must join the trunk');
 const checked=[...edges.entries()].filter(([key])=>actor!=='maryam'||find(Number(key.split(':')[0]))===garment[0]);
 assert.ok(checked.length>100);
 for(const [key,[a,b]] of checked)assert.ok(a===1&&b===1,'Open or reversed shoulder edge '+key);
 return checked.length;
}
