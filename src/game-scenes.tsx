import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Ball,Block,Cylinder,Character,SceneCanvas} from './world';
import {useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {laneAt,rounds,ingredients,type Ingredient} from './game-rules';
import type {Avatar,Quality} from './visual';
import {useRenderSettings} from './scene';
import {DashStreetscape,DashLantern,LanternGlow,LanternPool,DuskBackdrop,ContactShadow,DUSK_HAZE,DASH_DUSK} from './dash-art';
import {dashAdvance,dashPace,dashNearness,dashTravel,dashClip,dashLanternZ,dashLanternScale,dashCamera,DASH_AHEAD,DASH_CATCH_Z,DASH_GATE_Z,DASH_LANTERN_Y,DASH_HOLD_MS,DASH_SEGMENT,type DashResult,type DashStatus,type DashView} from './dash-presentation';
import type {Clip} from './rig';
const lanes=[-2,0,2],LANTERN_Y=DASH_LANTERN_Y,FLIGHT=.8,SPARKS=10;
const forward=new THREE.Vector3(),flightStart=new THREE.Vector3(),flightEnd=new THREE.Vector3(),spark=new THREE.Object3D();
function Road({lane,round,elapsed,duration,status,motion,avatar,relaxed,result,view}:{lane:number;round:number;elapsed:number;duration:number;status:DashStatus;motion:boolean;avatar:Avatar;relaxed:boolean;result:DashResult|null;view:DashView}){
 const player=useRef<THREE.Group>(null),body=useRef<THREE.Group>(null),facing=useRef<THREE.Group>(null),scroll=useRef<THREE.Group>(null),sparks=useRef<THREE.InstancedMesh>(null);
 const lanterns=useRef(new Map<number,THREE.Group>());
 // Seconds since each hit lantern reached the child; -1 = scored but still on the road.
 const caught=useRef(new Map<number,number>());
 // Without animation, relaxed mode simply shows the lantern waiting near the child.
 const laneOk=lane===laneAt(round),shownElapsed=motion&&relaxed?duration-DASH_HOLD_MS:elapsed;
 const desired=dashTravel(round,shownElapsed,duration,relaxed,status);
 const travel=useRef(desired),sinceTick=useRef(0),age=useRef(Infinity),sparkAge=useRef(Infinity),lastResult=useRef<number|null>(null),lastStatus=useRef(status),sway=useRef(0);
 const [clip,setClip]=useState(()=>dashClip(status,relaxed,Infinity,motion,false)),clipRef=useRef(clip);
 const {active}=useRenderSettings();const {camera,size,invalidate}=useThree();
 const cam=dashCamera(view,size.width/Math.max(1,size.height));
 function chooseClip(next:Clip){if(clipRef.current!==next){clipRef.current=next;setClip(next)}}
 function placeStill(){
  travel.current=desired;if(scroll.current)scroll.current.position.z=0;
  if(facing.current)facing.current.rotation.y=status==='done'?0:2.96;
  if(player.current)player.current.position.x=lanes[lane+1];
  if(body.current){body.current.rotation.z=0;body.current.position.y=0}
  if(sparks.current)sparks.current.visible=false;
  // Only the current, essential cue moves in reduced motion.
  for(const [r,g] of lanterns.current){g.visible=r===round&&status!=='done';g.scale.setScalar(1);g.children[0].rotation.set(0,0,0);g.position.set(lanes[laneAt(r)+1],LANTERN_Y,Math.max(-16,dashLanternZ(r,desired,relaxed)))}
 }
 useEffect(()=>{
  if(result&&lastResult.current!==result.id){lastResult.current=result.id;if(result.hit)caught.current.set(result.id-1,-1)}
  if(!result){lastResult.current=null;age.current=sparkAge.current=Infinity;caught.current.clear()}
  if(status==='done'&&lastStatus.current!=='done')age.current=0;
  lastStatus.current=status;sinceTick.current=0;
  if(motion){chooseClip(dashClip(status,relaxed,Infinity,true));placeStill()}
  else if(!active&&player.current)player.current.position.x=lanes[lane+1];
  invalidate();
 },[result,status,relaxed,motion,lane,round,elapsed,duration,active,invalidate]);
 useEffect(()=>{if(camera instanceof THREE.PerspectiveCamera){camera.position.set(...cam.position);camera.fov=cam.fov;camera.lookAt(...cam.target);camera.updateProjectionMatrix();invalidate()}},[camera,view,size.width,size.height,motion,invalidate]);
 useFrame((_,rawDt)=>{
  if(motion){placeStill();return}
  if(!active)return;
  const dt=Math.min(Math.max(0,rawDt),.08);
  age.current+=dt;sparkAge.current+=dt;sinceTick.current+=dt;
  // Game ticks arrive every 80 ms; predict between them so the road glides.
  const playing=status==='playing';
  const goal=playing?dashTravel(round,dashAdvance(elapsed,Math.min(sinceTick.current,.12)*1000,duration,relaxed,laneOk),duration,relaxed,status):desired;
  if(desired<travel.current-1)travel.current=desired; // new game
  else travel.current=Math.max(travel.current,THREE.MathUtils.damp(travel.current,goal,16,dt));
  const moving=playing&&dashPace(elapsed,duration,relaxed,laneOk)>.25;
  sway.current+=dt;
  if(scroll.current)scroll.current.position.z=((travel.current%DASH_SEGMENT)+DASH_SEGMENT)%DASH_SEGMENT;
  for(const [r,g] of lanterns.current){
   const x=lanes[laneAt(r)+1],z=dashLanternZ(r,travel.current,relaxed);let flight=caught.current.get(r);
   if(flight===-1&&z>=DASH_CATCH_Z-.3){flight=0;if(status!=='done')age.current=0;sparkAge.current=0;if(sparks.current)sparks.current.position.set(x,LANTERN_Y,z)}
   if(flight!==undefined&&flight>=0){
    flight+=dt;caught.current.set(r,flight);
    const u=Math.min(1,flight/FLIGHT),e=u*u*(3-2*u);
    // Rise toward the score counter beyond the upper-right edge of the canvas.
    flightEnd.set(.86,1.12,.5).unproject(camera);forward.copy(flightEnd).sub(camera.position).normalize();flightEnd.copy(camera.position).addScaledVector(forward,6);
    flightStart.set(x,LANTERN_Y,DASH_CATCH_Z);g.position.lerpVectors(flightStart,flightEnd,e);g.position.y+=Math.sin(u*Math.PI)*.35;
    g.scale.setScalar(1-.72*e);g.children[0].rotation.set(0,u*5,0);g.children[2].visible=false;g.visible=u<1;
   }else{
    // Swings like a carried lamp; its light grows as it comes closer.
    const swing=sway.current*2.1+r*1.7,near=dashNearness(z);
    g.position.set(x,LANTERN_Y+Math.sin(swing*1.3)*.07,z);
    g.scale.setScalar(Math.max(.001,dashLanternScale(z)));
    g.children[0].rotation.set(Math.sin(swing*.8)*.06,Math.sin(swing*.5)*.35,Math.sin(swing)*.13);
    g.children[1].scale.setScalar(.8+near*.75);
    g.children[2].visible=true;g.children[2].scale.set(.7+near*.8,1.2+near*1.3,1);
    g.visible=z<6.5&&z>DASH_GATE_Z;
   }
  }
  if(sparks.current){
   const u=sparkAge.current/.6;sparks.current.visible=u<1;
   if(u<1){for(let i=0;i<SPARKS;i++){const a=i/SPARKS*Math.PI*2+.3,d=.25+(1-(1-u)**2)*(.75+.35*(i%3));spark.position.set(Math.cos(a)*d,Math.sin(a)*d-.35*u*u,.12*(i%2));spark.rotation.set(u*4,a,0);spark.scale.setScalar(1-u);spark.updateMatrix();sparks.current.setMatrixAt(i,spark.matrix)}sparks.current.instanceMatrix.needsUpdate=true}
  }
  chooseClip(dashClip(status,relaxed,age.current,false,moving));
  const targetX=lanes[lane+1];
  if(player.current){
   const delta=targetX-player.current.position.x;
   player.current.position.x=THREE.MathUtils.damp(player.current.position.x,targetX,13,dt);
   if(body.current){body.current.rotation.z=THREE.MathUtils.damp(body.current.rotation.z,THREE.MathUtils.clamp(-delta*.13,-.22,.22),13,dt);body.current.position.y=status!=='done'&&age.current<.46?Math.sin(age.current/.46*Math.PI)*.24:0}
  }
  if(facing.current){const yaw=status==='done'?0:clipRef.current==='Share'?2.1:2.96;facing.current.rotation.y=THREE.MathUtils.damp(facing.current.rotation.y,yaw,8,dt)}
  if(camera instanceof THREE.PerspectiveCamera){
   // Gentle lateral follow; capped displacement keeps every lane readable.
   camera.position.x=THREE.MathUtils.damp(camera.position.x,(player.current?.position.x??0)*.14,5,dt);
   camera.lookAt(camera.position.x*.48,cam.target[1],cam.target[2]);
  }
 });
 const shown:number[]=[];for(let r=Math.max(0,round-2);r<=Math.min(rounds.length-1,round+DASH_AHEAD);r++)shown.push(r);
 return <><color attach="background" args={[DUSK_HAZE]}/><fog attach="fog" args={[DUSK_HAZE,16,62]}/>
  <DuskBackdrop/><DashStreetscape scroll={scroll}/>
  {shown.map(r=><group key={r} ref={g=>{if(g)lanterns.current.set(r,g);else lanterns.current.delete(r)}} position={[lanes[laneAt(r)+1],LANTERN_Y,dashLanternZ(r,desired,relaxed)]} visible={false}>
   <group><DashLantern/></group><LanternGlow/><LanternPool y={.07-LANTERN_Y}/>
   {/* Cue stays on the road even if the model is temporarily unavailable. */}
   {r===round&&status!=='done'&&<mesh position={[0,.085-LANTERN_Y,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.5,.64,40]}/><meshBasicMaterial color="#fff0b0" transparent opacity={.92} depthWrite={false}/></mesh>}
  </group>)}
  <instancedMesh ref={sparks} args={[undefined,undefined,SPARKS]} visible={false} frustumCulled={false}><octahedronGeometry args={[.11]}/><meshBasicMaterial color="#ffe9a8" fog={false}/></instancedMesh>
  <group ref={player} position={[lanes[lane+1],.035,2.1]}><ContactShadow/><group ref={body}><group ref={facing} rotation={[0,2.96,0]}><Character avatar={avatar} clip={clip} expression={clip==='Share'||clip==='Cheer'?'Smile':'Auto'} walking={clip==='Run'} motion={motion} scale={1.25}/></group></group></group>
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
 return <SceneCanvas runner environment={DASH_DUSK} quality={quality} active={active} measureActive={status==='playing'} motion={motion} fallback={fallback}><Road lane={lane} round={round} elapsed={elapsed} duration={duration} status={status} motion={motion} avatar={avatar} relaxed={relaxed} result={result} view={view}/></SceneCanvas>;
}
export function ChefScene({quality,motion,active,fallback,plan,step}:{quality:Quality;motion:boolean;active:boolean;fallback:ReactNode;plan:Ingredient[];step:number}){
 return <SceneCanvas quality={quality} motion={motion} active={active} framing={[8.3,6.8]} fallback={fallback}><group position={[0,-.4,0]} scale={1.8}><Block p={[0,-.28,0]} s={[4,.36,3.3]} color="#d2a477" round={.1}/><Block p={[0,-.075,0]} s={[2.7,.055,2.65]} color="#a8cbb6"/><Cylinder p={[0,.025,0]} radius={1.2} h={.14} color="#fdf3d9"/><Cylinder p={[0,.105,0]} radius={1.04} h={.045} color="#f6e0b8"/><mesh rotation={[-Math.PI/2,0,0]} position={[0,.12,0]}><torusGeometry args={[1.12,.045,8,40]}/><meshStandardMaterial color="#cfae69"/></mesh>{plan.slice(0,step).map((id,i)=><Fruit key={i} id={id} motion={motion} p={[Math.cos(i*2.4)*(.30+i*.085),.28,Math.sin(i*2.4)*(.30+i*.085)]}/>)}</group></SceneCanvas>;
}
