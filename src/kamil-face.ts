import type {Clip,Expression} from './rig';

export const extraExpressions=['Laugh','BrowLift','LookLeft','LookRight'] as const;
export const channels=['Blink','Smile','Surprise',...extraExpressions] as const;
export type KamilPose=Record<typeof channels[number],number>;
const rest=():KamilPose=>({Blink:0,Smile:0,Surprise:0,Laugh:0,BrowLift:0,LookLeft:0,LookRight:0});
const ease=(x:number)=>{
 const u=Math.max(0,Math.min(1,x));
 return u*u*(3-2*u);
};
function cue(t:number,start:number,rise:number,stay:number,fall:number){
 return ease((t-start)/rise)*(1-ease((t-start-rise-stay)/fall));
}

// Time comes from the active scene. No timers accumulate when the tab is hidden.
export function kamilPose(time:number,form:Expression,clip:Clip,reduced:boolean):KamilPose{
 const w=rest();
 if(form!=='Auto'){
  if(form!=='Neutral')w[form]=1;
  return w;
 }
 if(reduced){w.Smile=.48;return w}
 const t=time%10.8;
 const blink=Math.max(...[2.2,5.71,6.06,9.74].map(at=>cue(t,at,.078,.032,.123)));
 const curious=cue(t,.61,.23,.49,.37);
 const excited=cue(t,7.17,.42,.34,.43);
 const moving=clip==='Walk'||clip==='Run'||clip==='Hop',greeting=clip==='Wave'||clip==='Cheer'||clip==='Share';
 const focus=moving?.34:greeting?.46:1;
 w.LookLeft=focus*.86*cue(t,.50,.12,.56,.18);
 w.LookRight=focus*.80*cue(t,4.17,.14,.76,.25);
 w.BrowLift=.79*curious*focus;
 w.Laugh=excited*(greeting?.95:moving?.25:.68);
 const smile=greeting?.92:moving?.42:.53;
 w.Smile=(smile+.065*Math.sin(t*4*Math.PI/10.8))*(1-w.Laugh);
 // The smile lifts the lower lid. Compensate when blinking to avoid crossed eyelids.
 w.Blink=blink*(1-.20*w.Smile);
 return w;
}

// Independent timing keeps two friends from blinking and reacting in unison.
export function humanPose(actor:'zayd'|'maryam',time:number,form:Expression,clip:Clip,reduced:boolean):KamilPose{
 const phase=actor==='maryam'&&form==='Auto'&&!reduced?1.35:0;
 return kamilPose(time+phase,form,clip,reduced);
}

// Noor shares the face controls but keeps its own happy/curious timing.
export function noorPose(time:number,form:Expression,clip:Clip,reduced:boolean):KamilPose{
 const w=kamilPose(time+(form==='Auto'&&!reduced?2.73:0),form,clip,reduced);
 if(form==='Auto')w.Smile=Math.min(1-w.Laugh,Math.max(w.Smile,.76*(1-w.Laugh)));
 return w;
}
