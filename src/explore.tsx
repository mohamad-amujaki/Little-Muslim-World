import {playtest} from './analytics';
import {cameraEase} from './device-optimization';
import React,{useCallback,useEffect,useRef,useState,Suspense,type MutableRefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Vector3} from 'three';
import {SceneCanvas} from './scene';
import {PremiumActor} from './premium';
import {ACTOR_NAMES,PORTRAITS,GUIDE_PORTRAITS,type Actor} from './rig';
import {angularDifference,greetingDuration} from './character-animation';
import {createCompanion,greetCompanion,stepCompanion,companionVisualChanged,suggestStory,toward,type Companion} from './companion';
import {bounds,spawn,places,obstacles,move,follow,nearestPlace,findRoute,distance,type Point,type Place} from './navigation';
import {useGame,type Game,type Lang} from './state';
import {VillagePersonalDecor,MapPersonalDecor,PortraitLook} from './personalization-art';
import type {Personalization} from './progression';
import {isQuest,questById,finished,stepOf,type QuestId,type QuestSave} from './quests';
import {VillageStoryDecor,MapStoryDecor} from './story-decor';
import type {Avatar,Quality} from './visual';
import {VillageModel,LivingEffects} from './village-environment';
import {initialActivities,nearSite,interactSite,sites,lightsOn,type Mood,type VillageActivities,type VillageMode,type SiteId} from './village-mood';
import {useVillageClock} from './village-clock';
import {useVillageAmbience} from './village-ambience';
import {advancePatrol,patrolAt} from './village-patrol';
type Snapshot={point:Point;route:Point[];moving:boolean;facing:number;companion:Companion;greeting:number;patrolTime:number};
type Props={lang:Lang;avatar:Avatar;motion:boolean;webgl:boolean;quality:Quality;blocked:boolean;position:MutableRefObject<Point>;onPlay:(game:Game)=>void;notice:string;decorations:number;quests:QuestSave;destination:QuestId|null;onStory:(id:QuestId)=>void;onJournal:()=>void;onBuilder:()=>void;onArabic:()=>void};
const copy:Record<string,[string,string,string,string,Game?]>={
 noor:['We can explore together or take a little break. Choose any place on the map.','Kita bisa menjelajah bersama atau beristirahat sejenak. Pilih tempat mana saja di peta.','I am Noor, your village guide.','Aku Noor, pemandu desamu.'],
 friend:['A smile and a kind word can brighten someone’s day.','Senyum dan kata yang baik bisa menyenangkan hati seseorang.','Let’s spread kindness together!','Ayo sebarkan kebaikan bersama!'],
 chef:['Help me count fruit and prepare a colourful plate for iftar.','Bantu aku menghitung buah dan menyiapkan piring warna-warni untuk iftar.','Ready to help in the kitchen?','Siap membantu di dapur?','chef'],
 dash:['Follow the path and collect lanterns. Watch for obstacles!','Ikuti jalur dan kumpulkan lentera. Perhatikan rintangan!','Let’s go on a lantern adventure.','Ayo berpetualang mencari lentera.','dash'],
 garden:['Let’s decorate a little garden and make the village feel welcoming.','Ayo menghias taman kecil dan membuat desa terasa ramah.','Every little act of care matters.','Setiap tindakan kecil yang baik berarti.','garden'],
 mosque:['This is the village mosque, a place where people gather to worship.','Ini masjid desa, tempat orang berkumpul untuk beribadah.','We can speak gently and respect others here.','Kita bisa berbicara lembut dan menghormati orang lain di sini.'],
 cottage:['Welcome! Helping family and neighbours is a lovely way to show care.','Selamat datang! Membantu keluarga dan tetangga adalah cara yang baik untuk menunjukkan kepedulian.','Where would you like to explore next?','Ke mana kamu ingin menjelajah berikutnya?']
};
const keys:Record<string,Point>={ArrowUp:{x:0,z:-1},w:{x:0,z:-1},ArrowDown:{x:0,z:1},s:{x:0,z:1},ArrowLeft:{x:-1,z:0},a:{x:-1,z:0},ArrowRight:{x:1,z:0},d:{x:1,z:0}};
const pct=(p:Point)=>({left:((p.x+8.2)/16.4*100)+'%',top:((p.z+6.5)/13*100)+'%'});
function LoadingWorld(){return <group><mesh position={[0,-.22,0]}><boxGeometry args={[16.4,.45,13]}/><meshStandardMaterial color="#93bd8c"/></mesh>{obstacles.map(o=><mesh key={o.id} position={[o.x,.45,o.z]}><boxGeometry args={[o.hx*2,.9,o.hz*2]}/><meshStandardMaterial color="#e4c8a2"/></mesh>)}</group>}
function FollowCamera({point,motion}:{point:Point;motion:boolean}){
 const {camera}=useThree();const current=useRef(new Vector3(point.x,0,point.z)),target=useRef(new Vector3());
 useFrame((_,dt)=>{const next=target.current.set(point.x,0,point.z);current.current.lerp(next,motion?1:cameraEase(dt));const c=current.current;camera.position.set(c.x,12.8,c.z+7.4);camera.lookAt(c.x,0,c.z);});
 return null;
}
function SimpleActor({p,actor}:{p:Point;actor:Actor}){return <group position={[p.x,.06,p.z]}><mesh position={[0,.36,0]}><capsuleGeometry args={[.20,.3,4,8]}/><meshStandardMaterial color={actor==='maryam'?'#c084ab':actor==='noor'?'#f3c667':'#4e9e8e'}/></mesh><mesh position={[0,.81,0]}><sphereGeometry args={[.23,12,10]}/><meshStandardMaterial color="#e4bb8c"/></mesh></group>}
function World({s,avatar,motion,onRoute,decorations,displayed,personalization,mood,activities}:{s:Snapshot;avatar:Avatar;motion:boolean;onRoute:(p:Point)=>void;decorations:number;displayed:QuestId[];personalization:Personalization;mood:Mood;activities:VillageActivities}){
 const friend=avatar==='zayd'?'maryam':'zayd';const npc=(id:string)=>places.find(p=>p.id===id)!;const target=s.route.at(-1);
 const patrol=patrolAt(s.patrolTime),friendPoint=patrol.point,friendNear=distance(s.point,npc('friend'))<1.8;const noorNear=distance(s.point,s.companion.point)<2.35;
 const friendYaw=friendNear?toward(friendPoint,s.point):patrol.yaw;const gazePoint=friendNear?friendPoint:noorNear?s.companion.point:null;
 return <><FollowCamera point={s.point} motion={motion}/><Suspense fallback={<LoadingWorld/>}><VillageModel mood={mood} activities={activities} motion={motion}/><LivingEffects mood={mood} activities={activities} motion={motion}/></Suspense>
 <mesh position={[0,.067,0]} rotation={[-Math.PI/2,0,0]} onClick={e=>{e.stopPropagation();onRoute({x:e.point.x,z:e.point.z})}}><planeGeometry args={[16.3,12.9]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
 {places.map(p=><group key={p.id} position={[p.x,.075,p.z]}><mesh rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.34,.44,24]}/><meshBasicMaterial color={p.id==='noor'||p.id==='friend'?'#fff5a0':'#f7f5df'} transparent opacity={.94}/></mesh></group>)}
 {target&&<mesh position={[target.x,.085,target.z]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.19,.31,20]}/><meshBasicMaterial color="#f6b52e" depthTest={false}/></mesh>}
 <PremiumActor actor={avatar} smoothFacing look={personalization.looks[avatar]} p={[s.point.x,.06,s.point.z]} scale={.73} clip={s.moving?'Walk':s.greeting>0?'Wave':'Idle'} gaze={gazePoint?angularDifference(toward(s.point,gazePoint),s.facing):undefined} rotation={s.facing} motion={motion} fallback={<SimpleActor p={s.point} actor={avatar}/>}/>
 <PremiumActor actor="noor" p={[s.companion.point.x,.20,s.companion.point.z]} scale={.93} smoothFacing rotation={s.companion.facing} clip={s.companion.mode==='greet'?'Wave':s.companion.mode==='follow'?'Walk':'Idle'} gaze={noorNear?0:undefined} motion={motion} fallback={<SimpleActor p={s.companion.point} actor="noor"/>}/>
 <PremiumActor actor={friend} p={[friendPoint.x,.06,friendPoint.z]} smoothFacing rotation={friendYaw} scale={.73} clip={friendNear?(s.greeting>0?'Wave':'Idle'):patrol.walking&&!motion?'Walk':'Idle'} gaze={friendNear?0:undefined} motion={motion} fallback={<SimpleActor p={friendPoint} actor={friend}/>}/>
 <VillageStoryDecor ids={displayed}/><VillagePersonalDecor value={personalization}/>
 {Array.from({length:decorations},(_,i)=><group key={i} position={[-6.8+i*.60,.66,5.0]}><mesh><boxGeometry args={[.18,.25,.17]}/><meshStandardMaterial color="#f5bd5c" emissive="#e7ab31" emissiveIntensity={.3}/></mesh><mesh position={[0,-.35,0]}><cylinderGeometry args={[.025,.04,.65,8]}/><meshStandardMaterial color="#936d4f"/></mesh></group>)}</>;
}
function MapView({s,avatar,lang,route,choose,displayed,personalization,mood,activities}:{s:Snapshot;avatar:Avatar;lang:Lang;route:(p:Point)=>void;choose:(p:Place)=>void;displayed:QuestId[];personalization:Personalization;mood:Mood;activities:VillageActivities}){
 return <div className={"explore-map "+(mood.night>.65?"map-night":mood.night>.15?"map-golden":"")} aria-label={lang==='id'?'Peta desa interaktif':'Interactive village map'} onClick={e=>{const el=e.currentTarget,r=el.getBoundingClientRect();route({x:(e.clientX-r.left-el.clientLeft)/el.clientWidth*16.4-8.2,z:(e.clientY-r.top-el.clientTop)/el.clientHeight*13-6.5})}}>
 <div className="map-lane north"/><div className="map-lane south"/><div className="map-lane vertical"/><div className="map-lane side west"/><div className="map-lane side east"/><div className="map-plaza"/>
 {obstacles.map(o=><div key={o.id} className={'map-building '+o.id} style={{...pct(o),width:o.hx*2/16.4*100+'%',height:o.hz*2/13*100+'%'}}><span>{({kitchen:'🍎',dash:'🏮',mosque:'☾',garden:'🌱',cottage:'⌂',fountain:'≈'} as Record<string,string>)[o.id]}</span></div>)}
 {s.route.at(-1)&&<div className="map-destination" style={pct(s.route.at(-1)!)} aria-hidden="true"/>}
 {places.map(p=><button className={'map-place '+(nearestPlace(s.point)?.id===p.id?'near':'')} key={p.id} style={pct(p)} aria-label={(lang==='id'?'Ke ':'Go to ')+(lang==='id'?p.idn:p.en)} onClick={e=>{e.stopPropagation();choose(p)}}>{p.icon}</button>)}
 {[[-7.35,-2.15],[-7.35,2.14],[7.35,-2.15],[7.35,2.14],[-2.25,5.75],[2.25,5.75]].map(([x,z],i)=><span key={i} aria-hidden="true" className={'map-lamp '+(lightsOn(activities,mood.night)?'lit':'')} style={pct({x,z})}/>)}<div aria-hidden="true" className={"map-fountain-state "+(activities.fountain?"flowing":"")} style={pct({x:0,z:0})}>≈</div><div aria-hidden="true" className="map-friend" style={pct(patrolAt(s.patrolTime).point)}><img src={PORTRAITS[avatar==='zayd'?'maryam':'zayd']} alt=""/></div>{activities.watered&&<span className="map-watered" style={pct({x:-5,z:4.3})} aria-hidden="true">🌼</span>}<MapStoryDecor ids={displayed} lang={lang}/><MapPersonalDecor value={personalization} lang={lang}/>
 <div className="map-companion" style={pct(s.companion.point)} aria-label="Noor"><img src={PORTRAITS.noor} alt="Noor"/></div>
 <div className="map-player" style={pct(s.point)} aria-label={avatar}><img src={PORTRAITS[avatar]} alt=""/><PortraitLook look={personalization.looks[avatar]} lang={lang}/><i style={{transform:'rotate('+(-s.facing*180/Math.PI+180)+'deg)'}}>▲</i></div>
 <span className="map-mode">{lang==='id'?'Peta interaktif 2D':'Interactive 2D map'}</span></div>;
}
export function Explore({lang,avatar,motion,webgl,quality,blocked,position,onPlay,notice,decorations,quests,destination,onStory,onJournal,onBuilder,onArabic}:Props){
 const personalization=useGame(s=>s.personalization);
 const t=(en:string,id:string)=>lang==='id'?id:en;
 const startPlace=destination?places.find(p=>p.id===destination):undefined;
 const [initial]=useState<Snapshot>(()=>({point:position.current,route:startPlace?findRoute(position.current,startPlace):[],moving:false,facing:Math.PI,companion:createCompanion(),greeting:0,patrolTime:0}));const state=useRef<Snapshot>(initial);const [s,setS]=useState(initial);
 const [dialog,setDialog]=useState<Place|null>(null),[status,setStatus]=useState('');const active=!blocked&&!dialog;
 const [activities,setActivities]=useState(initialActivities);const {mode,setMode,mood}=useVillageClock(active,motion);const ambience=useVillageAmbience(s.point,mood.night,activities.fountain,active);
 const input=useRef(new Map<string,Point>()),touch=useRef(new Map<number,Point>());const dialogueClose=useRef<HTMLButtonElement>(null),interactRef=useRef<HTMLButtonElement>(null),noorTalkRef=useRef<HTMLButtonElement>(null),dialogFromNoor=useRef(false);
 const publish=useCallback(()=>{position.current=state.current.point;setS({...state.current})},[position]);
 const cancelInput=useCallback(()=>{input.current.clear();touch.current.clear();state.current={...state.current,route:[],moving:false};publish()},[publish]);
 const talk=useCallback(()=>{const place=nearestPlace(state.current.point);if(!place||blocked||dialog)return;cancelInput();dialogFromNoor.current=false;if(place.id==='noor')playtest.record('noorTalked');setDialog(place)},[blocked,dialog,cancelInput]);
 useEffect(()=>{if(!active){cancelInput();return}let raf=0,last=0,lastPublish=0,published=state.current;
 const tick=(now:number)=>{const dt=last?Math.min((now-last)/1000,.12):0;last=now;
  if(!document.hidden){const old=state.current,dirs=[...input.current.values(),...touch.current.values()];let p=old.point,r=old.route;
   if(dirs.length){r=[];p=move(p,dirs.reduce((a,b)=>({x:a.x+b.x,z:a.z+b.z}),{x:0,z:0}),dt)}
   else if(r.length){const f=follow(p,r,dt);p=f.point;r=f.route}
   const moving=distance(p,old.point)>.0001;const facing=moving?Math.atan2(p.x-old.point.x,p.z-old.point.z):old.facing;
   const companion=stepCompanion(old.companion,{point:p,moving,facing},dt);
   state.current={point:p,route:r,moving,facing,companion,greeting:moving?0:Math.max(0,old.greeting-dt),patrolTime:advancePatrol(old.patrolTime,dt,p,active,motion)};
   if(now-lastPublish>=32&&(distance(state.current.point,published.point)>.0001||state.current.moving!==published.moving||state.current.route!==published.route||state.current.facing!==published.facing||companionVisualChanged(companion,published.companion)||(state.current.greeting>0)!==(published.greeting>0)||Math.floor(state.current.patrolTime*12)!==Math.floor(published.patrolTime*12))){publish();published=state.current;lastPublish=now}
  }raf=requestAnimationFrame(tick)};
 raf=requestAnimationFrame(tick);const clear=()=>{cancelInput();last=0};window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);return()=>{cancelAnimationFrame(raf);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',clear);input.current.clear();touch.current.clear()};
 },[active,cancelInput,publish,motion]);
 useEffect(()=>{if(!active)return;const down=(e:KeyboardEvent)=>{if(e.ctrlKey||e.metaKey||e.altKey||(e.target instanceof HTMLElement&&!!e.target.closest('button,input,textarea,select,a,[contenteditable=true]')&&!e.target.closest('.direction-pad,.explore-stage')))return;
 const k=e.key.length===1?e.key.toLowerCase():e.key;if(keys[k]){e.preventDefault();input.current.set(k,keys[k]);state.current.route=[];setStatus('')}else if(k==='e'){e.preventDefault();if(!e.repeat)talk()}};
 const up=(e:KeyboardEvent)=>{input.current.delete(e.key.length===1?e.key.toLowerCase():e.key)};
 window.addEventListener('keydown',down);window.addEventListener('keyup',up);return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up)};
 },[active,talk]);
 useEffect(()=>{if(dialog&&!blocked)dialogueClose.current?.focus()},[dialog,blocked]);
 function dismiss(){setDialog(null);requestAnimationFrame(()=>{(dialogFromNoor.current?noorTalkRef.current:interactRef.current)?.focus()})}
 function routeTo(p:Point){if(!active)return;input.current.clear();touch.current.clear();const r=findRoute(state.current.point,p);state.current={...state.current,route:r};publish();setStatus(r.length?'route':'blocked')}
 function choose(p:Place){routeTo(p)}
 function reset(){cancelInput();state.current={point:{...spawn},route:[],moving:false,facing:Math.PI,companion:createCompanion(state.current.companion.enabled),greeting:0,patrolTime:0};publish();setStatus('')}
 function toggleCompanion(){if(!active)return;state.current={...state.current,companion:createCompanion(!state.current.companion.enabled)};publish()}
 function talkNoor(){if(!active)return;cancelInput();dialogFromNoor.current=true;playtest.record('noorTalked');setDialog(places.find(p=>p.id==='noor')!)}
 function greet(){if(!active)return;playtest.record('greetings');cancelInput();const previous=state.current;const f=places.find(p=>p.id==='friend')!;const point=distance(previous.point,f)<1.8?f:previous.companion.point;state.current={...previous,greeting:greetingDuration,facing:toward(previous.point,point,previous.facing),companion:greetCompanion(previous.companion)};publish()}
 const suggestion=suggestStory(quests);function followSuggestion(){if(!active)return;if(!suggestion){onJournal();return}if(suggestion==='noor'){talkNoor();return}routeTo(places.find(p=>p.id===suggestion)!)}
 const near=nearestPlace(s.point);const speaker=dialog?.id==='friend'?ACTOR_NAMES[avatar==='zayd'?'maryam':'zayd']:dialog?.id==='noor'?'Noor':dialog?(lang==='id'?dialog.idn:dialog.en):'';
 const map=<MapView s={s} avatar={avatar} lang={lang} route={routeTo} choose={choose} displayed={quests.displayed} personalization={personalization} mood={mood} activities={activities}/>;
 const dialogQuest=dialog&&isQuest(dialog.id)?questById(dialog.id):null;
 const pad=(k:string,label:string,symbol:string)=><button type="button" aria-label={label} className={'pad-key '+k} onPointerDown={e=>{if(!active)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);touch.current.set(e.pointerId,keys[k]);state.current.route=[];setStatus('')}} onPointerUp={e=>touch.current.delete(e.pointerId)} onPointerCancel={e=>touch.current.delete(e.pointerId)} onLostPointerCapture={e=>touch.current.delete(e.pointerId)} onClick={e=>{if(e.detail===0&&active){state.current={...state.current,point:move(state.current.point,keys[k],.12),route:[],facing:Math.atan2(keys[k].x,keys[k].z)};publish()}}}>{symbol}</button>;
 return <section className="explore"><div className="explore-heading"><div><h1>{t('Explore the village','Jelajahi desa')}</h1><p>{t('Walk to a friend or a place to discover something new.','Temui sahabat atau kunjungi tempat untuk menemukan hal baru.')}</p></div><div className="explore-header-actions"><button className="outline explore-reset" onClick={reset}>{t('⌂ Go home','⌂ Pulang')}</button><button className="outline" onClick={onBuilder}>{t("Village builder","Bangun desa")} ✦</button><button className="primary" onClick={onJournal}>{t('Stories & passport','Cerita & paspor')} ▤</button></div></div>
 {notice&&<p role="status" className="explore-reward">{notice}</p>}
 <div className="explore-grid" inert={!!dialog}><div className="explore-card"><div className="explore-stage">{webgl&&quality!=='illustrated'?<SceneCanvas quality={quality} motion={motion} active={active} framing={[11.7,9.6]} fallback={map} environment={mood}><World s={s} avatar={avatar} motion={motion} onRoute={routeTo} decorations={decorations} displayed={quests.displayed} personalization={personalization} mood={mood} activities={activities}/></SceneCanvas>:map}</div>
 <div className="explore-toolbar"><div className="near-message"><strong>{near?t('You found '+near.en,'Kamu menemukan '+near.idn):s.route.length?t('On our way…','Sedang menuju…'):t('Choose a destination or walk','Pilih tujuan atau berjalan')}</strong><small>{near?t('Press E or interact','Tekan E atau berinteraksi'):status==='blocked'?t('Try a different place.','Coba tempat lain.'):t('Arrows / WASD · Tap the ground','Panah / WASD · Sentuh tanah')}</small></div><button className="primary interact" ref={interactRef} disabled={!near||!active} onClick={talk}>{t('Interact','Interaksi')} {near?'✦':''}</button></div>
