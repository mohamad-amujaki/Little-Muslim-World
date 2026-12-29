// iPhone and iPad treat Web Audio as "ambient": the silent switch mutes it while media files stay
// audible. Sound the child has just asked for is playback, so say so before opening the output.
// Safari 17+ only; every other browser ignores this. Released when the sound owner closes.
type SessionNavigator=Navigator&{audioSession?:{type:string}};
let open=0;
function session(type:'playback'|'auto'){
 try{const s=typeof navigator==='undefined'?undefined:(navigator as SessionNavigator).audioSession;if(s)s.type=type}catch{/* optional */}
}
/** Call from a button press only. Returns null when Web Audio is missing. */
export function openAudio():AudioContext|null{
 if(typeof window==='undefined')return null;
 const Ctor=window.AudioContext||(window as typeof window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
 if(!Ctor)return null;
 session('playback');
 try{const c=new Ctor();open++;return c}catch(e){if(!open)session('auto');throw e}
}
export function closeAudio(c:AudioContext|null){
 if(!c)return;
 void c.close().catch(()=>{});open=Math.max(0,open-1);if(!open)session('auto');
}
