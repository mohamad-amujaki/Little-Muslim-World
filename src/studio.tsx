import type {StudioLighting} from './lighting';
import {extraExpressions} from './kamil-face';
import {clipsFor,movementLabels} from './character-animation';
import {lazy,useEffect,useState} from 'react';
import {LazyVisual} from './lazy-visual';
const LazyStudioScene=lazy(()=>import('./studio-scene').then(m=>({default:m.StudioScene})));
import {studioView,isHuman,ACTOR_NAMES,PORTRAITS,type Actor,type Clip,type Expression} from './rig';
import type {Quality} from './visual';
import {useGame,type Lang} from './state';
const actors=['zayd','maryam','noor'] as const;
const names=ACTOR_NAMES;
const captions={zayd:['Little explorer','Penjelajah kecil'],maryam:['Little creator','Kreator kecil'],noor:['Little star guide','Pemandu bintang']};
const activities=['greet','cheer','share','read'] as const;
type Activity=typeof activities[number];
const socialLabels={greet:{en:'Say hello',id:'Saling menyapa'},cheer:{en:'Celebrate',id:'Bergembira'},share:{en:'Share a gift',id:'Berbagi hadiah'},read:{en:'Read together',id:'Membaca bersama'}};
const forms:Expression[]=['Auto','Neutral','Smile','Blink','Surprise'];
export function Studio({lang,quality,motion,webgl,active,onSelect,initialActor='zayd'}:{lang:Lang;quality:Quality;motion:boolean;webgl:boolean;active:boolean;onSelect:(avatar:'zayd'|'maryam')=>void;initialActor?:Actor}){
 const looks=useGame(s=>s.personalization.looks);
 const t=(en:string,id:string)=>lang==='id'?id:en;
 const [actor,setActor]=useState<Actor>(initialActor),[clip,setClip]=useState<Clip>('Idle'),[expression,setExpression]=useState<Expression>('Auto'),[angle,setAngle]=useState(0),[failed,setFailed]=useState(false);
 const [inspect,setInspect]=useState(false);
 const [portrait,setPortrait]=useState(false);
 const [lighting,setLighting]=useState<StudioLighting>('cinematic');
 const [together,setTogether]=useState(false),[activity,setActivity]=useState<Activity>('greet');
 const view=studioView(actor,inspect,portrait);
 useEffect(()=>{setFailed(false)},[quality]);
 const fallback=together?<div className="studio-trio">{actors.map(a=><figure key={a}><img src={PORTRAITS[a]} alt={names[a]}/><figcaption>{names[a]}</figcaption></figure>)}</div>:<div className="studio-portrait"><img src={PORTRAITS[actor]} alt={t('Rendered model of ','Render model ')+names[actor]}/><span>{t('Rendered model preview','Pratinjau render model')}</span></div>;
 const live=webgl&&quality!=='illustrated'&&!failed;
 const clipLabels=movementLabels;
 const expressionLabels={Auto:'Auto',Neutral:t('Neutral','Netral'),Smile:t('Smile','Senyum'),Blink:t('Blink','Kedip'),Surprise:t('Surprise','Terkejut'),Laugh:t('Laugh','Tertawa'),BrowLift:t('Curious','Penasaran'),LookLeft:t('Eyes ←','Lirik ←'),LookRight:t('Eyes →','Lirik →')};
 return <section className="game-layout character-studio">
 <div className="game-intro"><div><h1>{t('Meet your friends','Kenali sahabatmu')}</h1><p>{t('Choose a friend and try their expressions.','Pilih sahabat, lalu coba berbagai ekspresinya.')}</p></div></div>
 <div className="studio-grid">
 <div className="studio-stage">
 {live?<LazyVisual lang={lang} fallback={fallback} onError={()=>setFailed(true)}><LazyStudioScene lighting={lighting} quality={quality} together={together} view={view} active={active} motion={motion} fallback={fallback} setFailed={setFailed} portrait={portrait} activity={activity} looks={looks} actor={actor} clip={clip} expression={expression} angle={angle}/></LazyVisual>:fallback}
 </div>
 <div className="studio-controls">
 <div><span className="eyebrow">{t('Choose friend','Pilih sahabat')}</span><div className="studio-choices">{actors.map(a=><button key={a} aria-pressed={!together&&actor===a} className={!together&&actor===a?'active':''} onClick={()=>{setTogether(false);setActor(a);setClip('Idle');setInspect(false);setPortrait(false);setExpression('Auto');setAngle(0);setFailed(false)}}><img src={PORTRAITS[a]} alt=""/><strong>{names[a]}</strong></button>)}</div></div>
 <button className="outline full studio-together" aria-pressed={together} onClick={()=>{setTogether(v=>!v);setInspect(false);setPortrait(false);setAngle(0);setFailed(false)}}>{t('All friends together','Semua sahabat bersama')} ✦</button>
 {together?<><h2>{t('A little friendship scene','Adegan persahabatan')}</h2><p>{t('Choose an activity for our three friends.','Pilih aktivitas untuk ketiga sahabat.')}</p><div className="options" role="group" aria-label={t('Together activities','Aktivitas bersama')}>{activities.map(a=><button key={a} aria-pressed={activity===a} onClick={()=>setActivity(a)} disabled={!live||motion}>{socialLabels[a][lang]}</button>)}</div></>:<><h2>{names[actor]}</h2><p>{captions[actor][lang==='id'?1:0]}</p>
 {live&&isHuman(actor)&&<div className="kamil-views" role="group" aria-label={t('Camera','Kamera')}>
  <button aria-pressed={!inspect&&!portrait} onClick={()=>{setInspect(false);setPortrait(false);setAngle(0)}}>{t('Full body','Seluruh tubuh')}</button>
  <button aria-pressed={portrait} onClick={()=>{setInspect(false);setPortrait(true);setClip('Idle');setAngle(15)}}>{t('Face','Wajah')}</button>
  <button aria-pressed={inspect} onClick={()=>{setInspect(true);setPortrait(false);setAngle(0)}}>{t('Greeting','Lihat salam dari dekat')}</button>
 </div>}
 {live&&<div><label>{t('Lighting','Pencahayaan')}</label><div className="options" role="group" aria-label={t('Lighting','Pencahayaan')}>{(['cinematic','daylight'] as const).map(mode=><button key={mode} aria-pressed={lighting===mode} onClick={()=>setLighting(mode)}>{mode==='cinematic'?t('Warm studio','Studio hangat'):t('Daylight','Cahaya siang')}</button>)}</div></div>}
 <div><label>{t('Movement','Gerakan')}</label><div className="options">{clipsFor(actor).map(c=><button key={c} aria-pressed={(view.still?'Wave':clip)===c} disabled={!live||motion} onClick={()=>{setInspect(false);setPortrait(false);setClip(c)}}>{clipLabels[c][lang]}</button>)}</div></div>
 <div><label>{t('Expression','Ekspresi')}</label><div className="options studio-expressions">{[...forms,...extraExpressions].map(f=><button key={f} aria-pressed={expression===f} disabled={!live} onClick={()=>setExpression(f)}>{expressionLabels[f]}</button>)}</div></div>
 <label className="studio-rotate">{t('Turn model','Putar model')}<input type="range" min={-180} max={180} step={15} disabled={!live} value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label></>}
 {!live&&<p className="small-note">{t('Live animation needs WebGL2. This is a still render of the actual model.','Animasi langsung membutuhkan WebGL2. Ini render diam dari model aktual.')}</p>}
 {motion&&live&&<p className="small-note">{t('Reduced motion is enabled. Expressions can still be selected.','Mode kurangi gerak aktif. Ekspresi masih bisa dipilih.')}</p>}
 {!together&&actor!=='noor'&&<button className="primary full" onClick={()=>onSelect(actor)}>{t('Play as ','Bermain sebagai ')}{names[actor]}</button>}
 </div></div></section>
}
