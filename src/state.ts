import {create} from 'zustand';
import type {Avatar,Quality} from './visual';
import {emptyQuests,validateQuests,advanceQuest,toggleQuestDecoration,type QuestId,type QuestSave} from './quests';
export type Lang='en'|'id';
export type Age='5-7'|'8-12';
export type Game='dash'|'chef'|'garden';
export interface Progress {version:1; stars:number; completed:Game[]; decorations:number; lang:Lang; age:Age; motion:boolean; avatar:Avatar; quality:Quality;quests:QuestSave}
export const fresh:Progress={version:1,stars:0,completed:[],decorations:0,lang:'en',age:'5-7',motion:false,avatar:'zayd',quality:'auto',quests:emptyQuests()};
export const SAVE='lmw-save-v1';
export function validateSave(value:unknown):Progress {
 const s=value as Partial<Progress>|null;
 if(!s || s.version!==1)return {...fresh,quests:emptyQuests()};
 return {version:1,stars:Number.isFinite(s.stars)&&Number(s.stars)>=0?Math.floor(Number(s.stars)):0,completed:Array.isArray(s.completed)?[...new Set(s.completed.filter(x=>['dash','chef','garden'].includes(x)))]:[],decorations:Math.max(0,Math.min(5,Number.isFinite(s.decorations)?Math.floor(Number(s.decorations)):0)),lang:s.lang==='id'?'id':'en',age:s.age==='8-12'?'8-12':'5-7',motion:s.motion===true,avatar:s.avatar==='maryam'?'maryam':'zayd',quality:s.quality==='eco'||s.quality==='detail'||s.quality==='illustrated'?s.quality:'auto',quests:validateQuests(s.quests)};
}
export function readSave():Progress{try{return validateSave(JSON.parse(localStorage.getItem(SAVE)||'null'))}catch{return {...fresh,quests:emptyQuests()}}}
interface Store extends Progress {update:(p:Partial<Progress>)=>void;reward:(game:Game,amount:number)=>void;reset:()=>void; decorate:(undo?:boolean)=>void;advanceStory:(id:QuestId,step:number,choice:number)=>void;toggleStoryDecoration:(id:QuestId)=>void}
export const useGame=create<Store>((set,get)=>({
 ...readSave(),
 update:p=>{set(p);persist(get())},
 reward:(game,amount)=>{const s=get();set({stars:s.stars+Math.max(0,Math.floor(amount)),completed:[...new Set([...s.completed,game])]});persist(get())},
 decorate:(undo=false)=>{const s=get();if(undo){if(s.decorations===0)return;set({stars:s.stars+5,decorations:s.decorations-1})}else{if(s.stars<5||s.decorations>=5)return;set({stars:s.stars-5,decorations:s.decorations+1,completed:[...new Set([...s.completed,'garden' as Game])]})}persist(get())},
 advanceStory:(id,step,choice)=>{const current=get().quests,next=advanceQuest(current,id,step,choice);if(next!==current){set({quests:next});persist(get())}},
 toggleStoryDecoration:id=>{const current=get().quests,next=toggleQuestDecoration(current,id);if(next!==current){set({quests:next});persist(get())}},
 reset:()=>{set({...fresh,quests:emptyQuests()});persist(get())}
}));
function persist(s:Progress){try{localStorage.setItem(SAVE,JSON.stringify({version:1,stars:s.stars,completed:s.completed,decorations:s.decorations,lang:s.lang,age:s.age,motion:s.motion,avatar:s.avatar,quality:s.quality,quests:s.quests}))}catch{/* Guest mode remains playable */}}