</div>
 <aside className="explore-side"><div className="explore-directions"><div><h2>{t('Walk','Berjalan')}</h2><p>{t('Hold an arrow','Tahan tombol panah')}</p></div><div className="direction-pad">{pad('ArrowUp',t('Walk north','Berjalan ke utara'),'↑')}{pad('ArrowLeft',t('Walk west','Berjalan ke barat'),'←')}<span className="pad-middle">✦</span>{pad('ArrowRight',t('Walk east','Berjalan ke timur'),'→')}{pad('ArrowDown',t('Walk south','Berjalan ke selatan'),'↓')}</div></div>
 <h2 className="places-heading">{t('Visit a place','Kunjungi tempat')}</h2><div className="place-list">{places.map(p=><button key={p.id} className={near?.id===p.id?'selected':''} disabled={!active} onClick={()=>choose(p)}><span>{p.icon}</span><span>{lang==='id'?p.idn:p.en}{isQuest(p.id)&&finished(quests,p.id)&&<small className="place-story-done" aria-label={t('Story discovered','Cerita ditemukan')}> ✓</small>}</span><span>›</span></button>)}</div></aside>
<div className="explore-extra"> <section className="village-life" aria-label={t('Living village','Desa hidup')}>
 <div className="village-life-head"><h2>{t('Village atmosphere','Suasana desa')}</h2><button className="outline" disabled={!active} aria-pressed={ambience.status==='on'} onClick={ambience.toggle}>{ambience.status==='on'?t('Sound on','Suara aktif'):t('Sound off','Suara mati')} {ambience.status==='on'?'♪':'◌'}</button></div>
 {ambience.status==='unavailable'&&<small role="status">{t('Sound is unavailable on this device.','Suara tidak tersedia di perangkat ini.')}</small>}
 <div className="village-phase" aria-label={t('Time of day','Waktu suasana')}>{([['day','☀','Day','Siang'],['golden','◒','Sunset','Senja'],['night','☾','Night','Malam'],['auto','↻','Cycle','Siklus']] as const).map(([id,icon,en,ind])=><button key={id} aria-pressed={mode===id} disabled={!active||(id==='auto'&&motion)} onClick={()=>setMode(id as VillageMode)}>{icon} {t(en,ind)}</button>)}</div>
 <h3>{t('Care for our village','Rawat desa kita')}</h3><div className="village-actions">{(['fountain','garden','lights'] as SiteId[]).map(id=>{
 const nearby=nearSite(id,s.point),label=id==='fountain'?(nearby?(activities.fountain?t('Pause water','Hentikan air'):t('Start water','Alirkan air')):t('Visit fountain','Ke air mancur')):id==='garden'?(nearby?(activities.watered?t('Flowers watered','Bunga disiram'):t('Water flowers','Siram bunga')):t('Visit garden','Ke taman')):(nearby?(lightsOn(activities,mood.night)?t('Turn lights off','Matikan lentera'):t('Light lanterns','Nyalakan lentera')):t('Visit lanterns','Ke lentera'));
 return <button key={id} className="outline" disabled={!active||(id==='garden'&&nearby&&activities.watered)} onClick={()=>{if(nearSite(id,state.current.point)){const next=interactSite(activities,id,state.current.point,mood.night,active);if(next!==activities){playtest.record(id==='fountain'?'fountainUsed':id==='garden'?'flowersWatered':'lanternsUsed');setActivities(next)}}else routeTo(sites[id])}}>{id==='fountain'?'≈':id==='garden'?'🌱':'🏮'} {label}</button>})}</div>
 </section>
 <section className="companion-panel" aria-label={t('Noor companion','Pendamping Noor')}>
  <div className="companion-title"><img src={PORTRAITS.noor} alt=""/><div><h2>Noor</h2><small>{s.companion.enabled?t('Exploring with you','Menjelajah bersamamu'):t('Resting at home','Beristirahat di rumah')}</small></div><button className="outline companion-toggle" disabled={!active} aria-pressed={s.companion.enabled} onClick={toggleCompanion}>{s.companion.enabled?t('Rest','Istirahat'):t('Join me','Ikuti aku')}</button></div>
  <p>{suggestion?t('Want to discover another kindness story?','Mau menemukan cerita kebaikan lainnya?'):t('You can revisit any story or just explore.','Kamu dapat membaca cerita lagi atau bebas menjelajah.')}</p>
  <div className="companion-actions"><button className="outline" ref={noorTalkRef} disabled={!active} onClick={talkNoor}>{t('Talk to Noor','Bicara dengan Noor')}</button><button className="outline" disabled={!active||(distance(s.point,s.companion.point)>=2.35&&distance(s.point,places.find(p=>p.id==='friend')!)>=1.8)} onClick={greet}>{t('Say hello','Sapa sahabat')} ✦</button><button className="primary" disabled={!active} onClick={followSuggestion}>{suggestion?t('Show a story','Tunjukkan cerita'):t('Open stories','Buka cerita')} →</button></div>
 </section></div></div>
 {dialog&&!blocked&&<div className="modal-backdrop" onClick={dismiss}><section className="modal npc-dialog" role="dialog" aria-modal="true" aria-label={speaker} onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();dismiss()}if(e.key==='Tab'){const buttons=Array.from(e.currentTarget.querySelectorAll('button'));const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}}}>
 <button className="close" ref={dialogueClose} onClick={dismiss} aria-label={t('Close','Tutup')}>×</button><div className="npc-identity">{dialog.id==='noor'||dialog.id==='friend'?<img src={dialog.id==='noor'?GUIDE_PORTRAITS.curious:PORTRAITS[avatar==='zayd'?'maryam':'zayd']} alt=""/>:<span>{dialog.icon}</span>}<h2>{speaker}</h2></div><p>{copy[dialog.id][lang==='id'?1:0]}</p><p>{copy[dialog.id][lang==='id'?3:2]}</p>{dialogQuest&&<div className="npc-quest"><span aria-hidden="true" className="npc-quest-icon">{dialogQuest.icon}</span><div><strong>{dialogQuest.title[lang]}</strong><p>{dialogQuest.theme[lang]}</p></div><button className="primary full" onClick={()=>onStory(dialogQuest.id)}>{finished(quests,dialogQuest.id)?t('Read story again','Baca ulang cerita'):stepOf(quests,dialogQuest.id)>0?t('Continue story','Lanjutkan cerita'):t('Start kindness story','Mulai cerita kebaikan')} →</button></div>}{dialog.id==='noor'&&<button className="outline full" onClick={onArabic}>{t('Explore Arabic letters','Kenali huruf Arab')} →</button>}{copy[dialog.id][4]&&<button className="primary full" onClick={()=>onPlay(copy[dialog.id][4]!)}>{t('Play activity','Mainkan aktivitas')} ▶</button>}<button className="outline full" onClick={dismiss}>{t('Keep exploring','Lanjut menjelajah')}</button></section></div>}</section>;
}
