// Model URLs are explicitly enumerated for the standalone HTML asset embedder.
export const VILLAGE_ART='/village-fallback.webp';
export type Actor = 'zayd'|'maryam'|'noor';
// Stable asset and v1 save keys are independent of the localized display name.
export const ACTOR_NAMES:Readonly<Record<Actor,string>>=Object.freeze({
 zayd:'Kamil',maryam:'Maryam',noor:'Noor'
});
export const isHuman=(actor:Actor):actor is 'zayd'|'maryam'=>actor!=='noor';
export type Lod = 'eco'|'detail';
export type Clip = 'Idle'|'Walk'|'Wave'|'Run'|'Hop'|'Cheer'|'Share'|'Read';
export type Expression = 'Auto'|'Neutral'|'Smile'|'Blink'|'Surprise'|'LookLeft'|'LookRight'|'BrowLift'|'Laugh';
export const ASSETS:Record<Actor,Record<Lod,string>>={
 zayd:{eco:'/models/zayd-eco.glb',detail:'/models/zayd-detail.glb'},
 maryam:{eco:'/models/maryam-eco.glb',detail:'/models/maryam-detail.glb'},
 noor:{eco:'/models/noor-eco.glb',detail:'/models/noor-detail.glb'}
};
export const PORTRAITS:Record<Actor,string>={zayd:'/portraits/zayd.webp',maryam:'/portraits/maryam.webp',noor:'/portraits/noor.webp'};
export const GUIDE_PORTRAITS={curious:'/portraits/noor-reaction-curious.webp',happy:'/portraits/noor-reaction-happy.webp'};
export const lodFor=(detail:boolean):Lod=>detail?'detail':'eco';
export const clipFor=(walking:boolean,waving:boolean):Clip=>walking?'Walk':waving?'Wave':'Idle';
export function faceWeights(time:number,expression:Expression='Auto',reduced=false,phase=0){
 if(expression!=='Auto')return {Blink:expression==='Blink'?1:0,Smile:expression==='Smile'?1:0,Surprise:expression==='Surprise'?1:0};
 if(reduced)return {Blink:0,Smile:.35,Surprise:0};
 const blinkTime=((time+phase)%4.2+4.2)%4.2;
 return {Blink:Math.max(0,1-Math.abs(blinkTime-3.75)/.135),Smile:.35+.23*(1+Math.sin(time*1.5+phase))/2,Surprise:0};
}
export function animationStep(accumulator:number,delta:number,detail:boolean){
 // Catch up at most 100ms after tab/visibility changes — no large jumps.
 const total=accumulator+Math.min(Math.max(delta,0),.1);
 if(detail||total>=1/24)return {step:Math.min(total,.1),remaining:0};
 return {step:0,remaining:total};
}

// 24 fps. Frame 31 has a stable, fully open palm in the Kamil Wave clip.
export const KAMIL_WAVE_TIME = 31/24;
export function studioView(actor:Actor,inspect:boolean,portrait=false):{framing:[number,number];offset:[number,number,number];still:boolean}{
 if(isHuman(actor)&&portrait)return {framing:[.61,.60],offset:[0,-.600,0],still:false};
 if(isHuman(actor)&&inspect)return {framing:[1.36,1.04],offset:[.035,-.47,0],still:true};
 return {framing:isHuman(actor)?[1.76,2.05]:[2.5,2.22],offset:[0,0,0],still:false};
}
