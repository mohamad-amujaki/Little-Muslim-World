import type {Point} from './navigation';
export type VillageMode='day'|'golden'|'night'|'auto';
export type Mood={
 ambient:number;hemisphere:number;sky:string;ground:string;key:string;keyIntensity:number;keyPosition:[number,number,number];rim:string;rimIntensity:number;
 backdrop:string;night:number;
};
export const dayMood:Mood={ambient:.64,hemisphere:1.42,sky:'#fff5d9',ground:'#a9b9a0',key:'#fff1cf',keyIntensity:2.45,keyPosition:[-5,9,7],rim:'#e4f6ff',rimIntensity:.88,backdrop:'#b7ded0',night:0};
const golden:Mood={ambient:.54,hemisphere:1.10,sky:'#ffd6ae',ground:'#c6a6a2',key:'#ffc77c',keyIntensity:2.12,keyPosition:[-7,5.6,6],rim:'#adc4ef',rimIntensity:.9,backdrop:'#eab99e',night:.37};
const night:Mood={ambient:.57,hemisphere:.98,sky:'#a3b6ff',ground:'#7d8fb6',key:'#b1beff',keyIntensity:1.04,keyPosition:[-4,8,7],rim:'#ffd29b',rimIntensity:.62,backdrop:'#3b507a',night:1};
export const CYCLE_SECONDS=180;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function blendColor(a:string,b:string,t:number){const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);return '#'+[16,8,0].map(i=>Math.round(((x>>i)&255)*(1-t)+((y>>i)&255)*t).toString(16).padStart(2,'0')).join('')}
function mix(a:Mood,b:Mood,t:number):Mood{
 t=clamp(t);t=t*t*(3-2*t);const n=(x:number,y:number)=>x+(y-x)*t;
 return {ambient:n(a.ambient,b.ambient),hemisphere:n(a.hemisphere,b.hemisphere),sky:blendColor(a.sky,b.sky,t),ground:blendColor(a.ground,b.ground,t),key:blendColor(a.key,b.key,t),keyIntensity:n(a.keyIntensity,b.keyIntensity),keyPosition:a.keyPosition.map((x,i)=>n(x,b.keyPosition[i])) as [number,number,number],rim:blendColor(a.rim,b.rim,t),rimIntensity:n(a.rimIntensity,b.rimIntensity),backdrop:blendColor(a.backdrop,b.backdrop,t),night:n(a.night,b.night)};
}
export function villageMood(mode:VillageMode,elapsed=0):Mood{
 if(mode==='day')return dayMood;if(mode==='golden')return golden;if(mode==='night')return night;
 const t=(Math.max(0,Number.isFinite(elapsed)?elapsed:0)%CYCLE_SECONDS)/60,s=Math.floor(t),u=t-s;
 return s===0?mix(dayMood,golden,u):s===1?mix(golden,night,u):mix(night,dayMood,u);
}
export function advanceVillageClock(elapsed:number,dt:number,active:boolean,reduced:boolean){
 const base=Number.isFinite(elapsed)?Math.max(0,elapsed)%CYCLE_SECONDS:0;
 if(!active||reduced||!Number.isFinite(dt)||dt<=0)return base;
 return (base+Math.min(dt,.5))%CYCLE_SECONDS;
}
export type SiteId='fountain'|'garden'|'lights';
export const sites={fountain:{x:0,z:1.65},garden:{x:-5,z:1.65},lights:{x:5,z:-1.75}} as const satisfies Record<SiteId,Point>;
export type VillageActivities={fountain:boolean;watered:boolean;lights:'auto'|'on'|'off'};
export const initialActivities=():VillageActivities=>({fountain:true,watered:false,lights:'auto'});
export const nearSite=(id:SiteId,p:Point)=>Math.hypot(p.x-sites[id].x,p.z-sites[id].z)<=1.04;
export function interactSite(v:VillageActivities,id:SiteId,p:Point,nightness:number,active=true):VillageActivities{
 if(!active||!nearSite(id,p))return v;
 if(id==='fountain')return {...v,fountain:!v.fountain};
 if(id==='garden')return v.watered?v:{...v,watered:true};
 return {...v,lights:lightsOn(v,nightness)?'off':'on'};
}
export const lightsOn=(v:VillageActivities,nightness:number)=>v.lights==='on'||(v.lights==='auto'&&nightness>.25);
export const lightGlow=(v:VillageActivities,m:Mood)=>v.lights==='off'?.035:v.lights==='on'?1.2:.04+m.night*1.16;
export const waterLevel=(p:Point,flow=true)=>flow?clamp(1-Math.hypot(p.x,p.z)/7):0;
