import {useMemo} from 'react';
import {Shape} from 'three';
import {PADS,decorById,paletteById,accessoryById,type DecorId,type Look,type Personalization} from './progression';
import type {Lang} from './state';
export function mapPoint(p:{x:number;z:number}){return {left:((p.x+8.2)/16.4*100)+'%',top:((p.z+6.5)/13*100)+'%'}}
function Star({color,size=.14,depth=.035}:{color:string;size?:number;depth?:number}){
 const shape=useMemo(()=>{const s=new Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?size*.46:size,x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)s.moveTo(x,y);else s.lineTo(x,y)}s.closePath();return s},[size]);
 return <mesh position={[0,0,-depth/2]}><extrudeGeometry args={[shape,{depth,bevelEnabled:false}]}/><meshStandardMaterial color={color} roughness={.55}/></mesh>
}
export function Wearable({look}:{look:Look}){
 const color=paletteById(look.palette)?.color??'#66b49a';if(look.accessory==='none')return null;
 if(look.accessory==='badge')return <group position={[.145,.18,.20]}><mesh><sphereGeometry args={[.053,12,8]}/><meshStandardMaterial color={color}/></mesh><group position={[0,0,.05]}><Star color="#fff0ba" size={.034} depth={.012}/></group></group>;
 return <group position={[.08,-.09,.22]}>
 {look.accessory==='satchel'&&<mesh position={[-.08,.195,-.025]} rotation={[0,0,.45]}><boxGeometry args={[.035,.42,.025]}/><meshStandardMaterial color="#8f7055"/></mesh>}
 <mesh scale={look.accessory==='satchel'?[.147,.14,.062]:[.12,.09,.058]}><sphereGeometry args={[1,14,10]}/><meshStandardMaterial color={color}/></mesh>
 <mesh position={[0,.046,.039]} scale={[.113,.047,.034]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color={color} roughness={.92}/></mesh>
 <mesh position={[0,.018,.071]}><sphereGeometry args={[.021,9,7]}/><meshStandardMaterial color="#f5d58b"/></mesh>
 </group>
}
function Ornament({id}:{id:DecorId}){
 switch(id){
 case 'flower':return <><mesh position={[0,.13,0]}><cylinderGeometry args={[.15,.115,.25,12]}/><meshStandardMaterial color="#c77f62"/></mesh>{[-.09,.08].map((x,i)=><group key={i} position={[x,.23,0]}><mesh position={[0,.13,0]}><cylinderGeometry args={[.018,.024,.26,7]}/><meshStandardMaterial color="#73945f"/></mesh>{Array.from({length:6},(_,j)=><mesh key={j} position={[Math.cos(j*Math.PI/3)*.065,.29+Math.sin(j*Math.PI/3)*.065,.01]}><sphereGeometry args={[.055,8,6]}/><meshStandardMaterial color="#fff1ba"/></mesh>)}<mesh position={[0,.29,.04]}><sphereGeometry args={[.045,8,6]}/><meshStandardMaterial color="#efb94b"/></mesh></group>)}</>;
 case 'lantern':return <><mesh position={[0,.24,0]}><cylinderGeometry args={[.035,.046,.48,8]}/><meshStandardMaterial color="#916b46"/></mesh><mesh position={[0,.57,0]}><cylinderGeometry args={[.12,.14,.25,6]}/><meshStandardMaterial color="#f7c465" emissive="#c77b32" emissiveIntensity={.35}/></mesh><mesh position={[0,.73,0]}><coneGeometry args={[.16,.12,6]}/><meshStandardMaterial color="#719685"/></mesh></>;
 case 'tree':return <><mesh position={[0,.13,0]}><cylinderGeometry args={[.13,.09,.24,10]}/><meshStandardMaterial color="#c49273"/></mesh><mesh position={[0,.36,0]}><cylinderGeometry args={[.045,.055,.43,9]}/><meshStandardMaterial color="#8b6c4b"/></mesh>{[[0,.64,0],[-.11,.54,.05],[.11,.55,-.04]].map((p,i)=><mesh key={i} position={p as [number,number,number]}><sphereGeometry args={[.16,12,10]}/><meshStandardMaterial color={i===1?'#96ad69':'#72985b'}/></mesh>)}</>;
 case 'bench':return <><mesh position={[0,.2,0]}><boxGeometry args={[.44,.07,.23]}/><meshStandardMaterial color="#cc8e5c"/></mesh><mesh position={[0,.35,-.09]}><boxGeometry args={[.44,.18,.06]}/><meshStandardMaterial color="#e3ae76"/></mesh>{[-.16,.16].map(x=><mesh key={x} position={[x,.09,0]}><boxGeometry args={[.065,.18,.16]}/><meshStandardMaterial color="#88684c"/></mesh>)}</>;
 case 'star':return <><mesh position={[0,.09,0]}><cylinderGeometry args={[.14,.18,.18,12]}/><meshStandardMaterial color="#84aba0"/></mesh><group position={[0,.37,0]}><Star color="#f5cb67" size={.22} depth={.075}/></group></>;
 case 'books':return <group><mesh position={[0,.07,0]}><boxGeometry args={[.43,.14,.31]}/><meshStandardMaterial color="#947553"/></mesh>{['#73ad94','#c18fa7','#e1bd69'].map((color,i)=><group key={color} position={[i*.014-.016,.17+i*.075,0]} rotation={[0,i*.14-.1,0]}><mesh><boxGeometry args={[.34,.065,.25]}/><meshStandardMaterial color={color}/></mesh><mesh position={[0,0,.012]}><boxGeometry args={[.295,.043,.235]}/><meshStandardMaterial color="#fff3cf"/></mesh></group>)}</group>;
 case 'fountain':return <><mesh position={[0,.11,0]}><cylinderGeometry args={[.21,.17,.22,16]}/><meshStandardMaterial color="#b3c9bd"/></mesh><mesh position={[0,.232,0]}><cylinderGeometry args={[.17,.17,.025,16]}/><meshStandardMaterial color="#8cd4df" roughness={.25}/></mesh><mesh position={[0,.37,0]}><cylinderGeometry args={[.045,.066,.26,8]}/><meshStandardMaterial color="#c2d7d0"/></mesh><mesh position={[0,.51,0]}><sphereGeometry args={[.075,10,8]}/><meshStandardMaterial color="#a4e3eb"/></mesh></>;
 }
}
export function VillagePersonalDecor({value}:{value:Personalization}){return <>{PADS.map(p=>{const id=value.placements[p.id];return id&&<group key={p.id} position={[p.x,.065,p.z]}><Ornament id={id}/></group>})}</>}
export function MapPersonalDecor({value,lang}:{value:Personalization;lang:Lang}){return <>{PADS.map(p=>{const item=decorById(value.placements[p.id]);return item&&<span className="map-personal-decoration" role="img" aria-label={item.name[lang]+' · '+p.name[lang]} key={p.id} style={mapPoint(p)}>{item.icon}</span>})}</>}
export function PortraitLook({look,lang}:{look:Look;lang:Lang}){const item=accessoryById(look.accessory),palette=paletteById(look.palette);return item&&item.id!=='none'?<span className="portrait-look" style={{background:palette?.color}} role="img" aria-label={item.name[lang]+' · '+palette?.name[lang]}>{item.icon}</span>:null}
