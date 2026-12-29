// Human letter recordings bundled with the game: no speech synthesis, network voice or microphone.
// A missing recording is simply silent; the letter still moves and shows its written name.
import type {LetterId} from './learning';
export type Reading='name'|'sound';
export type LetterTap={id:LetterId;reading:Reading;turn:number};
const files=import.meta.glob<string>('./assets/letters/*.mp3',{eager:true,query:'?url',import:'default'});
export const clipUrl=(id:LetterId,reading:Reading):string|undefined=>files[`./assets/letters/${id}-${reading}.mp3`];
export const hasVoice=Object.keys(files).length>0;
/** First tap says the letter's name, the next tap on the same letter its sound, then the name again. */
export function nextTap(last:LetterTap|null,id:LetterId):LetterTap{
 return {id,reading:last?.id===id&&last.reading==='name'?'sound':'name',turn:(last?.turn??0)+1};
}
/** The letter with fathah; alif carries a hamza because a bare alif has no sound of its own. */
export const withFathah=(id:LetterId,glyph:string)=>(id==='alif'?'أ':glyph)+'\u064e';
export function createLetterVoice(){
 let audio:HTMLAudioElement|null=null,token=0;
 const stop=()=>{token++;audio?.pause()};
 return {
  /** Call from a tap. Resolves when the recording ends, or false straight away if nothing plays. */
  play(id:LetterId,reading:Reading):Promise<boolean>{
   stop();const url=clipUrl(id,reading),mine=token;
   if(!url||typeof Audio==='undefined')return Promise.resolve(false);
   const a=audio??=new Audio();a.src=url;
   return new Promise(done=>{
    a.onended=()=>done(mine===token);a.onpause=a.onerror=()=>done(false);
    a.play().catch(()=>done(false));
   });
  },
  stop
 };
}
