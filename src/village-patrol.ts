import {distance,places,type Point} from './navigation';
const anchor=places.find(p=>p.id==='friend')!;
const points:Point[]=[anchor,{x:-3.67,z:-.49},{x:-3.54,z:.01},{x:-3.03,z:-.14},anchor];
export function patrolAt(seconds:number){
 const t=(Math.max(0,Number.isFinite(seconds)?seconds:0)%12)/3,i=Math.floor(t),a=points[i],b=points[i+1],f=Math.min(1,Math.max(0,(t-i-.43)/.39));
 return {point:{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f},walking:f>0&&f<1,yaw:Math.atan2(b.x-a.x,b.z-a.z)};
}
export function advancePatrol(t:number,dt:number,near:Point,active:boolean,reduced:boolean){
 if(!active||reduced||distance(near,anchor)<2||!Number.isFinite(dt)||dt<=0)return t;
 return (t+Math.min(dt,.12))%12;
}
