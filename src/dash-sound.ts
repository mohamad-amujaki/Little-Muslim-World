// Original sound, synthesized on the device. No samples, network, recording or autoplay:
// the audio context is only created inside the child's own Play/sound button press.
import {makeAmbienceSample} from './village-ambience';
export type DashChannel='effects'|'ambience'|'rhythm';
export type DashSound=ReturnType<typeof createDashSound>;
// Twelve rising pentatonic bells: one full game sounds like one melody.
export const CATCH_NOTES=[0,2,4,7,9,12,14,16,19,21,24,26].map(n=>440*2**(n/12));
/** Seconds between jingles: sparse at the mosque gate, close together near the child. */
export const jingleGap=(near:number)=>.62-.40*Math.max(0,Math.min(1,near));
const FOOTSTEP=.396; // half of the authored .79 s Run clip
/** Soft crickets with natural pauses; seamless because both ends are silent. */
export function makeCrickets(rate:number,seconds:number){
 const out=new Float32Array(Math.max(16,Math.floor(rate*seconds)));
 for(const [start,hz] of [[.4,4150],[1.9,4420],[3.1,4150],[4.6,4300]] as const)for(let k=0;k<5;k++)for(let i=0,from=Math.floor((start+k*.075)*rate),n=Math.floor(.045*rate);i<n&&from+i<out.length;i++)out[from+i]+=.16*Math.sin(Math.PI*i/n)**2*Math.sin(2*Math.PI*hz*i/rate);
 return out;
}
export const RHYTHM_SECONDS=60/88*4;
/** Gentle frame-drum bar without melody or voice: dum . tak tak dum . tak . */
export function makeFrameDrum(rate:number){
 const out=new Float32Array(Math.floor(rate*RHYTHM_SECONDS)),step=RHYTHM_SECONDS/8;let seed=4127;
 const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};
 for(const [at,low] of [[0,1],[2,0],[3,0],[4,1],[6,0]] as const){
  const from=Math.floor(at*step*rate),n=Math.floor((low?.30:.12)*rate);
  for(let i=0;i<n&&from+i<out.length;i++){const t=i/rate,fade=1-i/n,attack=Math.min(1,t/.004);out[from+i]+=attack*fade*fade*(low?.5*Math.sin(2*Math.PI*(110*t+1.2*(1-Math.exp(-t*24))))+.2*Math.sin(2*Math.PI*275*t)+.1*Math.sin(2*Math.PI*520*t)*fade:.16*Math.sin(2*Math.PI*410*t)+.12*noise())}
 }
 return out;
}
export function createDashSound(){
 let ctx:AudioContext|null=null,master:AudioNode|null=null,playing=false,nextStep=0,nextJingle=0,noise:AudioBuffer|null=null;
 const on:Record<DashChannel,boolean>={effects:true,ambience:false,rhythm:false};
 const loops:Partial<Record<'ambience'|'rhythm',GainNode>>={};
 const awake=()=>{if(ctx&&ctx.state!=='running'&&Object.values(on).some(Boolean))void ctx.resume().catch(()=>{})};
 const live=()=>ctx&&on.effects&&!document.hidden&&ctx.state==='running'?ctx:null;
 // One shared limiter lets each sound be clearly audible on small speakers without ever clipping.
 function speaker(c:AudioContext):AudioNode{
  if(!master){const k=c.createDynamicsCompressor();k.threshold.value=-12;k.knee.value=8;k.ratio.value=12;k.attack.value=.003;k.release.value=.18;k.connect(c.destination);master=k}
  return master;
 }
 function loop(c:AudioContext,out:AudioNode,data:Float32Array,level:number){
  const b=c.createBuffer(1,data.length,c.sampleRate);b.copyToChannel(new Float32Array(data),0);
  const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;g.gain.value=level;s.connect(g);g.connect(out);s.start();
 }
 function syncLoops(){
  if(!ctx)return;
  for(const name of ['ambience','rhythm'] as const){
   if(on[name]&&!loops[name]){
    const bus=ctx.createGain();bus.gain.value=0;bus.connect(speaker(ctx));loops[name]=bus;
    if(name==='ambience'){loop(ctx,bus,makeAmbienceSample('wind',ctx.sampleRate,4),.5);loop(ctx,bus,makeCrickets(ctx.sampleRate,6),.5)}
    else loop(ctx,bus,makeFrameDrum(ctx.sampleRate),1);
   }
   loops[name]?.gain.setTargetAtTime(on[name]&&playing?(name==='ambience'?.8:.55):0,ctx.currentTime,.15);
  }
 }
 function output(c:AudioContext,pan:number):AudioNode{
  if(!pan||typeof c.createStereoPanner!=='function')return speaker(c);
  const p=c.createStereoPanner();p.pan.value=pan*.6;p.connect(speaker(c));return p;
 }
 function bell(c:AudioContext,hz:number,at:number,level:number,seconds:number,out:AudioNode){
  for(const [ratio,share] of [[1,1],[2.76,.22]]){
   const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=hz*ratio;
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level*share,at+.012);g.gain.exponentialRampToValueAtTime(.0004,at+seconds);
   o.connect(g);g.connect(out);o.start(at);o.stop(at+seconds+.05);
  }
 }
 function rustle(c:AudioContext,at:number,seconds:number,from:number,to:number,level:number,out:AudioNode){
  if(!noise){const n=Math.floor(c.sampleRate*.5),d=new Float32Array(n);let seed=71;for(let i=0;i<n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=seed/2147483648-1}noise=c.createBuffer(1,n,c.sampleRate);noise.copyToChannel(d,0)}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noise;f.type='bandpass';f.Q.value=.9;
  f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(to,at+seconds);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+seconds*.25);g.gain.linearRampToValueAtTime(0,at+seconds);
  s.connect(f);f.connect(g);g.connect(out);s.start(at);s.stop(at+seconds+.02);
 }
 return {
  /** Call from a button press only. The chime confirms that effects are audible. */
  start(chime=false){
   if(typeof window==='undefined'||!Object.values(on).some(Boolean))return;
   try{
    const Ctor=window.AudioContext||(window as typeof window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    if(!Ctor)return;ctx??=new Ctor();const c=ctx;void c.resume().then(()=>{if(chime&&c===ctx&&live()){bell(c,CATCH_NOTES[2],c.currentTime+.02,.2,.5,speaker(c));bell(c,CATCH_NOTES[4],c.currentTime+.16,.22,.7,speaker(c))}}).catch(()=>{});syncLoops();
   }catch{ctx=null}
  },
  /** Call from a button press only. */
  setChannel(name:DashChannel,next:boolean){on[name]=next;if(next)this.start(name==='effects');else{syncLoops();if(!Object.values(on).some(Boolean))void ctx?.suspend().catch(()=>{})}},
  setPlaying(next:boolean){playing=next;if(next)awake();syncLoops()},
  /** Schedules the next footsteps and jingles slightly ahead of the 80 ms game tick. */
  tick(near:number,pan:number,moving:boolean){
   const c=live();if(!c)return;const now=c.currentTime,ahead=now+.1;
   if(nextStep<now)nextStep=now+.02;if(nextJingle<now)nextJingle=now+.02;
   if(moving&&nextStep<ahead){rustle(c,nextStep,.09,900,380,.3,speaker(c));nextStep+=FOOTSTEP}
   if(near>0&&nextJingle<ahead){const level=.035+.1*near*near,out=output(c,pan);bell(c,2093,nextJingle,level,.22,out);bell(c,2637,nextJingle+.045,level*.7,.2,out);nextJingle+=jingleGap(near)}
  },
  caught(count:number,pan=0){const c=live();if(!c)return;const hz=CATCH_NOTES[Math.max(0,Math.min(CATCH_NOTES.length-1,count-1))],out=output(c,pan);bell(c,hz,c.currentTime,.36,.9,out);bell(c,hz*1.5,c.currentTime+.08,.15,.7,out)},
  /** A lantern floating past: a breeze, never a failure sound. */
  passed(pan=0){const c=live();if(c)rustle(c,c.currentTime,.42,520,1500,.26,output(c,pan))},
  moved(pan=0){awake();const c=live();if(c)rustle(c,c.currentTime,.16,900,2100,.3,output(c,pan))},
  finished(){const c=live();if(c)[0,2,4,5,7].forEach((n,i)=>bell(c,CATCH_NOTES[n],c.currentTime+.45+i*.14,.26,i===4?1.6:.9,speaker(c)))},
  close(){const old=ctx;ctx=null;master=null;noise=null;delete loops.ambience;delete loops.rhythm;void old?.close().catch(()=>{})}
 };
}
