// Human letter recordings bundled with the game: no speech synthesis, network voice or microphone.
// A missing recording is simply silent; the letter still moves and shows its written name.
import type {LetterId} from './learning';
export type Reading='name'|'sound';
export type LetterTap={id:LetterId;reading:Reading;turn:number};
const files=import.meta.glob<string>('./assets/letters/*.mp3',{eager:true,query:'?url',import:'default'});
export const clipUrl=(id:LetterId,reading:Reading):string|undefined=>files[`./assets/letters/${id}-${reading}.mp3`];
export const hasVoice=(reading:Reading)=>Object.keys(files).some(f=>f.endsWith(`-${reading}.mp3`));
/** First tap says the letter's name. Once sound recordings exist, the next tap on it says its sound. */
export function nextTap(last:LetterTap|null,id:LetterId,sounds=hasVoice('sound')):LetterTap{
 return {id,reading:sounds&&last?.id===id&&last.reading==='name'?'sound':'name',turn:(last?.turn??0)+1};
}
/** The letter with fathah; alif carries a hamza because a bare alif has no sound of its own. */
export const withFathah=(id:LetterId,glyph:string)=>(id==='alif'?'أ':glyph)+'\u064e';
// Web Audio on fetched bytes, not an <audio> element: iPhone media elements need HTTP range
// replies, which neither the offline cache nor the static host gives.
export function createLetterVoice(){
 let ctx:AudioContext|null=null,playing:AudioBufferSourceNode|null=null,token=0;
 const ready=new Map<string,Promise<AudioBuffer>>();
 const stop=()=>{token++;const p=playing;playing=null;try{p?.stop()}catch{/* already ended */}};
 return {
  /** Call from a tap. Resolves true when the recording ends, or false if nothing plays. */
  async play(id:LetterId,reading:Reading):Promise<boolean>{
   stop();const url=clipUrl(id,reading),mine=token;
   if(!url||typeof AudioContext==='undefined')return false;
   try{
    const c=ctx??=new AudioContext();void c.resume().catch(()=>{});
    let clip=ready.get(url);
    if(!clip){clip=fetch(url).then(r=>{if(!r.ok)throw new Error('Letter recording unavailable');return r.arrayBuffer()}).then(b=>c.decodeAudioData(b));ready.set(url,clip);clip.catch(()=>ready.delete(url))}
    const buffer=await clip;if(mine!==token)return false;
    return await new Promise<boolean>(done=>{const s=c.createBufferSource();s.buffer=buffer;s.connect(c.destination);s.onended=()=>done(mine===token);playing=s;s.start()});
   }catch{return false}
  },
  stop,
  close(){stop();const old=ctx;ctx=null;ready.clear();void old?.close().catch(()=>{})}
 };
}
