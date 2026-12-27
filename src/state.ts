import {create} from 'zustand';
import type {Avatar,Quality} from './visual';
import {emptyQuests,validateQuests,advanceQuest,toggleQuestDecoration,type QuestId,type QuestSave} from './quests';
import {emptyPersonalization,validatePersonalization,placeDecoration,changeLook,type Personalization,type PadId,type DecorId,type Look} from './progression';
import {emptyLearning,validateLearning,answerLetter,type LearningSave,type LessonId,type LetterId} from './learning';
import {emptyFamily,validateFamily,setFamilyTried,type FamilySave,type FamilyId} from './family';
export type Lang='en'|'id';
export type Age='5-7'|'8-12';
export type Game='dash'|'chef'|'garden';
export interface Progress {version:1; stars:number; completed:Game[]; decorations:number; lang:Lang; age:Age; motion:boolean; avatar:Avatar; quality:Quality;quests:QuestSave;personalization:Personalization;learning:LearningSave;family:FamilySave}
export const fresh:Progress={version:1,stars:0,completed:[],decorations:0,lang:'en',age:'5-7',motion:false,avatar:'zayd',quality:'auto',quests:emptyQuests(),personalization:emptyPersonalization(),learning:emptyLearning(),family:emptyFamily()};
export const SAVE='lmw-save-v1';
export function validateSave(value:unknown):Progress {
 const s=value as Partial<Progress>|null;
 if(!s || s.version!==1)return {...fresh,quests:emptyQuests(),personalization:emptyPersonalization(),learning:emptyLearning(),family:emptyFamily()};
 const base:Omit<Progress,'personalization'>={version:1,stars:Number.isFinite(s.stars)&&Number(s.stars)>=0?Math.floor(Number(s.stars)):0,completed:Array.isArray(s.completed)?[...new Set(s.completed.filter(x=>['dash','chef','garden'].includes(x)))]:[],decorations:Math.max(0,Math.min(5,Number.isFinite(s.decorations)?Math.floor(Number(s.decorations)):0)),lang:s.lang==='id'?'id':'en',age:s.age==='8-12'?'8-12':'5-7',motion:s.motion===true,avatar:s.avatar==='maryam'?'maryam':'zayd',quality:s.quality==='eco'||s.quality==='detail'||s.quality==='illustrated'?s.quality:'auto',quests:validateQuests(s.quests),learning:validateLearning(s.learning),family:validateFamily(s.family)};
 return {...base,personalization:validatePersonalization(s.personalization,base)};
}
export function readSave():Progress{try{return validateSave(JSON.parse(localStorage.getItem(SAVE)||'null'))}catch{return {...fresh,quests:emptyQuests(),personalization:emptyPersonalization(),learning:emptyLearning(),family:emptyFamily()}}}
interface Store extends Progress {storageAvailable:boolean;update:(p:Partial<Progress>)=>void;reward:(game:Game,amount:number)=>void;reset:()=>void; decorate:(undo?:boolean)=>void;advanceStory:(id:QuestId,step:number,choice:number)=>void;toggleStoryDecoration:(id:QuestId)=>void;place:(pad:PadId,item:DecorId|null)=>void;styleAvatar:(avatar:Avatar,look:Look)=>void;practiceLetter:(lesson:LessonId,target:LetterId,choice:LetterId)=>void;markFamily:(id:FamilyId,tried:boolean)=>void}
export const useGame=create<Store>((set,get)=>({
 ...readSave(),
 storageAvailable:checkStorage(),
 update:p=>{set(p);persist(get())},
 reward:(game,amount)=>{const s=get();set({stars:s.stars+Math.max(0,Math.floor(amount)),completed:[...new Set([...s.completed,game])]});persist(get())},
 decorate:(undo=false)=>{const s=get();if(undo){if(s.decorations===0)return;set({stars:s.stars+5,decorations:s.decorations-1})}else{if(s.stars<5||s.decorations>=5)return;set({stars:s.stars-5,decorations:s.decorations+1,completed:[...new Set([...s.completed,'garden' as Game])]})}persist(get())},
 advanceStory:(id,step,choice)=>{const current=get().quests,next=advanceQuest(current,id,step,choice);if(next!==current){set({quests:next});persist(get())}},
 toggleStoryDecoration:id=>{const current=get().quests,next=toggleQuestDecoration(current,id);if(next!==current){set({quests:next});persist(get())}},
 place:(pad,item)=>{const s=get(),next=placeDecoration(s.personalization,s,pad,item);if(next!==s.personalization){set({personalization:next});persist(get())}},
 styleAvatar:(avatar,look)=>{const s=get(),next=changeLook(s.personalization,s,avatar,look);if(next!==s.personalization){set({personalization:next});persist(get())}},
 practiceLetter:(lesson,target,choice)=>{const current=get().learning,next=answerLetter(current,lesson,target,choice);if(current!==next){set({learning:next});persist(get())}},
 markFamily:(id,tried)=>{const current=get().family,next=setFamilyTried(current,id,tried);if(next!==current){set({family:next});persist(get())}},
 reset:()=>{set({...fresh,quests:emptyQuests(),personalization:emptyPersonalization(),learning:emptyLearning(),family:emptyFamily()});persist(get())}
}));
export function checkStorage(){try{if(typeof localStorage==='undefined')return false;const key='lmw-storage-check';localStorage.setItem(key,'1');localStorage.removeItem(key);return true}catch{return false}}
function persist(s:Progress){try{localStorage.setItem(SAVE,JSON.stringify({version:1,stars:s.stars,completed:s.completed,decorations:s.decorations,lang:s.lang,age:s.age,motion:s.motion,avatar:s.avatar,quality:s.quality,quests:s.quests,personalization:s.personalization,learning:s.learning,family:s.family}));useGame.setState({storageAvailable:true})}catch{useGame.setState({storageAvailable:false})}}
