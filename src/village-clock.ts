import {useEffect,useState} from 'react';
import {advanceVillageClock,villageMood,type VillageMode} from './village-mood';
export function useVillageClock(active:boolean,reduced:boolean){
 const [mode,setMode]=useState<VillageMode>('day'),[elapsed,setElapsed]=useState(0);
 useEffect(()=>{
  if(mode!=='auto'||!active||reduced)return;
  let last=performance.now();const timer=setInterval(()=>{const now=performance.now();const dt=(now-last)/1000;last=now;if(!document.hidden)setElapsed(v=>advanceVillageClock(v,dt,true,false))},250);
  const reset=()=>{last=performance.now()};document.addEventListener('visibilitychange',reset);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',reset)}
 },[mode,active,reduced]);
 return {mode,setMode,mood:villageMood(mode,elapsed)};
}
