// Pure presentation policy. No elapsed time/visual data can modify scoring.
import type {Clip} from './rig';
export type DashStatus='ready'|'playing'|'paused'|'done';
export type DashResult={id:number;hit:boolean;lane:number};
export type DashView='trail'|'close';
export const DASH_SEGMENT=12;
export const DASH_CATCH_Z=1.1;
export const DASH_LANTERN_Y=1.6;
// Lanterns light up at the mosque gate and glide the whole street to the child.
export const DASH_GATE_Z=-45;
export const DASH_AHEAD=1;
export const DASH_RELAXED_MS=3000;
// Relaxed mode: with another lane selected, the lantern drifts to a stop this early and waits.
export const DASH_HOLD_MS=375;
export const clamp01=(n:number)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):0;
/** Rounds one glide spans. Above 1, the next lantern leaves before the current one arrives. */
export const dashLead=(relaxed:boolean)=>relaxed?1.4:2;
/** Negative start time, so the first lantern also travels the whole street. */
export const dashRunIn=(duration:number,relaxed:boolean)=>-(dashLead(relaxed)-1)*duration;
/** Speed of game time: full, or easing to rest while relaxed mode waits for the right lane. */
export function dashPace(elapsed:number,duration:number,relaxed:boolean,laneOk:boolean){
 return !relaxed||laneOk?1:clamp01((duration-DASH_HOLD_MS-elapsed)/500);
}
/** Relaxed time never reaches the end of a round while another lane is selected. */
export function dashAdvance(elapsed:number,dt:number,duration:number,relaxed:boolean,laneOk:boolean){
 const next=elapsed+Math.max(0,dt)*dashPace(elapsed,duration,relaxed,laneOk);
 return relaxed&&!laneOk?Math.min(next,Math.max(elapsed,duration-DASH_HOLD_MS)):next;
}
export function dashTravel(round:number,elapsed:number,duration:number,relaxed:boolean,status:DashStatus){
 const r=Math.max(0,Math.min(12,Math.trunc(round))),lead=dashLead(relaxed);
 if(status==='done')return 12*DASH_SEGMENT;
 if(status==='ready')return (1-lead)*DASH_SEGMENT;
 const u=Number.isFinite(elapsed)?elapsed/Math.max(1,duration):0;
 return (r+Math.max(r===0?1-lead:0,Math.min(1,u)))*DASH_SEGMENT;
}
/** Even glide from the gate; reaches the child exactly as its round ends. */
export function dashLanternZ(round:number,travel:number,relaxed:boolean){
 return DASH_CATCH_Z-(DASH_CATCH_Z-DASH_GATE_Z)*(round+1-travel/DASH_SEGMENT)/dashLead(relaxed);
}
/** 0 at the gate, 1 at the child. */
export const dashNearness=(z:number)=>clamp01((z-DASH_GATE_Z)/(DASH_CATCH_Z-DASH_GATE_Z));
/** Light up at the gate instead of popping in. */
export function dashLanternScale(z:number){const u=clamp01((z-DASH_GATE_Z)/9);return u*u*(3-2*u)}
export function dashClip(status:DashStatus,relaxed:boolean,hitAge:number,reduced:boolean,moving=!relaxed):Clip{
 if(reduced||status==='paused'||status==='ready')return 'Idle';
 if(status==='done')return hitAge<1.5?'Cheer':'Idle';
 // Keep the feet running while the road moves; a catch is shown as a small hop.
 if(moving)return 'Run';
 return hitAge>=0&&hitAge<.72?'Share':'Idle';
}
export function dashCamera(view:DashView,aspect:number){
 // Low trailing camera: the child reads larger, and the waiting lantern stays above the head.
 const close=view==='close',pos:[number,number,number]=close?[0,2.8,8.2]:[0,3.1,9.2],target:[number,number,number]=close?[0,1.15,-4]:[0,1.3,-4];
 // Fit all three lanes (including the closest collection marker) with a margin.
 const safeAspect=Math.max(.35,Number.isFinite(aspect)?aspect:1);
 const depth=pos[2]-2.1;
 const fit=2*Math.atan((close?2.8:3.1)/(depth*safeAspect))*180/Math.PI;
 return {position:pos,target,fov:Math.max(close?35:38,Math.min(100,fit))};
}
