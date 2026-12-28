// Offline review. CPU sampling of the actual Three.js skinned meshes and the game expression controller.
import {readFileSync,writeSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {AnimationMixer,Vector3,SkinnedMesh} from 'three';
import {humanPose,channels} from '../../src/kamil-face';
const actor=process.argv[2]==='maryam'?'maryam':'zayd';
const bytes=readFileSync('public/models/'+actor+'-detail.glb');
const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
const mixer=new AnimationMixer(scene);
const idle=mixer.clipAction(animations.find(c=>c.name==='Idle')!).play();
const wave=mixer.clipAction(animations.find(c=>c.name==='Wave')!).play();
const walk=mixer.clipAction(animations.find(c=>c.name==='Walk')!).play();
const meshes=scene.getObjectsByProperty('isSkinnedMesh',true) as SkinnedMesh[];
const face=meshes.find(m=>m.morphTargetDictionary)!;
const total=meshes.reduce((v,m)=>v+m.geometry.attributes.position.count,0);
const count=meshes.reduce((v,m)=>v+m.geometry.index!.count,0);
const indices=new Uint32Array(count);
const colours=new Float32Array(total*3);
const positions=new Float32Array(total*3);
let first=0,ind=0;
for(const m of meshes){
 const c=m.geometry.attributes.color;
 for(let i=0;i<c.count;i++)colours.set([c.getX(i),c.getY(i),c.getZ(i)],(i+first)*3);
 for(const i of m.geometry.index!.array)indices[ind++]=i+first;
 first+=c.count;
}
function send(source:Uint32Array|Float32Array){
 const b=Buffer.from(source.buffer);
 for(let i=0;i<b.length;){i+=writeSync(1,b,i,b.length-i)}
}
send(new Uint32Array([total,count]));send(indices);send(colours);
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>.5-.5*Math.cos(Math.PI*clamp(x));
const pos=new Vector3();
for(let frame=0;frame<356;frame++){
 const t=frame/24;
 const walking=ease((t-10.65)/.55)*(1-ease((t-14.25)/.55));
 const waving=ease((t-6.04)/.48)*(1-ease((t-8.62)/.55));
 const widen=ease((t-5.16)/1.48)*(1-ease((t-8.75)/1.91));
 const full=ease((t-10.1)/1.2);
 const weights=humanPose(actor,t,'Auto',walking>.5?'Walk':waving>.5?'Wave':'Idle',false);
 idle.setEffectiveWeight((1-waving)*(1-walking));wave.setEffectiveWeight(waving*(1-walking));walk.setEffectiveWeight(walking);walk.time=t%walk.getClip().duration;
 idle.time=t%idle.getClip().duration;wave.time=clamp((t-6.36)/2.56)*2.53;
 mixer.update(0);
 for(const name of channels)face.morphTargetInfluences![face.morphTargetDictionary![name]]=weights[name];
 scene.updateMatrixWorld(true);
 const yaw=.18*Math.sin(t*.81)+.035+full*.35;
 let offset=0;
 for(const m of meshes){
  const n=m.geometry.attributes.position.count;
  for(let i=0;i<n;i++){
   m.getVertexPosition(i,pos).applyMatrix4(m.matrixWorld);
   const x=pos.x*Math.cos(yaw)+pos.z*Math.sin(yaw);
   const z=pos.z*Math.cos(yaw)-pos.x*Math.sin(yaw);
   const scale=.63+.69*widen+1.32*full;
   positions[offset++]=(x+.056*widen)/scale;
   positions[offset++]=(pos.y-1.406+.237*widen+.58*full)/scale;
   positions[offset++]=z/scale;
  }
 }
 send(positions);
}
