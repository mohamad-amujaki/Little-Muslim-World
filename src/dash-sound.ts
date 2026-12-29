// Original two-note bell, synthesized locally. No samples, network, recording or autoplay:
// the audio context is only created inside the child's own Play/sound button press.
export const CHIME=[[659.25,0],[987.77,.09]] as const;
export function createDashSound(){
 let ctx:AudioContext|null=null,muted=false;
 return {
  start(){
   if(muted||typeof window==='undefined')return;
   try{
    const Ctor=window.AudioContext||(window as typeof window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    if(!Ctor)return;ctx??=new Ctor();void ctx.resume().catch(()=>{});
   }catch{ctx=null}
  },
  setMuted(next:boolean){muted=next;if(next)void ctx?.suspend().catch(()=>{})},
  chime(delay=0){
   if(!ctx||muted||document.hidden||ctx.state!=='running')return;
   for(const [hz,offset] of CHIME){
    const at=ctx.currentTime+Math.max(0,delay)+offset,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type='sine';osc.frequency.value=hz;
    gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.07,at+.015);gain.gain.exponentialRampToValueAtTime(.0005,at+.55);
    osc.connect(gain);gain.connect(ctx.destination);osc.start(at);osc.stop(at+.6);
   }
  },
  close(){const old=ctx;ctx=null;void old?.close().catch(()=>{})}
 };
}
