import {useEffect,useMemo,useRef} from 'react';
import {useFrame,useLoader,useThree} from '@react-three/fiber';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Mesh,MeshStandardMaterial,Object3D,InstancedMesh,Group} from 'three';
import {useRenderSettings} from './scene';
import {lightGlow,type Mood,type VillageActivities} from './village-mood';
import type {Game} from './state';

export function VillageModel({mood,activities,motion,onPlay}:{mood:Mood;activities:VillageActivities;motion:boolean;onPlay?:(game:Game)=>void}){
 const {detail,active}=useRenderSettings(),{invalidate}=useThree();
 const g=useLoader(GLTFLoader,detail?'/models/village-detail.glb':'/models/village-eco.glb');
 const data=useMemo(()=>{
  const model=g.scene.clone(true);const materials:MeshStandardMaterial[]=[];let glow:MeshStandardMaterial|undefined;
  const time={value:0},amplitude={value:1};
  model.traverse(o=>{if(!(o instanceof Mesh))return;
   const mat=(o.material as MeshStandardMaterial).clone();o.material=mat;materials.push(mat);
   o.castShadow=detail&&o.name!=='Island'&&o.name!=='Glow';o.receiveShadow=detail;
   if(o.name==='Glow'){glow=mat;o.castShadow=false}
   if(o.name==='Canopies'&&detail){
    mat.onBeforeCompile=s=>{s.uniforms.lmwTime=time;s.uniforms.lmwAmp=amplitude;s.vertexShader='uniform float lmwTime; uniform float lmwAmp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x += lmwAmp*.032*smoothstep(.85,1.8,position.y)*sin(lmwTime*1.4+position.x*.7+position.z*.8); transformed.z += lmwAmp*.023*smoothstep(.85,1.8,position.y)*cos(lmwTime*1.2+position.z);')};
    mat.customProgramCacheKey=()=>'lmw-village-wind-v1';
   }
  });return {model,materials,glow,time,amplitude};
 },[g,detail]);
 useEffect(()=>{if(data.glow)data.glow.emissiveIntensity=lightGlow(activities,mood);data.amplitude.value=motion?0:1;invalidate()},[data,activities,mood,motion,invalidate]);
 useEffect(()=>()=>{data.materials.forEach(m=>m.dispose())},[data]);
 useFrame((_,dt)=>{if(active&&!motion)data.time.value=(data.time.value+Math.min(dt,.1))%1000});
 return <primitive object={data.model} dispose={null} onClick={onPlay?(e:{object:Object3D;stopPropagation:()=>void})=>{const game=({Kitchen:'chef',Dash:'dash',Garden:'garden'} as Record<string,Game>)[e.object.name];if(game){e.stopPropagation();onPlay(game)}}:undefined}/>;
}

export function LivingEffects({mood,activities,motion}:{mood:Mood;activities:VillageActivities;motion:boolean}){
 const {detail,active}=useRenderSettings();const drops=useRef<InstancedMesh>(null),ripples=useRef<InstancedMesh>(null),birds=useRef<Group>(null),clock=useRef(0),tmp=useMemo(()=>new Object3D(),[]);const count=detail?18:8;
 function update(t:number){
  if(drops.current){for(let i=0;i<count;i++){const u=(t*.78+i/count)%1,a=i*2.399963;tmp.position.set(Math.cos(a)*(.03+u*.33),1.19+Math.sin(u*Math.PI)*.41-u*.20,Math.sin(a)*(.03+u*.33));tmp.rotation.set(0,0,0);tmp.scale.set(.023,.035+.037*Math.sin(u*Math.PI),.023);tmp.updateMatrix();drops.current.setMatrixAt(i,tmp.matrix)}drops.current.instanceMatrix.needsUpdate=true}
  if(ripples.current){for(let i=0;i<2;i++){const u=(t*.65+i*.5)%1,r=.18+u*.66;tmp.position.set(0,.271,0);tmp.rotation.set(-Math.PI/2,0,0);tmp.scale.set(r,r,1);tmp.updateMatrix();ripples.current.setMatrixAt(i,tmp.matrix)}ripples.current.instanceMatrix.needsUpdate=true}
  if(birds.current){birds.current.children.forEach((b,i)=>{const a=t*.20+i*1.3;b.position.set(5.3*Math.cos(a),3.7+.18*Math.sin(a*2),.5+3.8*Math.sin(a));b.rotation.y=-a;const flap=motion?.15:Math.sin(t*7+i)*.43;b.children[0].rotation.z=flap;b.children[1].rotation.z=-flap})}
 }
 useFrame((_,dt)=>{if(active&&!motion)clock.current+=Math.min(dt,.1);update(motion?0:clock.current)});
 return <>
  <instancedMesh ref={drops} args={[undefined,undefined,count]} visible={activities.fountain} frustumCulled={false}><sphereGeometry args={[1,7,5]}/><meshStandardMaterial color="#b8eaf3" metalness={.08} roughness={.22} transparent opacity={.83}/></instancedMesh>
  <instancedMesh ref={ripples} args={[undefined,undefined,2]} visible={activities.fountain} frustumCulled={false}><ringGeometry args={[.97,1,28]}/><meshBasicMaterial color="#d7f9f5" transparent opacity={.4} depthWrite={false}/></instancedMesh>
  {detail&&<group ref={birds} visible={mood.night<.54&&!motion}>{[0,1].map(i=><group key={i}><mesh position={[-.10,0,0]} scale={[.14,.024,.057]}><sphereGeometry args={[1,7,4]}/><meshStandardMaterial color="#7f716b"/></mesh><mesh position={[.10,0,0]} scale={[.14,.024,.057]}><sphereGeometry args={[1,7,4]}/><meshStandardMaterial color="#7f716b"/></mesh></group>)}</group>}
  {activities.watered&&Array.from({length:6},(_,i)=><group key={i} position={[-6.1+i*.44,.46,4.28]}><mesh><sphereGeometry args={[.085,8,5]}/><meshStandardMaterial color={['#f5c354','#e795b5','#f8dec2'][i%3]} roughness={.75}/></mesh><mesh position={[0,-.12,0]}><cylinderGeometry args={[.015,.02,.24,5]}/><meshStandardMaterial color="#5a9b65"/></mesh></group>)}
 </>;
}
