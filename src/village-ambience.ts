import {useCallback,useEffect,useRef,useState} from 'react';
import type {Point} from './navigation';
import {waterLevel} from './village-mood';
// Original synthetic environmental sound only: filtered wind, running water and sparse bird calls.
// No music, external samples, network, recording, microphone or autoplay.
export type AmbienceStatus='off'|'on'|'unavailable';
export function makeAmbienceSample(kind:'wind'|'water'|'birds',rate:number,seconds:number):Float32Array{
 const n=Math.max(16,Math.floor(rate*seconds)),out=new Float32Array(n);let seed=9701,lo=0,hi=0;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1};
 if(kind==='birds'){
  const calls=[1.15,1.42,4.1,7.7,8.02,10.5];
  for(let i=0;i<n;i++){
   const t=i/rate;let v=0;
   for(let k=0;k<calls.length;k++){const d=t-calls[k],dur=k%2?.15:.21;if(d<0||d>=dur)continue;const u=d/dur,env=Math.sin(Math.PI*u)**2;v+=.20*env*(Math.sin(2*Math.PI*(2130*d+830*d*d/dur+90*Math.sin(2*Math.PI*u)/rate))+.17*rnd());}
   out[i]=v;
  }
 }else for(let i=0;i<n;i++){
  const r=rnd();lo+=.026*(r-lo);hi+=.17*(r-hi);
  const t=i/n;out[i]=kind==='wind'?lo*.77*(.8+.2*Math.sin(2*Math.PI*t)):hi*.55+(hi-lo)*.3;
 }
 // Smooth the loop seam; bird loop has natural silence.
 const fade=Math.min(Math.floor(rate*.10),Math.floor(n/4));
 for(let i=0;i<fade;i++){out[i]*=i/fade;out[n-i-1]*=i/fade}
 return out;
}
type AudioGraph={ctx:AudioContext;master:GainNode;wind:GainNode;water:GainNode;birds:GainNode;sources:AudioBufferSourceNode[]};
function makeGraph():AudioGraph{
 const ctor=window.AudioContext||(window as typeof window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
 if(!ctor)throw new Error('Web Audio unavailable');
 const ctx=new ctor();const master=ctx.createGain();master.gain.value=.13;master.connect(ctx.destination);
 const sources:AudioBufferSourceNode[]=[];
 const make=(kind:'wind'|'water'|'birds',time:number)=>{
  const a=makeAmbienceSample(kind,ctx.sampleRate,time);const buffer=ctx.createBuffer(1,a.length,ctx.sampleRate);buffer.copyToChannel(new Float32Array(a),0);
  const s=ctx.createBufferSource();s.buffer=buffer;s.loop=true;const g=ctx.createGain();g.gain.value=0;s.connect(g);g.connect(master);s.start();sources.push(s);return g;
 };
 try{return {ctx,master,wind:make('wind',4),water:make('water',3),birds:make('birds',12),sources}}
 catch(e){void ctx.close().catch(()=>{});throw e}
}
function close(g:AudioGraph){for(const s of g.sources){try{s.stop()}catch{}}void g.ctx.close().catch(()=>{})}
export function useVillageAmbience(p:Point,night:number,flow:boolean,active:boolean){
 const graph=useRef<AudioGraph|null>(null),[status,setStatus]=useState<AmbienceStatus>('off'),[visible,setVisible]=useState(true);
 useEffect(()=>{const update=()=>setVisible(!document.hidden);update();document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update)},[]);
 useEffect(()=>()=>{if(graph.current){close(graph.current);graph.current=null}},[]);
 const toggle=useCallback(()=>{
  if(graph.current){close(graph.current);graph.current=null;setStatus('off');return}
  try{const g=makeGraph();graph.current=g;setStatus('on');void g.ctx.resume().catch(()=>{if(graph.current===g){close(g);graph.current=null;setStatus('unavailable')}})}
  catch{setStatus('unavailable')}
 },[]);
 useEffect(()=>{
  const g=graph.current;if(!g||status!=='on')return;
  if(active&&visible)void g.ctx.resume().catch(()=>{});else void g.ctx.suspend().catch(()=>{});
 },[status,active,visible]);
 useEffect(()=>{
  const g=graph.current;if(!g||status!=='on')return;
  const t=g.ctx.currentTime;g.wind.gain.setTargetAtTime(.38+.13*night,t,.24);g.water.gain.setTargetAtTime(waterLevel(p,flow)*.64,t,.20);g.birds.gain.setTargetAtTime(.37*(1-night),t,.3);
 },[status,p.x,p.z,night,flow]);
 return {status,toggle};
}
