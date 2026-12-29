import {useEffect,useRef,useState} from 'react';
import type {Letter,LetterId} from './learning';
import type {Lang} from './state';
import {LETTER_SHAPES} from './letter-shapes';
import {createLetterVoice,hasVoice,nextTap,withFathah,type LetterTap} from './letter-voice';
import {GUIDE_PORTRAITS} from './rig';
/** Body first, then every dot lands on its own: dots are what tell these letters apart. */
export function LetterShapeArt({id}:{id:LetterId}){
 const {box,body,dots}=LETTER_SHAPES[id],middle=box[0]+box[2]/2;
 return <svg className="letter-art" viewBox={`${middle-510} -740 1020 1180`} aria-hidden="true" focusable="false"><g transform="scale(1,-1)">
  <path className="letter-body" d={body}/>
  {dots.map((d,i)=><path key={i} className={'letter-dot '+(Number(/^M-?\d+[ ,]?(-?\d+)/.exec(d)?.[1])<0?'from-below':'from-above')} style={{animationDelay:.34+i*.17+'s'}} d={d}/>)}
 </g></svg>
}
export function useLetterVoice(){
 const [voice]=useState(createLetterVoice),[on,setOn]=useState(true),[failed,setFailed]=useState(false),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;voice.close()}},[voice]);
 return {on,failed:on&&failed,toggle(){if(on)voice.stop();setOn(!on)},async say(id:LetterId,reading:'name'|'sound'){if(!on)return;const r=await voice.play(id,reading);if(alive.current&&(r==='failed'||r==='ended'))setFailed(r==='failed')}};
}
export type LetterVoice=ReturnType<typeof useLetterVoice>;
export function VoiceToggle({voice,lang}:{voice:LetterVoice;lang:Lang}){
 if(!hasVoice('name'))return null;
 return <>{voice.failed&&<span className="letter-voice-note" role="status">{lang==='id'?'Suara belum bisa diputar di perangkat ini.':'This device could not play the sound.'}</span>}<button className="outline letter-voice-toggle" aria-pressed={voice.on} onClick={voice.toggle}><span aria-hidden="true">{voice.on?'🔊':'🔇'}</span> {lang==='id'?'Suara huruf':'Letter voice'}</button></>
}
export function LiveLetterCards({letters,lang,motion,voice}:{letters:readonly Letter[];lang:Lang;motion:boolean;voice:LetterVoice}){
 const [tap,setTap]=useState<LetterTap|null>(null),[active,setActive]=useState(false),timer=useRef(0),turn=useRef(0);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 const t=(en:string,id:string)=>lang==='id'?id:en;
 function press(l:Letter){
  const next=nextTap(tap,l.id),started=performance.now();turn.current=next.turn;setTap(next);setActive(true);clearTimeout(timer.current);
  void voice.say(l.id,next.reading).then(()=>{if(turn.current!==next.turn)return;timer.current=window.setTimeout(()=>setActive(false),Math.max(0,1500-(performance.now()-started)))});
 }
 return <><div className="arabic-letter-cards" role="group" aria-label={t('Letter cards','Kartu huruf')}>{letters.map(l=>{
  const mine=tap?.id===l.id,live=mine&&active,sound=mine&&tap.reading==='sound';
  return <button key={l.id} className={'arabic-letter-card live-letter'+(live?' speaking':'')+(motion?' still':'')} onClick={()=>press(l)}>
   {live&&!motion&&<span key={'w'+tap.turn} className="letter-waves" aria-hidden="true"><i/><i/><i/></span>}
   <span key={mine?tap.turn:0} className="letter-stage"><LetterShapeArt id={l.id}/></span>
   <span className="letter-name">{l.name[lang]}</span>
   <span className={'letter-reading arabic-glyph'+(sound?' shown':'')} lang="ar" dir="rtl" aria-hidden={!sound}>{withFathah(l.id,l.glyph)}</span>
  </button>})}</div>
  <div className="letter-guide"><img src={active?GUIDE_PORTRAITS.happy:GUIDE_PORTRAITS.curious} alt="" className={active&&!motion?'cheer':''}/><p>{hasVoice('sound')?t('Tap a letter to hear its name. Tap it again for its sound.','Sentuh huruf untuk mendengar namanya. Sentuh lagi untuk mendengar bunyinya.'):hasVoice('name')?t('Tap a letter to hear its name.','Sentuh huruf untuk mendengar namanya.'):t('Tap a letter and watch how its dots land.','Sentuh huruf dan lihat titik-titiknya mendarat.')}</p><VoiceToggle voice={voice} lang={lang}/></div></>
}
