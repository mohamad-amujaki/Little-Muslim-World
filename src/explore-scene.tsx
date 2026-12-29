import {useRef,Suspense,type ReactNode} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Vector3} from 'three';
import {SceneCanvas} from './scene';
import {PremiumActor} from './premium';
import {cameraEase} from './device-optimization';
import {angularDifference} from './character-animation';
import {toward,type Companion} from './companion';
import {places,obstacles,distance,type Point} from './navigation';
import {VillagePersonalDecor} from './personalization-3d';
import type {Personalization} from './progression';
import type {QuestId} from './quests';
import {VillageStoryDecor} from './story-decor';
import type {Actor} from './rig';
import type {Avatar,Quality} from './visual';
import {VillageModel,LivingEffects} from './village-environment';
import type {Mood,VillageActivities} from './village-mood';
import {patrolAt} from './village-patrol';
export type Snapshot={point:Point;route:Point[];moving:boolean;facing:number;companion:Companion;greeting:number;patrolTime:number};
function LoadingWorld(){return <group><mesh position={[0,-.22,0]}><boxGeometry args={[16.4,.45,13]}/><meshStandardMaterial color="#93bd8c"/></mesh>{obstacles.map(o=><mesh key={o.id} position={[o.x,.45,o.z]}><boxGeometry args={[o.hx*2,.9,o.hz*2]}/><meshStandardMaterial color="#e4c8a2"/></mesh>)}</group>}
function FollowCamera({point,motion}:{point:Point;motion:boolean}){
 const {camera}=useThree();const current=useRef(new Vector3(point.x,0,point.z)),target=useRef(new Vector3());
 useFrame((_,dt)=>{const next=target.current.set(point.x,0,point.z);current.current.lerp(next,motion?1:cameraEase(dt));const c=current.current;camera.position.set(c.x,12.8,c.z+7.4);camera.lookAt(c.x,0,c.z);});
 return null;
}
function SimpleActor({p,actor}:{p:Point;actor:Actor}){return <group position={[p.x,.06,p.z]}><mesh position={[0,.36,0]}><capsuleGeometry args={[.20,.3,4,8]}/><meshStandardMaterial color={actor==='maryam'?'#c084ab':actor==='noor'?'#f3c667':'#4e9e8e'}/></mesh><mesh position={[0,.81,0]}><sphereGeometry args={[.23,12,10]}/><meshStandardMaterial color="#e4bb8c"/></mesh></group>}
function World({s,avatar,motion,onRoute,decorations,displayed,personalization,mood,activities}:{s:Snapshot;avatar:Avatar;motion:boolean;onRoute:(p:Point)=>void;decorations:number;displayed:QuestId[];personalization:Personalization;mood:Mood;activities:VillageActivities}){
 const friend=avatar==='zayd'?'maryam':'zayd';const npc=(id:string)=>places.find(p=>p.id===id)!;const target=s.route.at(-1);
 const patrol=patrolAt(s.patrolTime),friendPoint=patrol.point,friendNear=distance(s.point,npc('friend'))<1.8;const noorNear=distance(s.point,s.companion.point)<2.35;
 const friendYaw=friendNear?toward(friendPoint,s.point):patrol.yaw;const gazePoint=friendNear?friendPoint:noorNear?s.companion.point:null;
 return <><FollowCamera point={s.point} motion={motion}/><Suspense fallback={<LoadingWorld/>}><VillageModel mood={mood} activities={activities} motion={motion}/><LivingEffects mood={mood} activities={activities} motion={motion}/></Suspense>
 <mesh position={[0,.067,0]} rotation={[-Math.PI/2,0,0]} onClick={e=>{e.stopPropagation();onRoute({x:e.point.x,z:e.point.z})}}><planeGeometry args={[16.3,12.9]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
 {places.map(p=><group key={p.id} position={[p.x,.075,p.z]}><mesh rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.34,.44,24]}/><meshBasicMaterial color={p.id==='noor'||p.id==='friend'?'#fff5a0':'#f7f5df'} transparent opacity={.94}/></mesh></group>)}
 {target&&<mesh position={[target.x,.085,target.z]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.19,.31,20]}/><meshBasicMaterial color="#f6b52e" depthTest={false}/></mesh>}
 <PremiumActor actor={avatar} smoothFacing look={personalization.looks[avatar]} p={[s.point.x,.06,s.point.z]} scale={.73} clip={s.moving?'Walk':s.greeting>0?'Wave':'Idle'} gaze={gazePoint?angularDifference(toward(s.point,gazePoint),s.facing):undefined} rotation={s.facing} motion={motion} fallback={<SimpleActor p={s.point} actor={avatar}/>}/>
 <PremiumActor actor="noor" p={[s.companion.point.x,.20,s.companion.point.z]} scale={.93} smoothFacing rotation={s.companion.facing} clip={s.companion.mode==='greet'?'Wave':s.companion.mode==='follow'?'Walk':'Idle'} gaze={noorNear?0:undefined} motion={motion} fallback={<SimpleActor p={s.companion.point} actor="noor"/>}/>
 <PremiumActor actor={friend} p={[friendPoint.x,.06,friendPoint.z]} smoothFacing rotation={friendYaw} scale={.73} clip={friendNear?(s.greeting>0?'Wave':'Idle'):patrol.walking&&!motion?'Walk':'Idle'} gaze={friendNear?0:undefined} motion={motion} fallback={<SimpleActor p={friendPoint} actor={friend}/>}/>
 <VillageStoryDecor ids={displayed}/><VillagePersonalDecor value={personalization}/>
 {Array.from({length:decorations},(_,i)=><group key={i} position={[-6.8+i*.60,.66,5.0]}><mesh><boxGeometry args={[.18,.25,.17]}/><meshStandardMaterial color="#f5bd5c" emissive="#e7ab31" emissiveIntensity={.3}/></mesh><mesh position={[0,-.35,0]}><cylinderGeometry args={[.025,.04,.65,8]}/><meshStandardMaterial color="#936d4f"/></mesh></group>)}</>;
}
export function ExploreScene({quality,motion,active,map,mood,s,avatar,routeTo,decorations,displayed,personalization,activities}:{quality:Quality;motion:boolean;active:boolean;map:ReactNode;mood:Mood;s:Snapshot;avatar:Avatar;routeTo:(p:Point)=>void;decorations:number;displayed:QuestId[];personalization:Personalization;activities:VillageActivities}){
 return <SceneCanvas quality={quality} motion={motion} active={active} framing={[11.7,9.6]} fallback={map} environment={mood}><World s={s} avatar={avatar} motion={motion} onRoute={routeTo} decorations={decorations} displayed={displayed} personalization={personalization} mood={mood} activities={activities}/></SceneCanvas>;
}
