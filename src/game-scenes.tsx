import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Ball,Block,Cylinder,Character,SceneCanvas} from './world';
import {useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {laneAt,ingredients,type Ingredient} from './game-rules';
import type {Avatar,Quality} from './visual';
import {useRenderSettings} from './scene';
import {DashStreetscape,DashLantern,ContactShadow} from './dash-art';
import {dashTravel,dashClip,dashLanternZ,dashCamera,DASH_SEGMENT,type DashResult,type DashStatus,type DashView} from './dash-presentation';
import type {Clip} from './rig';
const lanes=[-2,0,2];
function Road({lane,round,elapsed,duration,status,motion,avatar,relaxed,result,view}:{lane:number;round:number;elapsed:number;duration:number;status:DashStatus;motion:boolean;avatar:Avatar;relaxed:boolean;result:DashResult|null;view:DashView}){
 const player=useRef<THREE.Group>(null),body=useRef<THREE.Group>(null),facing=useRef<THREE.Group>(null),lantern=useRef<THREE.Group>(null),scroll=useRef<THREE.Group>(null),pickup=useRef<THREE.Group>(null);
 const target=laneAt(round),goalZ=dashLanternZ(elapsed,duration,relaxed);
 const travel=useRef(dashTravel(round,elapsed,duration,relaxed,status)),age=useRef(Infinity),lastResult=useRef<number|null>(null),lastStatus=useRef(status);
 const [clip,setClip]=useState(()=>dashClip(status,relaxed,0,motion)),clipRef=useRef(clip);
 const {active}=useRenderSettings();const {camera,size,invalidate}=useThree();
 function chooseClip(next:Clip){if(clipRef.current!==next){clipRef.current=next;setClip(next)}}
 useEffect(()=>{
  if(result&&lastResult.current!==result.id){lastResult.current=result.id;age.current=result.hit?0:Infinity}
  if(!result){lastResult.current=null;age.current=Infinity}
  if(status==='done'&&lastStatus.current!=='done')age.current=0;
  lastStatus.current=status;
  chooseClip(dashClip(status,relaxed,age.current,motion));
  if(motion){travel.current=dashTravel(round,elapsed,duration,relaxed,status);if(scroll.current)scroll.current.position.z=0;if(facing.current)facing.current.rotation.y=status==='done'?0:2.96}
  if(player.current&&(motion||!active))player.current.position.x=lanes[lane+1];
  if(lantern.current&&(motion||!active))lantern.current.position.z=goalZ;
  invalidate();
 },[result,status,relaxed,motion,lane,round,elapsed,duration,active,goalZ,invalidate]);
 const cam=dashCamera(view,size.width/Math.max(1,size.height));
 useEffect(()=>{if(camera instanceof THREE.PerspectiveCamera){camera.position.set(...cam.position);camera.fov=cam.fov;camera.lookAt(...cam.target);camera.updateProjectionMatrix();invalidate()}},[camera,view,size.width,size.height,invalidate]);
 useFrame((_,rawDt)=>{
  const dt=Math.min(Math.max(0,rawDt),.08);if(!active)return;
  const animate=!motion;
  if(animate&&status!=='paused')age.current+=dt;
  chooseClip(dashClip(status,relaxed,age.current,motion));
  const targetX=lanes[lane+1];
  if(player.current){
   const delta=targetX-player.current.position.x;
   player.current.position.x=animate?THREE.MathUtils.damp(player.current.position.x,targetX,13,dt):targetX;
   if(body.current)body.current.rotation.z=animate?THREE.MathUtils.damp(body.current.rotation.z,THREE.MathUtils.clamp(-delta*.13,-.22,.22),13,dt):0;
  }
  if(facing.current){const yaw=status==='done'?0:clipRef.current==='Share'?2.1:2.96;facing.current.rotation.y=animate?THREE.MathUtils.damp(facing.current.rotation.y,yaw,8,dt):yaw;}
  const desired=dashTravel(round,elapsed,duration,relaxed,status);
  travel.current=animate?THREE.MathUtils.damp(travel.current,desired,relaxed?5.5:13,dt):desired;
  if(scroll.current)scroll.current.position.z=motion?0:travel.current%DASH_SEGMENT;
  if(lantern.current){lantern.current.position.z=animate&&Math.abs(lantern.current.position.z-goalZ)<4?THREE.MathUtils.damp(lantern.current.position.z,goalZ,18,dt):goalZ;
   lantern.current.position.y=.81+(animate?Math.sin(travel.current*.5)*.055:0);
   lantern.current.rotation.y=animate?travel.current*.08:0;}
  if(pickup.current){const u=Math.min(1,age.current/.72);pickup.current.visible=animate&&!!result?.hit&&status!=='done'&&u<1;pickup.current.position.set(result?lanes[result.lane+1]:0,1.0+Math.sin(u*Math.PI)*.62,1.1+u*.75);pickup.current.scale.setScalar(Math.max(.05,1-u));}
  if(camera instanceof THREE.PerspectiveCamera&&animate){
   // Gentle lateral follow; capped displacement keeps every lane readable.
   camera.position.x=THREE.MathUtils.damp(camera.position.x,(player.current?.position.x??0)*.14,5,dt);
   camera.lookAt(camera.position.x*.48,cam.target[1],cam.target[2]);
  }
 });
 return <><color attach="background" args={['#d9e8d3']}/><fog attach="fog" args={['#d9e8d3',19,62]}/>
  <DashStreetscape scroll={scroll}/>
  {/* Cue is visible on the road even if the model is temporarily unavailable. */}
  <group key={round} ref={lantern} position={[lanes[target+1],.81,goalZ]} visible={status!=='done'}>
   <DashLantern/>
   <mesh position={[0,-.77,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.46,.57,40]}/><meshBasicMaterial color="#f6cc60" transparent opacity={.92} depthWrite={false}/></mesh>
  </group>
  <group ref={pickup} visible={false}><mesh><octahedronGeometry args={[.20]}/><meshStandardMaterial color="#ffe5a0" emissive="#da9a37" emissiveIntensity={.5}/></mesh></group>
  <group ref={player} position={[lanes[lane+1],.035,2.1]}><ContactShadow/><group ref={body}><group ref={facing} rotation={[0,2.96,0]}><Character avatar={avatar} clip={clip} expression={clip==='Share'||clip==='Cheer'?'Smile':'Auto'} walking={clip==='Run'} motion={motion} scale={1.15}/></group></group></group>
 </>;
}
const bananaGeometry=new THREE.TorusGeometry(.21,.073,8,24,Math.PI*.83);
function Fruit({id,p,motion}:{id:Ingredient;p:[number,number,number];motion:boolean}){
 const fruit=ingredients.find(i=>i.id===id)!;const ref=useRef<THREE.Group>(null);const progress=useRef(motion?1:0);
 useFrame((_,dt)=>{if(ref.current){progress.current=motion?1:Math.min(1,progress.current+dt*4);ref.current.position.y=p[1]+(1-progress.current)*.55;ref.current.scale.setScalar(.65+.35*progress.current)}});
 return <group ref={ref} position={p}>{id==='grape'?Array.from({length:7},(_,i)=><Ball key={i} p={[Math.cos(i*2)*.13,Math.floor(i/4)*.13,Math.sin(i*2)*.13]} s={.13} color={i%2?'#b09ad2':'#8972b3'}/>):id==='banana'?<group rotation={[-Math.PI/2,0,.45]}><mesh geometry={bananaGeometry}><meshStandardMaterial color="#f5d36a" roughness={.8}/></mesh><Ball p={[.21,0,0]} s={.047} color="#977052"/></group>:<Ball s={id==='dates'?[.15,.11,.26]:[.24,.23,.24]} color={fruit.color}/>}
 {id==='apple'&&<><Cylinder p={[0,.23,0]} radius={.025} h={.12} color="#80614b"/><Ball p={[.095,.25,0]} s={[.10,.032,.052]} color="#6b9d6c" r={[0,0,.4]}/></>}</group>
}
export function DashScene({quality,active,motion,fallback,lane,round,elapsed,duration,status,avatar,relaxed,result,view}:{quality:Quality;active:boolean;motion:boolean;fallback:ReactNode;lane:number;round:number;elapsed:number;duration:number;status:DashStatus;avatar:Avatar;relaxed:boolean;result:DashResult|null;view:DashView}){
 return <SceneCanvas runner quality={quality} active={active} measureActive={status==='playing'} motion={motion} fallback={fallback}><Road lane={lane} round={round} elapsed={elapsed} duration={duration} status={status} motion={motion} avatar={avatar} relaxed={relaxed} result={result} view={view}/></SceneCanvas>;
}
export function ChefScene({quality,motion,active,fallback,plan,step}:{quality:Quality;motion:boolean;active:boolean;fallback:ReactNode;plan:Ingredient[];step:number}){
 return <SceneCanvas quality={quality} motion={motion} active={active} framing={[8.3,6.8]} fallback={fallback}><group position={[0,-.4,0]} scale={1.8}><Block p={[0,-.28,0]} s={[4,.36,3.3]} color="#d2a477" round={.1}/><Block p={[0,-.075,0]} s={[2.7,.055,2.65]} color="#a8cbb6"/><Cylinder p={[0,.025,0]} radius={1.2} h={.14} color="#fdf3d9"/><Cylinder p={[0,.105,0]} radius={1.04} h={.045} color="#f6e0b8"/><mesh rotation={[-Math.PI/2,0,0]} position={[0,.12,0]}><torusGeometry args={[1.12,.045,8,40]}/><meshStandardMaterial color="#cfae69"/></mesh>{plan.slice(0,step).map((id,i)=><Fruit key={i} id={id} motion={motion} p={[Math.cos(i*2.4)*(.30+i*.085),.28,Math.sin(i*2.4)*(.30+i*.085)]}/>)}</group></SceneCanvas>;
}
