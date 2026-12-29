import React,{Suspense,useLayoutEffect,useRef,type ReactNode} from 'react';
import {useLoader} from '@react-three/fiber';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three';
import {useRenderSettings} from './scene';
export const DASH_LANTERN_URL='/models/dash-lantern.glb';
type V=[number,number,number];
type Instance={p:V;s:V;c:string;ry?:number};
function Batch({instances,geometry}:{instances:Instance[];geometry:ReactNode}){
 const ref=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{
  if(!ref.current)return;const t=new THREE.Object3D(),col=new THREE.Color();
  instances.forEach((v,i)=>{t.position.set(...v.p);t.scale.set(...v.s);t.rotation.set(0,v.ry??0,0);t.updateMatrix();ref.current!.setMatrixAt(i,t.matrix);ref.current!.setColorAt(i,col.set(v.c))});
  ref.current.instanceMatrix.needsUpdate=true;if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere();
 },[instances]);
 return <instancedMesh ref={ref} args={[undefined,undefined,instances.length]} receiveShadow>{geometry}<meshStandardMaterial roughness={.82}/></instancedMesh>;
}
// Original modular miniature streetscape. The 12-unit pattern tiles continuously;
// all decor is outside the three playable lanes, and repeats without a seam.
const tiles:Instance[]=[],curbs:Instance[]=[],trunks:Instance[]=[],leaves:Instance[]=[],pots:Instance[]=[],flowers:Instance[]=[],walls:Instance[]=[],roofs:Instance[]=[],windows:Instance[]=[],stripes:Instance[]=[],posts:Instance[]=[],lights:Instance[]=[];
for(let k=0;k<6;k++){
 const z=7-k*12;
 for(let j=0;j<6;j++){
  for(let lane=-1;lane<=1;lane++){
   tiles.push({p:[lane*2,.005,z-j*2],s:[1.95,.032,1.96],c:['#ead0a3','#e2c395','#edcf9e'][(j+lane+3)%3]});
  }
  for(const side of [-1,1]){
   curbs.push({p:[side*3.25,.035,z-j*2],s:[.26,.20,1.9],c:j%2?'#bf9471':'#d6b28c'});
  }
 }
 for(const side of [-1,1]){
  const x=side*4.35;
  trunks.push({p:[x,.61,z-2.1],s:[.13,1.22,.13],c:'#9a7047'});
  leaves.push({p:[x,1.48,z-2.1],s:[.67,.65,.68],c:'#48956f'},{p:[x+.35,1.35,z-1.96],s:[.41,.42,.42],c:'#73af83'},{p:[x-.29,1.72,z-2.18],s:[.46,.46,.47],c:'#8abf87'});
  pots.push({p:[side*3.88,.22,z-4.1],s:[.33,.37,.33],c:'#c9825f'});
  flowers.push({p:[side*3.88,.55,z-4.1],s:[.24,.20,.24],c:'#77a86a'},{p:[side*3.88+.13,.70,z-4.1],s:[.11,.13,.11],c:'#f3c76d'},{p:[side*3.88-.13,.66,z-4.14],s:[.10,.12,.1],c:'#e9a9a1'});
  // Small stucco market facades and striped awnings in the far verge.
  walls.push({p:[side*6.28,1.07,z-7.7],s:[1.92,2.12,2.8],c:side<0?'#f1d5ad':'#e4c2a4'});
  roofs.push({p:[side*6.28,2.19,z-7.7],s:[2.04,.15,2.94],c:'#8b7462'});
  windows.push({p:[side*5.3,.99,z-7.7],s:[.045,1.03,1.08],c:'#397d72'});
  for(let i=0;i<5;i++)stripes.push({p:[side*5.03,1.60,z-8.8+i*.55],s:[.88,.15,.54],c:i%2?'#d58c75':'#fff2cf'});
  posts.push({p:[side*3.77,.75,z-10.3],s:[.08,1.50,.08],c:'#987858'});
  lights.push({p:[side*3.77,1.62,z-10.3],s:[.20,.25,.20],c:'#f6ce77'});
 }
}
export function DashStreetscape({scroll}:{scroll:React.RefObject<THREE.Group|null>}){
 const {detail}=useRenderSettings();
 return <>
  <mesh position={[0,-.12,-24]} receiveShadow><boxGeometry args={[6.9,.22,76]}/><meshStandardMaterial color="#e7c79d" roughness={.9}/></mesh>
  {[-1,1].map(s=><mesh key={s} position={[s*6.24,-.17,-24]} receiveShadow><boxGeometry args={[5.65,.26,76]}/><meshStandardMaterial color="#9cbe8e" roughness={1}/></mesh>)}
  <group ref={scroll}>
   <Batch instances={tiles} geometry={<boxGeometry/>}/>
   <Batch instances={curbs} geometry={<boxGeometry/>}/>
   <Batch instances={trunks} geometry={<cylinderGeometry args={[.8,1,1,8]}/>}/>
   <Batch instances={leaves} geometry={<sphereGeometry args={[1,detail?14:10,detail?10:7]}/>}/>
   <Batch instances={pots} geometry={<cylinderGeometry args={[1,.76,1,10]}/>}/>
   <Batch instances={flowers} geometry={<sphereGeometry args={[1,10,7]}/>}/>
   <Batch instances={walls} geometry={<boxGeometry/>}/>
   <Batch instances={roofs} geometry={<boxGeometry/>}/>
   <Batch instances={windows} geometry={<boxGeometry/>}/>
   <Batch instances={stripes} geometry={<boxGeometry/>}/>
   <Batch instances={posts} geometry={<cylinderGeometry args={[1,1,1,8]}/>}/>
   <Batch instances={lights} geometry={<sphereGeometry args={[1,10,8]}/>}/>
  </group>
  {/* Stable lane contrast: lines remain independent of decorative motion. */}
  {[-1,1].map(x=><mesh key={x} position={[x,.032,-25]}><boxGeometry args={[.055,.028,73]}/><meshBasicMaterial color="#fff4d8"/></mesh>)}
 </>;
}
function SimpleLantern(){return <group><mesh><cylinderGeometry args={[.28,.28,.58,8]}/><meshStandardMaterial color="#ffcf69" emissive="#b67a21" emissiveIntensity={.36}/></mesh>{[-.32,.32].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[.32,.34,.09,8]}/><meshStandardMaterial color="#a67b37" metalness={.35}/></mesh>)}</group>}
class LanternBoundary extends React.Component<{children:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true}}render(){return this.state.failed?<SimpleLantern/>:this.props.children}}
function LanternMesh(){const gltf=useLoader(GLTFLoader,DASH_LANTERN_URL);return <primitive object={gltf.scene} dispose={null}/>}
/** One collectable; use a simple geometric placeholder while GLB loads or fails. */
export function DashLantern(){return <LanternBoundary><Suspense fallback={<SimpleLantern/>}><LanternMesh/></Suspense></LanternBoundary>}
export function ContactShadow(){return <group position={[0,.034,0]} rotation={[-Math.PI/2,0,0]}>{[.49,.38,.29].map((r,i)=><mesh key={r} position={[0,0,.001*i]} scale={[1,.66,1]}><circleGeometry args={[r,32]}/><meshBasicMaterial color="#624c37" transparent opacity={.075+.015*i} depthWrite={false}/></mesh>)}</group>}
