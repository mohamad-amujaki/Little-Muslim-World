import {useEffect,useRef,useState} from 'react';
import {ACTOR_NAMES,PORTRAITS,VILLAGE_ART} from './rig';
import type {Lang} from './state';
import type {Avatar} from './visual';
import {playtest} from './analytics';
export const WELCOME_KEY='lmw-welcome-v1';
export const GUIDE_STEPS=['welcome','friend','explore'] as const;
export type GuideStep=0|1|2;
export function changeGuideStep(step:GuideStep,delta:-1|1):GuideStep{return Math.min(2,Math.max(0,step+delta)) as GuideStep}
export function shouldShowWelcome(seen:string|null,legacy:unknown){
 if(seen==='1')return false;
 return !(legacy!==null&&typeof legacy==='object'&&(legacy as {version?:unknown}).version===1);
}
export function firstWelcome(){try{let save:unknown=null;try{save=JSON.parse(localStorage.getItem('lmw-save-v1')||'null')}catch{}return shouldShowWelcome(localStorage.getItem(WELCOME_KEY),save)}catch{return true}}
export function markWelcome(){try{localStorage.setItem(WELCOME_KEY,'1')}catch{}}
export function clearWelcome(){try{localStorage.removeItem(WELCOME_KEY)}catch{}}
type Props={lang:Lang;avatar:Avatar;motion:boolean;onAvatar:(a:Avatar)=>void;onDone:(destination:'hub'|'explore')=>void};
export function Onboarding({lang,avatar,motion,onAvatar,onDone}:Props){
 const t=(en:string,id:string)=>lang==='id'?id:en,[step,setStep]=useState<GuideStep>(0);
 const title=useRef<HTMLHeadingElement>(null),seen=useRef(new Set<GuideStep>()),started=useRef(false),closed=useRef(false);
 useEffect(()=>{if(!started.current){started.current=true;playtest.record('guideStarted')}if(!seen.current.has(step)){seen.current.add(step);playtest.record((['guideWelcome','guideFriend','guideExplore'] as const)[step])}title.current?.focus({preventScroll:true})},[step]);
 const finish=(skip:boolean,dest:'hub'|'explore')=>{if(closed.current)return;closed.current=true;playtest.record(skip?'guideSkipped':'guideCompleted');onDone(dest)};
 const subtitles=[t('A little world of learning and kindness','Dunia kecil penuh belajar dan kebaikan'),t('Choose a friend to explore with','Pilih sahabat untuk berpetualang'),t('Your own adventure, at your own pace','Petualanganmu, dengan ritmemu sendiri')];
 return <section className={'welcome-guide '+(motion?'guide-still':'')} aria-label={t('Welcome tour with Noor','Tur sambutan bersama Noor')}>
  <div className={'guide-visual guide-scene-'+step} aria-hidden="true">
    <img className="guide-village-img" src={VILLAGE_ART} alt="" fetchPriority="high"/>
    <div className="guide-shade"/>
    <div className="guide-visual-caption"><span>☾</span><strong>Little Muslim World</strong><small>{subtitles[step]}</small></div>
    <div className="guide-noor"><img src={PORTRAITS.noor} alt=""/><span>Noor ✦</span></div>
    {step===1&&<div className="guide-friends">{(['zayd','maryam'] as const).map(a=><img key={a} src={PORTRAITS[a]} alt=""/>)}</div>}
  </div>
  <div className="guide-panel">
   <div className="guide-top"><span>{t('Welcome tour','Tur sambutan')} · {step+1}/3</span><button className="guide-skip" onClick={()=>finish(true,'hub')}>{t('Skip to village','Lewati ke desa')} →</button></div>
   <div className="guide-dots" role="progressbar" aria-label={t('Tour progress','Progres tur')} aria-valuemin={1} aria-valuemax={3} aria-valuenow={step+1}>{GUIDE_STEPS.map((s,i)=><span key={s} className={i<=step?'filled':''}/>)}</div>
   <div className="guide-copy" key={step}>
    {step===0?<><h1 ref={title} tabIndex={-1} data-screen-heading>{t('Assalamu Alaikum!','Assalamu Alaikum!')}</h1><p className="guide-lead">{t('I’m Noor, your little village guide.','Aku Noor, pemandu kecil desamu.')}</p><p>{t('Come discover stories, play together and learn at your own pace. You can stop or return anytime.','Ayo temukan cerita, bermain bersama, dan belajar santai. Kamu bisa berhenti atau kembali kapan saja.')}</p></>:step===1?<><h1 ref={title} tabIndex={-1} data-screen-heading>{t('Meet your friends','Kenali sahabatmu')}</h1><p>{t('Pick Kamil or Maryam. You can change your choice later.','Pilih Kamil atau Maryam. Kamu bisa mengganti pilihan nanti.')}</p><div className="guide-avatars" role="group" aria-label={t('Choose your character','Pilih karaktermu')}>{(['zayd','maryam'] as const).map(a=><button key={a} aria-pressed={avatar===a} onClick={()=>onAvatar(a)}><img src={PORTRAITS[a]} alt=""/><strong>{ACTOR_NAMES[a]}</strong><small>{avatar===a?t('✓ Selected','✓ Dipilih'):t('Choose','Pilih')}</small></button>)}</div></>:<><h1 ref={title} tabIndex={-1} data-screen-heading>{t('Let’s explore!','Ayo jelajahi desa!')}</h1><p>{t('Tap a place or use arrows to walk. When you are near a friend, choose Interact. Noor can help you find a story.','Sentuh tempat atau gunakan panah untuk berjalan. Saat dekat sahabat, pilih Interaksi. Noor bisa membantumu menemukan cerita.')}</p><div className="guide-instructions"><div><span aria-hidden="true">↖</span><strong>{t('Tap a place','Sentuh tempat')}</strong><small>{t('Walk there automatically','Berjalan ke sana otomatis')}</small></div><div><span aria-hidden="true">↑ ← ↓ →</span><strong>{t('Move freely','Berjalan bebas')}</strong><small>{t('Touch or keyboard','Sentuh atau keyboard')}</small></div><div><span aria-hidden="true">✦</span><strong>{t('Say hello','Sapa sahabat')}</strong><small>{t('Find a story with Noor','Temukan cerita bersama Noor')}</small></div></div></>}
   </div>
   <div className="guide-actions">{step>0&&<button className="outline" onClick={()=>setStep(s=>changeGuideStep(s,-1))}>‹ {t('Back','Kembali')}</button>}{step<2?<button className="primary" onClick={()=>setStep(s=>changeGuideStep(s,1))}>{t('Continue','Lanjut')} →</button>:<button className="primary" onClick={()=>finish(false,'explore')}>{t('Explore with Noor','Jelajahi bersama Noor')} →</button>}</div>
   {step===2&&<button className="guide-home" onClick={()=>finish(false,'hub')}>{t('Go to village home instead','Ke beranda desa saja')}</button>}
  </div>
 </section>
}
