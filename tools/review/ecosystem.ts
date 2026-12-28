// Silent review video: CPU skinning of three real Eco GLBs and their authored clips.
import {readFileSync,writeSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {AnimationMixer,Vector3,SkinnedMesh} from 'three';
import {humanPose,noorPose,channels} from '../../src/kamil-face';
import type {Actor,Clip} from '../../src/rig';
const actors=['zayd','maryam','noor'] as const;
const models=await Promise.all(actors.map(async actor=>{
 const b=readFileSync('public/models/'+actor+'-eco.glb');
 const {scene,animations}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const mixer=new AnimationMixer(scene),actions=new Map(animations.map(c=>[c.name,mixer.clipAction(c).play().setEffectiveWeight(0)]));
 const meshes=scene.getObjectsByProperty('isSkinnedMesh',true) as SkinnedMesh[];
 return {actor,scene,actions,mixer,meshes,face:meshes.find(m=>m.morphTargetDictionary)!};
}));
const meshes=models.flatMap(a=>a.meshes),total=meshes.reduce((v,m)=>v+m.geometry.attributes.position.count,0),count=meshes.reduce((v,m)=>v+m.geometry.index!.count,0);
const indices=new Uint32Array(count),colours=new Float32Array(total*3),positions=new Float32Array(total*3);let first=0,ind=0;
for(const m of meshes){const c=m.geometry.attributes.color;for(let i=0;i<c.count;i++)colours.set([c.getX(i),c.getY(i),c.getZ(i)],(i+first)*3);for(const i of m.geometry.index!.array)indices[ind++]=i+first;first+=c.count}
function send(source:Uint32Array|Float32Array){const b=Buffer.from(source.buffer);for(let i=0;i<b.length;)i+=writeSync(1,b,i,b.length-i)}
send(new Uint32Array([total,count]));send(indices);send(colours);
const clamp=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>.5-.5*Math.cos(Math.PI*clamp(x));
const pos=new Vector3();
const schedule:[number,number,Clip,Clip,Clip][]=[
 [1.0,3.60,'Wave','Wave','Wave'],[4.0,6.0,'Cheer','Cheer','Cheer'],[6.4,8.25,'Hop','Hop','Hop'],[8.60,11.4,'Share','Read','Idle']
];
for(let frame=0;frame<288;frame++){
 const t=frame/24;let offset=0;const cameraScale=3.40+.40*ease((t-3.65)/.6)*ease((6.15-t)/.6);
 for(let a=0;a<models.length;a++){
  const m=models[a],isNoor=m.actor==='noor';let clip:Clip='Idle',weight=0,u=t;
  for(const cue of schedule){const [start,end]=cue;if(t>=start&&t<=end){clip=cue[2+a] as Clip;weight=ease((t-start)/.25)*ease((end-t)/.25);u=t-start;break}}
  for(const [name,action] of m.actions){action.setEffectiveWeight(name===clip?clip==='Idle'?1:weight:name==='Idle'?1-weight:0);action.time=(name===clip?u:t)%action.getClip().duration}
  m.mixer.update(0);
  const w=isNoor?noorPose(t,'Auto',clip,false):humanPose(m.actor as 'zayd'|'maryam',t,'Auto',clip,false);
  for(const name of channels)m.face.morphTargetInfluences![m.face.morphTargetDictionary![name]]=w[name];
  m.scene.updateMatrixWorld(true);
  const x=a===0?-1.0:a===1?1.0:0,scale=isNoor?1.02:1,height=isNoor?.37:0,yaw=.08*Math.sin(t*.55)+(a===0?.14:a===1?-.14:0);
  for(const mesh of m.meshes)for(let i=0;i<mesh.geometry.attributes.position.count;i++){
   mesh.getVertexPosition(i,pos).applyMatrix4(mesh.matrixWorld);
   const z=pos.z*Math.cos(yaw)-pos.x*Math.sin(yaw);
   positions[offset++]=(scale*(pos.x*Math.cos(yaw)+pos.z*Math.sin(yaw))+x)/cameraScale;
   positions[offset++]=(pos.y*scale+height-.89)/cameraScale;
   positions[offset++]=(z*scale+(isNoor?.14:0))/cameraScale;
  }
 }
 send(positions);
}
