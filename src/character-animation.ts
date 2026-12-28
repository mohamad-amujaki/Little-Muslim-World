import type {Actor,Clip} from './rig';
import type {KamilPose} from './kamil-face';
export const humanClips=['Idle','Walk','Wave','Run','Hop','Cheer','Share','Read'] as const satisfies readonly Clip[];
export const noorClips=['Idle','Walk','Wave','Hop','Cheer'] as const satisfies readonly Clip[];
export const clipsFor=(actor:Actor):readonly Clip[]=>actor==='noor'?noorClips:humanClips;
export const clipForActor=(actor:Actor,clip:Clip):Clip=>clipsFor(actor).includes(clip)?clip:'Idle';
export const movementLabels:Record<Clip, {en:string;id:string}>={
 Idle:{en:'Idle',id:'Diam'},Walk:{en:'Walk',id:'Jalan'},Wave:{en:'Wave',id:'Sapa'},
 Run:{en:'Run',id:'Lari'},Hop:{en:'Hop',id:'Lompat'},Cheer:{en:'Cheer',id:'Gembira'},
 Share:{en:'Offer a gift',id:'Menawarkan hadiah'},Read:{en:'Read',id:'Membaca'}
};
export function angularDifference(a:number,b:number){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
export function gazePose(pose:KamilPose,relativeYaw?:number):KamilPose{
 if(relativeYaw===undefined||!Number.isFinite(relativeYaw))return pose;
 const g=Math.max(-.78,Math.min(.78,relativeYaw/.8));
 const blink=1-pose.Blink;
 return {...pose,LookLeft:Math.max(0,-g)*blink,LookRight:Math.max(0,g)*blink};
}
export const crossfade=(clip:Clip,actor:Actor)=>actor==='noor'?.24:clip==='Run'||clip==='Walk'?.24:.31;
// A dialogue is acted by short expressions, not synthetic speech or fabricated lip sync.
export const greetingDuration=2.5;
