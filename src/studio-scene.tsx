import {useEffect,type ReactNode} from 'react';
import {SceneCanvas} from './scene';
import {PremiumActor} from './premium';
import type {StudioLighting} from './lighting';
import type {studioView,Actor,Clip,Expression} from './rig';
import type {Avatar,Quality} from './visual';
import type {Look} from './progression';
type Activity='greet'|'cheer'|'share'|'read';
const socialClips:Record<Activity,[Clip,Clip,Clip]>={greet:['Wave','Wave','Wave'],cheer:['Cheer','Cheer','Cheer'],share:['Share','Share','Wave'],read:['Read','Read','Idle']};
function Failure({onFail}:{onFail:()=>void}){useEffect(()=>{onFail()},[onFail]);return null}
export function StudioScene({lighting,quality,together,view,active,motion,fallback,setFailed,portrait,activity,looks,actor,clip,expression,angle}:{lighting:StudioLighting;quality:Quality;together:boolean;view:ReturnType<typeof studioView>;active:boolean;motion:boolean;fallback:ReactNode;setFailed:(v:boolean)=>void;portrait:boolean;activity:Activity;looks:Record<Avatar,Look>;actor:Actor;clip:Clip;expression:Expression;angle:number}){
 return <SceneCanvas studio lighting={lighting} quality={quality} framing={together?[3.65,2.28]:view.framing} active={active} motion={motion} fallback={<><Failure onFail={()=>setFailed(true)}/>{fallback}</>}>
 {(together||(!view.still&&!portrait))&&<mesh position={[0,-.045,0]} receiveShadow><cylinderGeometry args={[together?1.78:.73,together?1.83:.78,.09,36]}/><meshStandardMaterial color="#d4c89f" roughness={.83}/></mesh>}
 {together?<><PremiumActor actor="zayd" p={[-1.0,0,0]} rotation={.17} clip={socialClips[activity][0]} look={looks.zayd} motion={motion} gaze={.3} showProp fallback={<Failure onFail={()=>setFailed(true)}/>}/>
 <PremiumActor actor="maryam" p={[1.0,0,0]} rotation={-.17} clip={socialClips[activity][1]} look={looks.maryam} motion={motion} gaze={-.3} showProp fallback={<Failure onFail={()=>setFailed(true)}/>}/>
 <PremiumActor actor="noor" p={[0,.25,.14]} scale={1.04} clip={socialClips[activity][2]} motion={motion} fallback={<Failure onFail={()=>setFailed(true)}/>}/></>:<PremiumActor actor={actor} p={view.offset} holdWave={view.still} look={actor==='noor'?undefined:looks[actor]} clip={clip} expression={expression} rotation={angle*Math.PI/180} scale={actor==='noor'?1.9:1} motion={motion} fallback={<Failure onFail={()=>setFailed(true)}/>} loadingFallback={<group/>} showProp/>}
 </SceneCanvas>;
}
