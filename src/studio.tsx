import type {StudioLighting} from './lighting';
import {extraExpressions} from './kamil-face';
import {useEffect,useState} from 'react';
import {SceneCanvas} from './scene';
import {PremiumActor} from './premium';
import {studioView,isHuman,ACTOR_NAMES,PORTRAITS,type Actor,type Clip,type Expression} from './rig';
import type {Avatar,Quality} from './visual';
import {useGame,type Lang} from './state';
const actors=['zayd','maryam','noor'] as const;
const names=ACTOR_NAMES;
const captions={zayd:['Little explorer','Penjelajah kecil'],maryam:['Little creator','Kreator kecil'],noor:['Little star guide','Pemandu bintang']};
const clips:Clip[]=['Idle','Walk','Wave'];
const forms:Expression[]=['Auto','Neutral','Smile','Blink','Surprise'];
function Failure({onFail}:{onFail:()=>void}){useEffect(()=>{onFail()},[onFail]);return null}
export function Studio({lang,quality,motion,webgl,active,onSelect,initialActor='zayd'}:{lang:Lang;quality:Quality;motion:boolean;webgl:boolean;active:boolean;onSelect:(avatar:'zayd'|'maryam')=>void;initialActor?:Avatar}){
 const looks=useGame(s=>s.personalization.looks);
 const t=(en:string,id:string)=>lang==='id'?id:en;
 const [actor,setActor]=useState<Actor>(initialActor),[clip,setClip]=useState<Clip>('Idle'),[expression,setExpression]=useState<Expression>('Auto'),[angle,setAngle]=useState(0),[failed,setFailed]=useState(false);
 const [inspect,setInspect]=useState(false);
 const [portrait,setPortrait]=useState(false);
 const [lighting,setLighting]=useState<StudioLighting>('cinematic');
 const view=studioView(actor,inspect,portrait);
 useEffect(()=>{setFailed(false)},[quality]);
 const fallback=<div className="studio-portrait"><img src={PORTRAITS[actor]} alt={t('Rendered model of ','Render model ')+names[actor]}/><span>{t('Rendered model preview','Pratinjau render model')}</span></div>;
 const live=webgl&&quality!=='illustrated'&&!failed;
 const clipLabels={Idle:t('Idle','Diam'),Walk:t('Walk','Jalan'),Wave:t('Wave','Sapa')};
 const expressionLabels={Auto:'Auto',Neutral:t('Neutral','Netral'),Smile:t('Smile','Senyum'),Blink:t('Blink','Kedip'),Surprise:t('Surprise','Terkejut'),Laugh:t('Laugh','Tertawa'),BrowLift:t('Curious','Penasaran'),LookLeft:t('Eyes ←','Lirik ←'),LookRight:t('Eyes →','Lirik →')};
 return <section className="game-layout character-studio">
 <div className="game-intro"><div><h1>{t('Meet your friends','Kenali sahabatmu')}</h1><p>{t('Choose a friend and try their expressions.','Pilih sahabat, lalu coba berbagai ekspresinya.')}</p></div></div>
 <div className="studio-grid">
 <div className="studio-stage">
 {live?<SceneCanvas studio lighting={isHuman(actor)?lighting:'daylight'} quality={quality} framing={view.framing} active={active} motion={motion} fallback={<><Failure onFail={()=>setFailed(true)}/>{fallback}</>}>
 {!view.still&&!portrait&&<mesh position={[0,-.045,0]} receiveShadow><cylinderGeometry args={[.73,.78,.09,36]}/><meshStandardMaterial color="#d4c89f" roughness={.83}/></mesh>}
 <PremiumActor actor={actor} p={view.offset} holdWave={view.still} look={actor==='noor'?undefined:looks[actor]} clip={clip} expression={expression} rotation={angle*Math.PI/180} scale={actor==='noor'?1.9:1} motion={motion} fallback={<Failure onFail={()=>setFailed(true)}/>} loadingFallback={<group/>}/>
 </SceneCanvas>:fallback}
 </div>
 <div className="studio-controls">
 <div><span className="eyebrow">{t('Choose friend','Pilih sahabat')}</span><div className="studio-choices">{actors.map(a=><button key={a} aria-pressed={actor===a} className={actor===a?'active':''} onClick={()=>{setActor(a);setInspect(false);setPortrait(false);setExpression('Auto');setAngle(0);setFailed(false)}}><img src={PORTRAITS[a]} alt=""/><strong>{names[a]}</strong></button>)}</div></div>
 <h2>{names[actor]}</h2><p>{captions[actor][lang==='id'?1:0]}</p>
 {live&&isHuman(actor)&&<div className="kamil-views" role="group" aria-label={t('Camera','Kamera')}>
  <button aria-pressed={!inspect&&!portrait} onClick={()=>{setInspect(false);setPortrait(false);setAngle(0)}}>{t('Full body','Seluruh tubuh')}</button>
  <button aria-pressed={portrait} onClick={()=>{setInspect(false);setPortrait(true);setClip('Idle');setAngle(15)}}>{t('Face','Wajah')}</button>
  <button aria-pressed={inspect} onClick={()=>{setInspect(true);setPortrait(false);setAngle(0)}}>{t('Greeting','Lihat salam dari dekat')}</button>
 </div>}
 {live&&isHuman(actor)&&<div><label>{t('Lighting','Pencahayaan')}</label><div className="options" role="group" aria-label={t('Lighting','Pencahayaan')}>{(['cinematic','daylight'] as const).map(mode=><button key={mode} aria-pressed={lighting===mode} onClick={()=>setLighting(mode)}>{mode==='cinematic'?t('Warm studio','Studio hangat'):t('Daylight','Cahaya siang')}</button>)}</div></div>}
 <div><label>{t('Movement','Gerakan')}</label><div className="options">{clips.map(c=><button key={c} aria-pressed={(view.still?'Wave':clip)===c} disabled={!live||motion} onClick={()=>{setInspect(false);setPortrait(false);setClip(c)}}>{clipLabels[c]}</button>)}</div></div>
 <div><label>{t('Expression','Ekspresi')}</label><div className="options studio-expressions">{(isHuman(actor)?[...forms,...extraExpressions]:forms).map(f=><button key={f} aria-pressed={expression===f} disabled={!live} onClick={()=>setExpression(f)}>{expressionLabels[f]}</button>)}</div></div>
 <label className="studio-rotate">{t('Turn model','Putar model')}<input type="range" min={-180} max={180} step={15} disabled={!live} value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label>
 {!live&&<p className="small-note">{t('Live animation needs WebGL2. This is a still render of the actual model.','Animasi langsung membutuhkan WebGL2. Ini render diam dari model aktual.')}</p>}
 {motion&&live&&<p className="small-note">{t('Reduced motion is enabled. Expressions can still be selected.','Mode kurangi gerak aktif. Ekspresi masih bisa dipilih.')}</p>}
 {actor!=='noor'&&<button className="primary full" onClick={()=>onSelect(actor)}>{t('Play as ','Bermain sebagai ')}{names[actor]}</button>}
 </div></div></section>
}
