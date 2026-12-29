// No hardware fingerprinting: only current viewport and measured active frames.
export type DisplayHints={height?:number;coarse?:boolean;downshifted?:boolean;level?:number;zoom?:number};
export function compactDisplay(width:number,hints:DisplayHints={}){
 return width<820||(hints.coarse===true&&(width<=1100||(typeof hints.height==='number'&&hints.height<600)));
}
export type Adaptive={warmup:number;low:number;eco:boolean};
export const freshAdaptive=():Adaptive=>({warmup:0,low:0,eco:false});
export function advanceAdaptive(s:Adaptive,fps:number,eligible:boolean):Adaptive{
 if(s.eco)return s;
 if(!eligible)return freshAdaptive();
 if(!Number.isFinite(fps)||fps<=0)return {...s,low:0};
 if(s.warmup<2)return {...s,warmup:s.warmup+1,low:0};
 const low=fps<27?s.low+1:0;
 return {...s,low,eco:low>=3};
}
export function cameraEase(dt:number,reduced=false){return reduced?1:1-Math.exp(-Math.max(0,Math.min(Number.isFinite(dt)?dt:0,.1))*7)}
export function cinematicEase(elapsed:number,reduced=false){if(reduced)return 1;const x=Math.max(0,Math.min(1,(Number.isFinite(elapsed)?elapsed:0)/.9));return 1-(1-x)**3}
