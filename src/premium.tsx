import {followHeading} from './kamil-motion';
import {humanPose} from './kamil-face';
import React,{Suspense,useCallback,useEffect,useMemo,useRef,type ReactNode} from 'react';
import {useFrame,useLoader,useThree,createPortal} from '@react-three/fiber';
import {AnimationMixer,Mesh,SkinnedMesh,type Object3D,type AnimationAction,type Group} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {KAMIL_WAVE_TIME,isHuman,ASSETS,animationStep,faceWeights,lodFor,type Actor,type Clip,type Expression} from './rig';
import {useRenderSettings} from './scene';
import {Wearable} from './personalization-art';
import type {Look} from './progression';

type P=[number,number,number];
class AssetBoundary extends React.Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?this.props.fallback:this.props.children}
}
function Rigged({actor,url,clip,expression,motion=false,look,holdWave=false}:{actor:Actor;url:string;clip:Clip;expression:Expression;motion?:boolean;holdWave?:boolean;look?:Look}){
 const gltf=useLoader(GLTFLoader,url);
 // Share immutable geometry + material. Clone skeleton, pose and morph state per actor.
 const model=useMemo(()=>clone(gltf.scene),[gltf.scene]);
 const mixer=useMemo(()=>new AnimationMixer(model),[model]);
 const current=useRef<AnimationAction|null>(null),time=useRef(0),accumulator=useRef(0);
 const settings=useRenderSettings();const invalidate=useThree(s=>s.invalidate);
 const faceMeshes=useMemo(()=>{const meshes:Mesh[]=[];model.traverse(o=>{if(o instanceof Mesh&&o.morphTargetDictionary&&o.morphTargetInfluences)meshes.push(o)});return meshes},[model]);
 const phase=2.1;
 function updateFace(t:number,step=0){
  const form=holdWave&&expression==='Auto'?'Smile':expression;
  const w=isHuman(actor)?humanPose(actor,t,form,clip,motion):faceWeights(t,form,motion,phase);
  // Manual selections settle in about 150 ms. Directly sample blink timing.
  const blend=isHuman(actor)&&step>0&&form!=='Auto'?1-Math.exp(-22*step):1;
  for(const m of faceMeshes)for(const [name,value] of Object.entries(w)){
   const i=m.morphTargetDictionary?.[name];if(i!==undefined&&m.morphTargetInfluences){
    const previous=m.morphTargetInfluences[i];
    m.morphTargetInfluences[i]=previous+(value-previous)*blend;
   }
  }
 }
 useEffect(()=>{
  model.traverse((node:Object3D)=>{if(node instanceof Mesh){node.castShadow=settings.detail;node.receiveShadow=false;}});
  invalidate();
 },[model,settings.detail,invalidate]);
 useEffect(()=>{
  if(holdWave){
   mixer.stopAllAction();current.current=null;
   const wave=gltf.animations.find(a=>a.name==='Wave');
   if(wave){mixer.clipAction(wave).reset().play();mixer.setTime(KAMIL_WAVE_TIME)}
  }
  else if(motion){mixer.stopAllAction();current.current=null;mixer.setTime(0);model.traverse(n=>{if(n instanceof SkinnedMesh)n.pose()});}
  else{
   if(!current.current)mixer.stopAllAction();
   const nextClip=gltf.animations.find(a=>a.name===clip)||gltf.animations.find(a=>a.name==='Idle');
   if(nextClip){const next=mixer.clipAction(nextClip);if(current.current!==next){
    const prior=current.current;const fade=isHuman(actor)?.28:.16;prior?.fadeOut(fade);next.reset().setEffectiveWeight(1).play();if(prior)next.fadeIn(fade);current.current=next;
   }}
   mixer.update(0);
  }
  if(!isHuman(actor)||holdWave||motion||expression==='Auto')updateFace(time.current);
  invalidate();
 },[actor,holdWave,clip,motion,mixer,gltf.animations,expression,invalidate]);
 useEffect(()=>()=>{mixer.stopAllAction();mixer.uncacheRoot(model);const skeletons=new Set(model.getObjectsByProperty('isSkinnedMesh',true).map(n=>(n as SkinnedMesh).skeleton));skeletons.forEach(s=>s.dispose())},[mixer,model]);
 useFrame((_,delta)=>{
  if(motion||holdWave||!settings.active)return;
  const {step,remaining}=animationStep(accumulator.current,delta,settings.detail);accumulator.current=remaining;
  if(!step)return;
  mixer.update(step);time.current+=step;updateFace(time.current,step);
 });
 const chest=model.getObjectByName('Chest');
 return <><primitive object={model} dispose={null}/>{look&&chest&&createPortal(isHuman(actor)?<group scale={actor==='maryam'?.72:.76} position={actor==='maryam'?(look.accessory==='badge'?[-.012,.012,.083]:[.012,-.055,.065]):(look.accessory==='badge'?[-.012,.028,-.044]:[.01,-.008,.004])}><Wearable look={look}/></group>:<Wearable look={look}/>,chest)}</>;
}
export function PremiumActor({actor,clip='Idle',expression='Auto',motion=false,p=[0,0,0],scale=1,rotation=0,holdWave=false,fallback=null,loadingFallback,look,smoothFacing=false}:{actor:Actor;clip?:Clip;expression?:Expression;motion?:boolean;holdWave?:boolean;p?:P;scale?:number;rotation?:number;fallback?:ReactNode;loadingFallback?:ReactNode;look?:Look;smoothFacing?:boolean}){
 const {detail,active}=useRenderSettings();const group=useRef<Group>(null);const desired=useRef(rotation);desired.current=rotation;const bind=useCallback((node:Group|null)=>{group.current=node;if(node)node.rotation.y=desired.current},[]);const invalidate=useThree(s=>s.invalidate);
 const smooth=isHuman(actor)&&smoothFacing&&!motion&&active;
 useEffect(()=>{if(!smooth&&group.current){group.current.rotation.y=rotation;invalidate()}},[rotation,smooth,invalidate]);
 useFrame((_,dt)=>{if(group.current&&smooth)group.current.rotation.y=followHeading(group.current.rotation.y,rotation,dt)});
 const url=ASSETS[actor][lodFor(detail)];
 return <AssetBoundary key={actor+url.length+lodFor(detail)} fallback={fallback}><Suspense fallback={loadingFallback??fallback}><group ref={bind} position={p} scale={scale}><Rigged actor={actor} url={url} clip={clip} expression={expression} motion={motion} holdWave={holdWave} look={look}/></group></Suspense></AssetBoundary>
}
