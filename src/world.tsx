import {cinematicEase} from './device-optimization';
import {useGame} from './state';
import {useFrame} from '@react-three/fiber';
import {Suspense,useRef,type ReactNode,type ComponentProps} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import type {Game} from './state';
import type {Avatar,Quality} from './visual';
import {SceneCanvas,useRenderSettings} from './scene';
import {PremiumActor} from './premium';
import {clipFor} from './rig';
import {VillageModel,LivingEffects} from './village-environment';
import {dayMood,initialActivities} from './village-mood';
export {SceneCanvas};
type P=[number,number,number];
const cream='#fff0d8',gold='#e7ae54',wood='#97684e',teal='#398e82';
const sphere=new THREE.SphereGeometry(1,16,12);
const materials=new Map<string,THREE.MeshStandardMaterial>();
const geometries=new Map<string,THREE.BufferGeometry>();
function material(color:string,glow=false){
 const key=color+glow;let m=materials.get(key);if(!m){m=new THREE.MeshStandardMaterial({color,roughness:.76,emissive:glow?color:'#000',emissiveIntensity:glow?.36:0});materials.set(key,m)}return m;
}
function geometry(key:string,create:()=>THREE.BufferGeometry){let g=geometries.get(key);if(!g){g=create();geometries.set(key,g)}return g}
export function Ball({p=[0,0,0],s=1,color='#fff',r=[0,0,0],shadow=true}:{p?:P;s?:number|P;color?:string;r?:P;shadow?:boolean}){
 return <mesh position={p} scale={s} rotation={r} geometry={sphere} material={material(color)} castShadow={shadow} receiveShadow={shadow} dispose={null}/>;
}
export function Block({p=[0,0,0],s=[1,1,1],color='#fff',r=[0,0,0],round=.045,glow=false,shadow=true}:{p?:P;s?:P;color?:string;r?:P;round?:number;glow?:boolean;shadow?:boolean}){
 const g=geometry('box:'+s.join(',')+':'+round,()=>new RoundedBoxGeometry(...s,1,Math.min(round,...s.map(n=>n*.35))));
 return <mesh position={p} rotation={r} geometry={g} material={material(color,glow)} castShadow={shadow} receiveShadow={shadow} dispose={null}/>;
}
export function Cylinder({p=[0,0,0],radius=.5,bottom=radius,h=1,color='#fff',sides=24,r=[0,0,0]}:{p?:P;radius?:number;bottom?:number;h?:number;color?:string;sides?:number;r?:P}){
 return <mesh position={p} rotation={r} geometry={geometry('cyl:'+ [radius,bottom,h,sides],()=>new THREE.CylinderGeometry(radius,bottom,h,sides))} material={material(color)} castShadow receiveShadow dispose={null}/>;
}
function Ring({p,radius,tube,color}:{p:P;radius:number;tube:number;color:string}){return <mesh position={p} rotation={[-Math.PI/2,0,0]} geometry={geometry('ring:'+radius+','+tube,()=>new THREE.TorusGeometry(radius,tube,6,32))} material={material(color)} dispose={null}/>}
function Arch({p,width=.5,height=.7,color=teal}:{p:P;width?:number;height?:number;color?:string}){
 const g=geometry('arch:'+width+','+height,()=>{const s=new THREE.Shape();const x=width/2;s.moveTo(-x,0);s.lineTo(-x,height-x);s.absarc(0,height-x,x,Math.PI,0,true);s.lineTo(x,0);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:.055,bevelEnabled:true,bevelThickness:.016,bevelSize:.016,bevelSegments:1,curveSegments:9,steps:1})});
 return <mesh position={p} geometry={g} material={material(color)} castShadow dispose={null}/>;
}
export function Tree({p,s=1,variant=0}:{p:P;s?:number;variant?:number}){return <group position={p} scale={s}><Cylinder p={[0,.48,0]} radius={.09} bottom={.16} h={.96} color={wood}/><Ball p={[0,1.19,0]} s={[.52,.69,.5]} color={variant?'#a9c578':'#4b9874'}/><Ball p={[-.31,1.02,.02]} s={[.38,.44,.39]} color={variant?'#bcd493':'#70b589'}/><Ball p={[.29,1.16,.13]} s={[.38,.46,.39]} color={variant?'#98b974':'#87c6a2'}/><Ball p={[.06,1.49,-.14]} s={[.38,.35,.36]} color="#a5d4a0"/></group>}
export function Lantern({p,small=false}:{p:P;small?:boolean}){return <group position={p} scale={small?.62:1}><Cylinder p={[0,.53,0]} radius={.045} h={1.06} color={wood}/><Block p={[.12,1.02,0]} s={[.29,.07,.07]} color={wood}/><group position={[.26,.83,0]}><Block s={[.18,.3,.18]} color="#ffcf71" glow/><Block p={[0,.18,0]} s={[.26,.065,.26]} color="#ad7948"/><Block p={[0,-.18,0]} s={[.25,.065,.25]} color="#ad7948"/><Cylinder p={[0,.24,0]} radius={.03} bottom={.15} h={.13} color={gold} sides={4}/>{[-.1,.1].map(x=>[-.1,.1].map(z=><Block key={x+','+z} p={[x,0,z]} s={[.028,.33,.028]} color="#93684b" shadow={false}/>))}</group></group>}
function Flower({p,color='#f2aa9a'}:{p:P;color?:string}){return <group position={p}><Cylinder p={[0,.1,0]} radius={.021} h={.2} color="#428b65" sides={8}/><Ball p={[.07,.1,0]} s={[.1,.035,.045]} r={[0,0,.2]} color="#6ba66b" shadow={false}/><Ball p={[0,.23,0]} s={[.1,.085,.1]} color={color} shadow={false}/><Ball p={[0,.275,0]} s={.039} color="#ffe3a1" shadow={false}/></group>}
function Window({x,y,z}:{x:number;y:number;z:number}){return <group position={[x,y,z]}><Arch p={[0,-.22,0]} width={.44} height={.53} color="#c99d78"/><Arch p={[0,-.17,.05]} width={.33} height={.42} color="#ffe5a0"/><Block p={[0,.02,.125]} s={[.035,.37,.03]} color={wood} shadow={false}/><Block p={[0,-.02,.125]} s={[.32,.035,.03]} color={wood} shadow={false}/><Block p={[0,-.24,.07]} s={[.49,.07,.21]} color={cream}/></group>}
function Roof({color}:{color:string}){return <group position={[0,1.43,0]}>{[-1,1].map(n=><group key={n} position={[n*.49,.04,0]} rotation={[0,0,-n*.48]}><Block s={[1.16,.13,2.12]} color={color} round={.08}/>{[-.35,0,.35].map(x=><Block key={x} p={[x,.085,0]} s={[.035,.055,2.08]} color={color}/>)}</group>)}<Block p={[0,.35,0]} s={[.14,.13,2.18]} color={color}/></group>}
function House({p,color,roof,children,onClick}:{p:P;color:string;roof:string;children?:ReactNode;onClick?:()=>void}){return <group position={p} onClick={e=>{e.stopPropagation();onClick?.()}}><Block p={[0,.06,0]} s={[1.86,.16,1.91]} color="#d5b68d"/><Block p={[0,.7,0]} s={[1.72,1.32,1.69]} color={color} round={.075}/><Roof color={roof}/><Arch p={[0,.12,.855]} width={.65} height={.95} color="#f7e2bd"/><Arch p={[0,.14,.92]} width={.47} height={.81} color={wood}/><Ball p={[.12,.46,1]} s={.035} color={gold}/><Window x={-.56} y={.79} z={.865}/><Window x={.56} y={.79} z={.865}/><Block p={[0,.13,1.02]} s={[.8,.12,.38]} color="#d6b590"/>{children}</group>}
function Mosque(){return <group position={[0,.04,-2.75]}><Block p={[0,.1,0]} s={[2.58,.21,1.98]} color="#d2b692"/><Block p={[0,.8,0]} s={[2.24,1.48,1.64]} color={cream}/><Block p={[0,1.48,0]} s={[2.38,.16,1.76]} color="#dab684"/><Cylinder p={[0,1.63,0]} radius={.92} h={.19} color="#efcf93"/><Ball p={[0,1.75,0]} s={[.88,.84,.88]} color={teal}/><Ring p={[0,1.69,0]} radius={.88} tube={.035} color={gold}/><Cylinder p={[0,2.61,0]} radius={.04} h={.25} color={gold}/><Ball p={[0,2.77,0]} s={.10} color={gold}/><Arch p={[0,.12,.845]} width={.83} height={1.18} color="#c7aa74"/><Arch p={[0,.15,.91]} width={.64} height={1.02} color="#397b77"/>{[-.78,.78].map(x=><group key={x}><Arch p={[x,.47,.85]} width={.33} height={.65} color="#c4a675"/><Arch p={[x,.51,.92]} width={.23} height={.52} color="#91bdb2"/></group>)}{[-1.35,1.35].map(x=><group key={x} position={[x,0,-.16]}><Cylinder p={[0,1.04,0]} radius={.17} bottom={.23} h={1.97} color={cream}/><Cylinder p={[0,1.89,0]} radius={.29} h={.12} color="#c8a370"/><Cylinder p={[0,2.11,0]} radius={.18} h={.34} color={cream}/><Ball p={[0,2.4,0]} s={[.24,.32,.24]} color={teal}/><Ball p={[0,2.75,0]} s={.065} color={gold}/></group>)}</group>}
const faces={zayd:{skin:'#bb815b',tunic:'#348f86',pants:'#e8d2ad',head:'#fff1d8'},maryam:{skin:'#a97150',tunic:'#d491a8',pants:'#a89bbd',head:'#9486b7'}};
function ProceduralCharacter({p=[0,0,0],avatar='zayd',scale=1,motion=false,walking=false,wave=false,rotation=0}:{p?:P;avatar?:Avatar;scale?:number;motion?:boolean;walking?:boolean;wave?:boolean;rotation?:number}){
 const torso=useRef<THREE.Group>(null),left=useRef<THREE.Group>(null),right=useRef<THREE.Group>(null),leg1=useRef<THREE.Group>(null),leg2=useRef<THREE.Group>(null),head=useRef<THREE.Group>(null);const c=faces[avatar];
 useFrame(({clock})=>{if(!torso.current||!left.current||!right.current||!leg1.current||!leg2.current||!head.current)return;const t=clock.elapsedTime;const stride=motion?0:walking?Math.sin(t*9)*.48:0;torso.current.position.y=motion?0:walking?Math.abs(Math.sin(t*9))*.045:Math.sin(t*2)*.02;left.current.rotation.x=stride;right.current.rotation.x=-stride;right.current.rotation.z=motion?0:wave?.9+.18*Math.sin(t*5):0;leg1.current.rotation.x=-stride;leg2.current.rotation.x=stride;head.current.rotation.y=motion||walking?0:Math.sin(t*.8)*.09;});
 return <group position={p} rotation={[0,rotation,0]} scale={scale}><group ref={torso}>
 <Ball p={[0,.64,0]} s={[.28,.34,.23]} color={c.tunic}/><Block p={[0,.49,0]} s={[.48,.21,.38]} color={c.tunic} round={.09}/><Block p={[0,.81,.206]} s={[.07,.23,.035]} color="#e6ca9e"/><Ball p={[0,.92,0]} s={[.12,.11,.12]} color={c.skin}/>
 <group ref={head} position={[0,1.15,0]}>
 {avatar==='maryam'?<Ball p={[0,-.035,-.052]} s={[.36,.37,.3]} color={c.head}/>:<Ball p={[0,.16,-.035]} s={[.31,.19,.29]} color="#4c3b32"/>}
 <Ball p={[0,0,.035]} s={[.294,.28,.252]} color={c.skin}/>
 {avatar==='zayd'?<><Cylinder p={[0,.219,0]} radius={.284} bottom={.31} h={.13} color={c.head}/><Ball p={[0,.27,0]} s={[.28,.07,.28]} color={c.head}/><Ring p={[0,.17,0]} radius={.297} tube={.018} color="#dbbd8d"/></>:<><Ball p={[0,.23,-.012]} s={[.31,.13,.285]} color={c.head}/><Ball p={[0,-.24,.03]} s={[.31,.16,.24]} color={c.head}/></>}
 {[-1,1].map(n=><group key={n} position={[n*.105,.035,.263]}><Ball s={[.046,.058,.024]} color="#3c302d"/><Ball p={[-.009,.017,.021]} s={.013} color="#fff" shadow={false}/><Ball p={[0,.094,-.01]} s={[.052,.014,.019]} color="#584033"/><Ball p={[n*.05,-.075,-.009]} s={[.052,.029,.014]} color="#d38e80" shadow={false}/></group>)}
 <Ball p={[0,-.045,.287]} s={[.043,.036,.04]} color={c.skin}/><Ball p={[0,-.105,.273]} s={[.063,.025,.018]} color="#75423b"/><Ball p={[0,-.098,.29]} s={[.042,.008,.005]} color="#f9e8d8" shadow={false}/>
 </group>
 {[-1,1].map(n=><group key={n} ref={n<0?left:right} position={[n*.26,.81,0]} rotation={[0,0,n*.13]}><Ball p={[n*.035,-.1,0]} s={[.087,.18,.09]} color={c.tunic}/><Ball p={[n*.035,-.255,.015]} s={[.073,.077,.071]} color={c.skin}/></group>)}
 {[-1,1].map(n=><group key={n} ref={n<0?leg1:leg2} position={[n*.115,.43,0]}><Ball p={[0,-.14,0]} s={[.105,.20,.115]} color={c.pants}/><Ball p={[0,-.35,.055]} s={[.13,.079,.20]} color="#634d42"/></group>)}
 </group></group>
}
export function Character(props:ComponentProps<typeof ProceduralCharacter>&{clip?:import("./rig").Clip;expression?:import("./rig").Expression}){
 const {avatar='zayd',p=[0,0,0],scale=1,rotation=0,motion=false,walking=false,wave=false}=props;
 const look=useGame(s=>s.personalization.looks[avatar]);
 return <PremiumActor actor={avatar} look={look} p={p} scale={scale*.93} rotation={rotation} clip={props.clip??clipFor(walking,wave)} expression={props.expression} motion={motion} fallback={<ProceduralCharacter {...props}/>}/>;
}
const starShape=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2-i*Math.PI/5,r=i%2?.15:.31;const x=Math.cos(a)*r,y=Math.sin(a)*r;i===0?starShape.moveTo(x,y):starShape.lineTo(x,y)}starShape.closePath();
const starGeometry=new THREE.ExtrudeGeometry(starShape,{depth:.08,bevelEnabled:true,bevelSegments:2,bevelThickness:.035,bevelSize:.027,steps:1,curveSegments:1});
function ProceduralNoor({p,motion}:{p:P;motion:boolean}){const ref=useRef<THREE.Group>(null);useFrame(({clock})=>{if(ref.current)ref.current.position.y=p[1]+(motion?0:Math.sin(clock.elapsedTime*2)*.09)});return <group position={p} ref={ref} rotation={[0,.2,-.12]}><mesh geometry={starGeometry} material={material('#f8c75c',true)} dispose={null}/>{[-.07,.07].map(x=><Ball key={x} p={[x,.02,.115]} s={[.024,.034,.012]} color="#6c4d35"/>)}<Ball p={[0,-.06,.115]} s={[.038,.014,.012]} color="#935936"/></group>}
function Noor({p,motion}:{p:P;motion:boolean}){return <PremiumActor actor="noor" p={[p[0],p[1]-.32,p[2]]} rotation={.2} motion={motion} fallback={<ProceduralNoor p={p} motion={motion}/>}/> }
function Fountain({motion}:{motion:boolean}){const drops=useRef<THREE.Group>(null);useFrame(({clock})=>{if(drops.current&&!motion)drops.current.children.forEach((child,i)=>{const t=(clock.elapsedTime*.8+i/6)%1;child.position.set(Math.cos(i*1.05)*t*.4,.49+Math.sin(t*Math.PI)*.46,Math.sin(i*1.05)*t*.4)})});return <group position={[0,.07,.5]}><Cylinder radius={1.03} h={.12} color="#dfc49c"/><Cylinder p={[0,.16,0]} radius={.69} h={.25} color="#eed8b3"/><Cylinder p={[0,.30,0]} radius={.6} h={.065} color="#80c3c4"/><Ring p={[0,.33,0]} radius={.65} tube={.055} color={cream}/><Cylinder p={[0,.44,0]} radius={.105} bottom={.18} h={.3} color={cream}/><Cylinder p={[0,.61,0]} radius={.28} bottom={.17} h={.09} color="#e2c7a0"/><Cylinder p={[0,.67,0]} radius={.22} h={.04} color="#86d2d3"/><group ref={drops}>{Array.from({length:6},(_,i)=><Ball key={i} p={[Math.cos(i)*.26,.71,Math.sin(i)*.26]} s={[.035,.064,.035]} color="#b8ebed" shadow={false}/>)}</group></group>}
function Path({p,s}:{p:P;s:P}){return <Block p={p} s={s} color="#e6caa0" round={.09}/>}
function Fence({p,rotation=0}:{p:P;rotation?:number}){return <group position={p} rotation={[0,rotation,0]}>{[-.65,0,.65].map(x=><Block key={x} p={[x,.22,0]} s={[.085,.44,.085]} color="#c19a6c"/>)}{[.15,.34].map(y=><Block key={y} p={[0,y,0]} s={[1.43,.065,.07]} color="#e8c9a0"/>)}</group>}
function VillageContent({onPlay,decorations,motion,avatar}:{onPlay?:(game:Game)=>void;decorations:number;motion:boolean;avatar:Avatar}){
 const {detail}=useRenderSettings();const clouds=useRef<THREE.Group>(null);useFrame(({clock})=>{if(clouds.current&&!motion)clouds.current.position.y=Math.sin(clock.elapsedTime*.5)*.09});
 return <group position={[0,-.48,0]}>
 <Cylinder p={[0,-.66,0]} radius={4.96} bottom={4.46} h={.63} color="#ad815b" sides={64}/><Cylinder p={[0,-.35,0]} radius={5.08} bottom={4.96} h={.18} color="#cfab7b" sides={64}/><Cylinder p={[0,-.18,0]} radius={5.12} h={.22} color="#abc78b" sides={64}/><Cylinder p={[0,-.035,0]} radius={5.06} h={.13} color="#85b88b" sides={64}/>
 <Path p={[0,.055,0]} s={[.94,.08,8.95]}/><Path p={[0,.057,.5]} s={[8.45,.08,.95]}/>
 {Array.from({length:13},(_,i)=><Block key={i} p={[0,.105,-4.35+i*.67]} s={[.55,.021,.32]} round={.04} color={i%2?'#eddbb7':'#d6b78c'} shadow={false}/>)}
 <Fountain motion={motion}/><Mosque/>
 <House p={[-2.8,.04,-1.4]} color="#efc3a3" roof="#ce8270" onClick={onPlay?()=>onPlay('chef'):undefined}>
 <Block p={[0,.98,1.22]} s={[1.85,.1,.74]} r={[.17,0,0]} color="#f1c981"/>{[-.55,-.18,.18,.55].map((x,i)=><Block key={x} p={[x,.88,1.54]} s={[.34,.18,.045]} color={i%2?'#fff0cb':'#d88e77'}/>)}<Block p={[0,.48,1.27]} s={[1.78,.12,.55]} color="#e8c19a"/>{[-.55,0,.55].map((x,i)=><group key={x} position={[x,.6,1.31]}><Cylinder radius={.2} bottom={.16} h={.12} color={wood}/>{[-.08,.08].map(dx=><Ball key={dx} p={[dx,.11,0]} s={.1} color={['#c98551','#ecb95d','#b46a55'][i]}/>)}</group>)}</House>
 <House p={[2.74,.04,-1.37]} color="#e2dfcc" roof="#9a8bbd" onClick={onPlay?()=>onPlay('dash'):undefined}><Block p={[0,.11,1.25]} s={[1.77,.13,.65]} color="#c2bf9a"/>{[-.65,.65].map(x=><group key={x} position={[x,.16,1.35]}><Cylinder p={[0,.13,0]} radius={.15} bottom={.12} h={.26} color="#c08f69"/><Flower p={[0,.29,0]} color="#f0c56e"/></group>)}</House>
 <House p={[2.72,.04,2.42]} color="#f3dfb8" roof="#73a69d"/>
 <group position={[-2.69,.08,2.4]} onClick={e=>{e.stopPropagation();onPlay?.('garden')}}><Cylinder radius={1.25} h={.13} color="#cbb18b"/><Cylinder p={[0,.085,0]} radius={1.11} h={.07} color="#92775c"/>{Array.from({length:detail?10:6},(_,i)=><Flower key={i} p={[Math.cos(i*2*Math.PI/(detail?10:6))*.85,.13,Math.sin(i*2*Math.PI/(detail?10:6))*.85]} color={['#f4c773','#efa4ad','#e7cfec'][i%3]}/>)}<Tree p={[0,.13,0]} s={.78}/><Fence p={[0,.08,.99]}/><Fence p={[-1,.08,0]} rotation={Math.PI/2}/></group>
 <Character p={[.98,.12,2.43]} avatar={avatar} scale={.96} motion={motion} wave rotation={.26}/><Character p={[-1.59,.12,.9]} avatar={avatar==='zayd'?'maryam':'zayd'} motion={motion} scale={.83} rotation={.48}/><Noor p={[1.7,1.8,2.36]} motion={motion}/>
 {([[-4.02,.04,-2.52],[3.9,.04,-2.55],[-4.07,.04,1.12],[4.07,.04,1.14],[-1.65,.04,-4.01],[1.55,.04,-4.02],[-.98,.04,3.94],[1.02,.04,4.15]] as P[]).map((p,i)=><Tree key={i} p={p} s={i%2?.83:1.02} variant={i%3}/>)}
 {([[-1.21,.08,-1.12],[1.22,.08,-1.12],[-1.27,.08,1.55],[1.25,.08,1.55],[-3.55,.08,.92],[3.5,.08,.92]] as P[]).map((p,i)=><Lantern key={i} p={p}/>)}
 {Array.from({length:decorations},(_,i)=><Lantern small key={i} p={[-2.4+i*1.19,.1,3.64]}/>)}
 {Array.from({length:detail?20:10},(_,i)=><Flower key={i} p={[Math.cos(i*2*Math.PI/(detail?20:10))*4.62,.05,Math.sin(i*2*Math.PI/(detail?20:10))*4.62]} color={i%2?'#facb70':'#e9a5b3'}/>)}
 <group ref={clouds}>{([[-5.25,2.25,-3.5],[4.3,3.3,-4.15],[-4.9,.8,3.4]] as P[]).map((p,i)=><group position={p} key={i}><Ball s={[.66,.22,.34]} color="#fff8e8" shadow={false}/><Ball p={[.25,.12,0]} s={[.44,.28,.33]} color="#fff8e8" shadow={false}/><Ball p={[-.23,.08,0]} s={[.39,.27,.3]} color="#fff8e8" shadow={false}/></group>)}</group>
 </group>
}
function HubCamera({motion}:{motion:boolean}){const elapsed=useRef(0);const {active}=useRenderSettings();useFrame(({camera},dt)=>{if(active)elapsed.current=Math.min(.9,elapsed.current+Math.max(0,Math.min(dt,.1)));const e=cinematicEase(elapsed.current,motion);camera.position.set(7+1.8*(1-e),15.5+1.1*(1-e),20);camera.lookAt(0,.25,0)});return null}
export function Village({onPlay,decorations,motion,avatar,quality,fallback,active=true}:{onPlay?:(game:Game)=>void;decorations:number;motion:boolean;avatar:Avatar;quality:Quality;fallback:ReactNode;active?:boolean}){
 const activities=initialActivities();
 return <SceneCanvas active={active} motion={motion} quality={quality} environment={dayMood} framing={[21.5,15.25]} fallback={fallback}><HubCamera motion={motion}/><Suspense fallback={null}><VillageModel mood={dayMood} activities={activities} motion={motion} onPlay={onPlay}/><LivingEffects mood={dayMood} activities={activities} motion={motion}/></Suspense>
 <Character p={[0,.06,4.2]} avatar={avatar} motion={motion} wave rotation={.14}/><Character p={[-3.2,.06,-.6]} avatar={avatar==='zayd'?'maryam':'zayd'} motion={motion} rotation={.3}/><Noor p={[.85,.8,3.9]} motion={motion}/>
 {Array.from({length:decorations},(_,i)=><Lantern small key={i} p={[-6.8+i*.60,.07,5]}/>)}
 </SceneCanvas>
}
