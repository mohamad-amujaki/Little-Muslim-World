// Graphics policy is independent of the saved quality enum. Native DPR/viewport are local only.
import {compactDisplay,type DisplayHints} from './device-optimization';
export type Avatar = 'zayd' | 'maryam';
export type Quality = 'auto' | 'eco' | 'detail' | 'illustrated';
export type RenderTier='performance'|'balanced'|'hd'|'ultra';
const tiers:Record<RenderTier,{dpr:number;pixelBudget:number;shadows:boolean;detail:boolean;actorDetail:boolean}>={
 performance:{dpr:1.25,pixelBudget:1_100_000,shadows:false,detail:false,actorDetail:false},
 balanced:{dpr:1.5,pixelBudget:1_650_000,shadows:false,detail:false,actorDetail:true},
 hd:{dpr:2,pixelBudget:2_400_000,shadows:true,detail:true,actorDetail:true},
 ultra:{dpr:2.5,pixelBudget:3_200_000,shadows:true,detail:true,actorDetail:true},
};
export function renderProfile(quality:Quality,width:number,hints:DisplayHints={}){
 const compact=compactDisplay(width,hints),level=Math.max(0,hints.level??(hints.downshifted?1:0));
 const tier:RenderTier=quality==='eco'||quality==='illustrated'?'performance':quality==='detail'?'ultra':compact?(level>=1?'performance':'balanced'):(level>=2?'performance':level===1?'balanced':'hd');
 return {...tiers[tier],tier,illustrated:quality==='illustrated'};
}
export function adaptiveMaxLevel(width:number,hints:DisplayHints={}){return compactDisplay(width,hints)?1:2}
// The actual canvas area—not the screen area—is the allocation budget. Quantize DOWN.
export function fitPixelRatio(nativeDpr:number,cssWidth:number,cssHeight:number,cap:number,pixelBudget:number,zoom=1){
 const positive=(x:number,fallback:number)=>Number.isFinite(x)&&x>0?x:fallback;
 const area=positive(cssWidth,1)*positive(cssHeight,1);
 const native=positive(nativeDpr,1)*Math.max(1,Math.min(1.5,positive(zoom,1)));
 const ratio=Math.min(native,positive(cap,1),Math.sqrt(positive(pixelBudget,1)/area));
 return ratio>=.01?Math.floor(ratio*100)/100:ratio;
}
export function clampLane(n: number): -1 | 0 | 1 { return n < 0 ? -1 : n > 0 ? 1 : 0; }
export function swipeDirection(dx: number, dy: number): number {
  return Math.abs(dx) >= 28 && Math.abs(dx) > Math.abs(dy) * 1.3 ? Math.sign(dx) : 0;
}
