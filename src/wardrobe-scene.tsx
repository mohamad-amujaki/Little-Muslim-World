import {useEffect,type ReactNode} from 'react';
import {SceneCanvas} from './scene';
import {PremiumActor} from './premium';
import type {Avatar,Quality} from './visual';
import type {Look} from './progression';
function WardrobeFailure({onFail}:{onFail:()=>void}){useEffect(()=>{onFail()},[onFail]);return null}
export function WardrobeScene({quality,motion,active,fallback,avatar,look,setFailed}:{quality:Quality;motion:boolean;active:boolean;fallback:ReactNode;avatar:Avatar;look:Look;setFailed:(v:boolean)=>void}){
 return <SceneCanvas studio quality={quality} motion={motion} active={active} framing={[2.5,2.22]} fallback={fallback}><mesh position={[0,-.045,0]}><cylinderGeometry args={[.73,.78,.09,32]}/><meshStandardMaterial color="#d8cda8"/></mesh><PremiumActor actor={avatar} look={look} motion={motion} rotation={-.1} fallback={<WardrobeFailure onFail={()=>setFailed(true)}/>} loadingFallback={<group/>}/></SceneCanvas>;
}
