// Pure presentation policy. No elapsed time/visual data can modify scoring.
import type {Clip} from './rig';
export type DashStatus='ready'|'playing'|'paused'|'done';
export type DashResult={id:number;hit:boolean;lane:number};
export type DashView='trail'|'close';
export const DASH_SEGMENT=12;
// Lanterns are fixed to the road: one per segment, so both always share one speed.
export const DASH_CATCH_Z=1.1;
export const DASH_LANTERN_Y=1.6;
// Relaxed mode stops this far before the lantern and waits, without a time limit.
export const DASH_WAIT_GAP=4.1;
export const DASH_AHEAD=2;
export const clamp01=(n:number)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):0;
export function dashTravel(round:number,elapsed:number,duration:number,relaxed:boolean,status:DashStatus){
 const r=Math.max(0,Math.min(12,Math.trunc(round)));
 if(status==='done')return 12*DASH_SEGMENT;
 if(relaxed)return status==='ready'?0:(r+1)*DASH_SEGMENT-DASH_WAIT_GAP;
 return (r+clamp01(elapsed/Math.max(1,duration)))*DASH_SEGMENT;
}
/** Road position of the lantern for a round; reaches the child exactly as its segment ends. */
export function dashLanternZ(round:number,travel:number){return DASH_CATCH_Z-(round+1)*DASH_SEGMENT+travel}
/** Grow out of the haze instead of popping in. */
export function dashLanternScale(z:number){const u=clamp01((z+42)/12);return u*u*(3-2*u)}
/** Ease toward the next stop at a capped running speed. Never rewinds or overshoots. */
export function advanceDashTravel(current:number,desired:number,dt:number){
 const left=desired-current;if(!(left>0)||!(dt>0))return Math.max(current,desired);
 const speed=Math.max(.6,Math.min(left*3.4,10+Math.max(0,left-DASH_SEGMENT)*2));
 return Math.min(desired,current+speed*dt);
}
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
