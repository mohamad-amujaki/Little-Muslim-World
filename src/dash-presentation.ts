// Pure presentation policy. No elapsed time/visual data can modify scoring.
import type {Clip} from './rig';
export type DashStatus='ready'|'playing'|'paused'|'done';
export type DashResult={id:number;hit:boolean;lane:number};
export type DashView='trail'|'close';
export const DASH_SEGMENT=12;
export const clamp01=(n:number)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):0;
export function dashTravel(round:number,elapsed:number,duration:number,relaxed:boolean,status:DashStatus){
 const r=Math.max(0,Math.min(12,Math.trunc(round)));
 return status==='done'?12*DASH_SEGMENT:(r+(relaxed?0:clamp01(elapsed/Math.max(1,duration))))*DASH_SEGMENT;
}
export function dashClip(status:DashStatus,relaxed:boolean,hitAge:number,reduced:boolean):Clip{
 if(reduced||status==='paused'||status==='ready')return 'Idle';
 if(status==='done')return hitAge<1.5?'Cheer':'Idle';
 if(hitAge>=0&&hitAge<.72)return 'Share';
 return relaxed?'Idle':'Run';
}
export function dashLanternZ(elapsed:number,duration:number,relaxed:boolean){
 return relaxed?-.6:-16+17.1*clamp01(elapsed/Math.max(1,duration));
}
export function dashCamera(view:DashView,aspect:number){
 const close=view==='close',pos:[number,number,number]=close?[0,4.25,8.8]:[0,5.0,10.0],target:[number,number,number]=close?[0,.9,-3.3]:[0,.75,-4];
 // Fit all three lanes (including the closest collection marker) with a margin.
 const safeAspect=Math.max(.35,Number.isFinite(aspect)?aspect:1);
 const depth=close?6.5:7.8;
 const fit=2*Math.atan(3.25/(depth*safeAspect))*180/Math.PI;
 return {position:pos,target,fov:Math.max(close?46:49,Math.min(100,fit))};
}
