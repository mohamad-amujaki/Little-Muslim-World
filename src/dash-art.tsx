import React,{Suspense,useLayoutEffect,useMemo,useRef,type ReactNode} from 'react';
import {useLoader} from '@react-three/fiber';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three';
import {useRenderSettings} from './scene';
import type {Mood} from './village-mood';
export const DASH_LANTERN_URL='/models/dash-lantern.glb';
type V=[number,number,number];
type Instance={p:V;s:V;c:string;rx?:number};
type Finish='solid'|'lit'|'glow';
// Soft additive falloff without textures: white centre, black (= no light) rim.
const glowGeometry=(()=>{
 const g=new THREE.RingGeometry(0,1,32,6),p=g.attributes.position,c=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++)c.fill(Math.max(0,1-Math.hypot(p.getX(i),p.getY(i)))**2,i*3,i*3+3);
 g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;
})();
export function GlowMaterial({opacity=1,color='#fff'}:{opacity?:number;color?:string}){return <meshBasicMaterial vertexColors color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} fog={false}/>}
function Batch({instances,geometry,finish='solid',fog=true}:{instances:Instance[];geometry:ReactNode;finish?:Finish;fog?:boolean}){
 const ref=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{
  if(!ref.current)return;const t=new THREE.Object3D(),col=new THREE.Color();
  instances.forEach((v,i)=>{t.position.set(...v.p);t.scale.set(...v.s);t.rotation.set(v.rx??0,0,0);t.updateMatrix();ref.current!.setMatrixAt(i,t.matrix);ref.current!.setColorAt(i,col.set(v.c))});
  ref.current.instanceMatrix.needsUpdate=true;if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere();
 },[instances]);
 return <instancedMesh ref={ref} args={[undefined,undefined,instances.length]} receiveShadow={finish==='solid'} renderOrder={finish==='glow'?2:0}>{geometry}{finish==='solid'?<meshStandardMaterial roughness={.82}/>:finish==='lit'?<meshBasicMaterial fog={fog}/>:<GlowMaterial opacity={.8}/>}</instancedMesh>;
}
// Original modular miniature streetscape. The 12-unit pattern tiles continuously;
// all decor is outside the three playable lanes, and repeats without a seam.
const tiles:Instance[]=[],curbs:Instance[]=[],trunks:Instance[]=[],leaves:Instance[]=[],pots:Instance[]=[],flowers:Instance[]=[],walls:Instance[]=[],roofs:Instance[]=[],windows:Instance[]=[],stripes:Instance[]=[],posts:Instance[]=[],lights:Instance[]=[],halos:Instance[]=[];
for(let k=0;k<6;k++){
 const z=7-k*12;
 for(let j=0;j<6;j++){
  for(let lane=-1;lane<=1;lane++){
   tiles.push({p:[lane*2,.005,z-j*2],s:[1.95,.032,1.96],c:['#d9b795','#cfa988','#dfbd97'][(j+lane+3)%3]});
  }
  for(const side of [-1,1]){
   curbs.push({p:[side*3.25,.035,z-j*2],s:[.26,.20,1.9],c:j%2?'#a87a68':'#c29a80'});
  }
 }
 for(const side of [-1,1]){
  const x=side*4.35;
  trunks.push({p:[x,.61,z-2.1],s:[.13,1.22,.13],c:'#9a7047'});
  leaves.push({p:[x,1.48,z-2.1],s:[.67,.65,.68],c:'#35776a'},{p:[x+.35,1.35,z-1.96],s:[.41,.42,.42],c:'#4d9079'},{p:[x-.29,1.72,z-2.18],s:[.46,.46,.47],c:'#659f80'});
  pots.push({p:[side*3.88,.22,z-4.1],s:[.33,.37,.33],c:'#c9825f'});
  flowers.push({p:[side*3.88,.55,z-4.1],s:[.24,.20,.24],c:'#77a86a'},{p:[side*3.88+.13,.70,z-4.1],s:[.11,.13,.11],c:'#f3c76d'},{p:[side*3.88-.13,.66,z-4.14],s:[.10,.12,.1],c:'#e9a9a1'});
  // Small stucco market facades and striped awnings in the far verge.
  walls.push({p:[side*6.28,1.07,z-7.7],s:[1.92,2.12,2.8],c:side<0?'#dcae95':'#c99c98'});
  roofs.push({p:[side*6.28,2.19,z-7.7],s:[2.04,.15,2.94],c:'#6d5468'});
  windows.push({p:[side*5.3,.99,z-7.7],s:[.045,1.03,1.08],c:'#ffc36b'});
  for(let i=0;i<5;i++)stripes.push({p:[side*5.03,1.60,z-8.8+i*.55],s:[.88,.15,.54],c:i%2?'#d58c75':'#fff2cf'});
  posts.push({p:[side*3.77,.75,z-10.3],s:[.08,1.50,.08],c:'#987858'});
  lights.push({p:[side*3.77,1.62,z-10.3],s:[.20,.25,.20],c:'#ffe0a0'});
  halos.push({p:[side*3.77,1.62,z-10.17],s:[1.05,1.05,1],c:'#e08a35'},{p:[side*3.3,.075,z-10.3],s:[1.5,1.7,1],c:'#b8692c',rx:-Math.PI/2},{p:[side*4.9,.03,z-7.7],s:[1.1,1.7,1],c:'#99552a',rx:-Math.PI/2});
 }
}
export function DashStreetscape({scroll}:{scroll:React.RefObject<THREE.Group|null>}){
 const {detail}=useRenderSettings();
 return <>
  <mesh position={[0,-.12,-24]} receiveShadow><boxGeometry args={[6.9,.22,76]}/><meshStandardMaterial color="#c79f82" roughness={.9}/></mesh>
  {[-1,1].map(s=><mesh key={s} position={[s*6.24,-.17,-24]} receiveShadow><boxGeometry args={[5.65,.26,76]}/><meshStandardMaterial color="#5f8a78" roughness={1}/></mesh>)}
  <mesh position={[0,-.32,-20]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[150,76]}/><meshStandardMaterial color="#5f8a78" roughness={1}/></mesh>
  <group ref={scroll}>
   <Batch instances={tiles} geometry={<boxGeometry/>}/>
   <Batch instances={curbs} geometry={<boxGeometry/>}/>
   <Batch instances={trunks} geometry={<cylinderGeometry args={[.8,1,1,8]}/>}/>
   <Batch instances={leaves} geometry={<sphereGeometry args={[1,detail?14:10,detail?10:7]}/>}/>
   <Batch instances={pots} geometry={<cylinderGeometry args={[1,.76,1,10]}/>}/>
   <Batch instances={flowers} geometry={<sphereGeometry args={[1,10,7]}/>}/>
   <Batch instances={walls} geometry={<boxGeometry/>}/>
   <Batch instances={roofs} geometry={<boxGeometry/>}/>
   <Batch finish="lit" instances={windows} geometry={<boxGeometry/>}/>
   <Batch instances={stripes} geometry={<boxGeometry/>}/>
   <Batch instances={posts} geometry={<cylinderGeometry args={[1,1,1,8]}/>}/>
   <Batch finish="lit" instances={lights} geometry={<sphereGeometry args={[1,10,8]}/>}/>
   <Batch finish="glow" instances={halos} geometry={<primitive object={glowGeometry} attach="geometry"/>}/>
  </group>
  {/* Stable lane contrast: lines remain independent of decorative motion. */}
  {[-1,1].map(x=><mesh key={x} position={[x,.032,-25]}><boxGeometry args={[.055,.028,73]}/><meshBasicMaterial color="#fff4d8"/></mesh>)}
 </>;
}
// Dusk backdrop: original vector shapes, far behind play and unaffected by scroll.
export const DUSK_HAZE='#eda889';
export const DASH_DUSK:Mood={ambient:.66,hemisphere:1.15,sky:'#ffdcc4',ground:'#9a8fb0',key:'#ffd6a0',keyIntensity:2.2,keyPosition:[-5,8,8],rim:'#a9b4f2',rimIntensity:1.1,backdrop:'#8d7fae',night:.5};
const skyGeometry=(()=>{
 const rows:[number,string][]=[[-6,DUSK_HAZE],[2.5,DUSK_HAZE],[6,'#d98a94'],[10.5,'#8d6fa6'],[17,'#4f508f'],[60,'#2c3570']];
 const g=new THREE.PlaneGeometry(240,1,1,rows.length-1),p=g.attributes.position,c=new Float32Array(p.count*3),col=new THREE.Color();
 for(let i=0;i<p.count;i++){const [y,hex]=rows[rows.length-1-Math.floor(i/2)];p.setY(i,y);col.set(hex).toArray(c,i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;
})();
const crescentGeometry=(()=>{const s=new THREE.Shape();s.absarc(0,0,1,.878,Math.PI*2-.878,false);s.absarc(.42,0,.8,-1.294,1.294,true);return new THREE.ShapeGeometry(s,28)})();
const stars:Instance[]=([[-15,11.6,.09],[-11.5,9.8,.07],[-8,12.2,.1],[-4.6,10.6,.06],[-1.5,12.5,.08],[3.4,11.2,.07],[6.2,12.9,.09],[14.5,11.7,.08],[17.5,9.9,.07],[-19,10.4,.08],[-13,14.8,.09],[5,15.6,.08],[12,16.4,.09]] as V[]).map(([x,y,r])=>({p:[x,y,0],s:[r,r,1],c:'#fff1cf'}));
function MosqueSilhouette(){
 const far='#8a5f86',lit='#ffcd7d';
 return <group position={[0,-.2,2]}>
  {[-13,-9.6,9.8,13.4].map((x,i)=><mesh key={x} position={[x,i%2?1.1:1.5,-.4]}><planeGeometry args={[3.6,i%2?2.2:3]}/><meshBasicMaterial color="#b0788c" fog={false}/></mesh>)}
  <mesh position={[0,1.9,0]}><planeGeometry args={[8,3.8]}/><meshBasicMaterial color={far} fog={false}/></mesh>
  <mesh position={[0,4.3,0]} scale={[2.35,2.5,1]}><circleGeometry args={[1,36]}/><meshBasicMaterial color={far} fog={false}/></mesh>
  {[-3.1,3.1].map(x=><mesh key={x} position={[x,3.8,0]} scale={[.85,.95,1]}><circleGeometry args={[1,24]}/><meshBasicMaterial color={far} fog={false}/></mesh>)}
  <mesh position={[0,7.35,0]} rotation={[0,0,-.5]} scale={.34}><primitive object={crescentGeometry} attach="geometry"/><meshBasicMaterial color={lit} fog={false}/></mesh>
  {[-5.2,5.2].map(x=><group key={x} position={[x,0,0]}>
   <mesh position={[0,3.7,0]}><planeGeometry args={[.8,7.4]}/><meshBasicMaterial color={far} fog={false}/></mesh>
   <mesh position={[0,6.1,.02]}><planeGeometry args={[1.25,.3]}/><meshBasicMaterial color={far} fog={false}/></mesh>
   <mesh position={[0,8.15,0]}><circleGeometry args={[.82,3,Math.PI/2]}/><meshBasicMaterial color={far} fog={false}/></mesh>
   <mesh position={[0,6.7,.03]}><planeGeometry args={[.26,.5]}/><meshBasicMaterial color={lit} fog={false}/></mesh>
  </group>)}
  {[-2.9,-1.9,1.9,2.9].map(x=><mesh key={x} position={[x,2.3,.03]} scale={[.24,.55,1]}><circleGeometry args={[1,16]}/><meshBasicMaterial color={lit} fog={false}/></mesh>)}
 </group>;
}
export function DuskBackdrop(){return <group position={[0,0,-52]}>
 <mesh geometry={skyGeometry} dispose={null} renderOrder={-1}><meshBasicMaterial vertexColors fog={false} depthWrite={false}/></mesh>
 <Batch finish="lit" fog={false} instances={stars} geometry={<circleGeometry args={[1,8]}/>}/>
 <group position={[9.4,10.3,.5]}><mesh geometry={glowGeometry} scale={5} renderOrder={2} dispose={null}><GlowMaterial color="#c9925f" opacity={.45}/></mesh><mesh position={[0,0,.3]} rotation={[0,0,-.55]} scale={1.15}><primitive object={crescentGeometry} attach="geometry"/><meshBasicMaterial color="#fff0c4" fog={false}/></mesh></group>
 <MosqueSilhouette/>
</group>}
function SimpleLantern(){return <group><mesh><cylinderGeometry args={[.28,.28,.58,8]}/><meshStandardMaterial color="#ffcf69" emissive="#b67a21" emissiveIntensity={.36}/></mesh>{[-.32,.32].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[.32,.34,.09,8]}/><meshStandardMaterial color="#a67b37" metalness={.35}/></mesh>)}</group>}
class LanternBoundary extends React.Component<{children:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true}}render(){return this.state.failed?<SimpleLantern/>:this.props.children}}
// Several lanterns share one geometry/material; only the node hierarchy is cloned.
function LanternMesh(){const gltf=useLoader(GLTFLoader,DASH_LANTERN_URL),model=useMemo(()=>gltf.scene.clone(),[gltf.scene]);return <primitive object={model} dispose={null}/>}
/** One collectable; use a simple geometric placeholder while GLB loads or fails. */
export function DashLantern(){return <LanternBoundary><Suspense fallback={<SimpleLantern/>}><LanternMesh/></Suspense></LanternBoundary>}
/** Camera-facing halo; keep it outside the spinning lantern so it never turns away. */
export function LanternGlow(){return <mesh geometry={glowGeometry} position={[0,0,-.36]} scale={1.25} renderOrder={2} dispose={null}><GlowMaterial color="#d98a35" opacity={.85}/></mesh>}
/** Light that sweeps along the paving below an approaching lantern. */
export function LanternPool({y}:{y:number}){return <mesh geometry={glowGeometry} position={[0,y,0]} rotation={[-Math.PI/2,0,0]} scale={[1.25,2.1,1]} renderOrder={2} dispose={null}><GlowMaterial color="#c9782e" opacity={.8}/></mesh>}
export function ContactShadow(){return <group position={[0,.034,0]} rotation={[-Math.PI/2,0,0]}>{[.49,.38,.29].map((r,i)=><mesh key={r} position={[0,0,.001*i]} scale={[1,.66,1]}><circleGeometry args={[r,32]}/><meshBasicMaterial color="#624c37" transparent opacity={.075+.015*i} depthWrite={false}/></mesh>)}</group>}
