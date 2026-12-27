import {create} from 'zustand';
export type Lang='en'|'id';
export type Age='5-7'|'8-12';
export type Game='dash'|'chef'|'garden';
export interface Progress {version:1; stars:number; completed:Game[]; decorations:number; lang:Lang; age:Age; motion:boolean}
export const fresh:Progress={version:1,stars:0,completed:[],decorations:0,lang:'en',age:'5-7',motion:false};
export const SAVE='lmw-save-v1';
export function validateSave(value:unknown):Progress {
 const s=value as Partial<Progress>|null;
 if(!s || s.version!==1)return {...fresh};
 return {version:1,stars:Number.isFinite(s.stars)&&Number(s.stars)>=0?Math.floor(Number(s.stars)):0,completed:Array.isArray(s.completed)?[...new Set(s.completed.filter(x=>['dash','chef','garden'].includes(x)))]:[],decorations:Math.max(0,Math.min(5,Number.isFinite(s.decorations)?Math.floor(Number(s.decorations)):0)),lang:s.lang==='id'?'id':'en',age:s.age==='8-12'?'8-12':'5-7',motion:s.motion===true};
}
export function readSave():Progress{try{return validateSave(JSON.parse(localStorage.getItem(SAVE)||'null'))}catch{return {...fresh}}}
interface Store extends Progress {update:(p:Partial<Progress>)=>void;reward:(game:Game,amount:number)=>void;reset:()=>void}
export const useGame=create<Store>((set,get)=>({
 ...readSave(),
 update:p=>{set(p);persist(get())},
 reward:(game,amount)=>{const s=get();set({stars:s.stars+Math.max(0,Math.floor(amount)),completed:[...new Set([...s.completed,game])]});persist(get())},
 reset:()=>{set({...fresh});persist(get())}
}));
function persist(s:Progress){try{localStorage.setItem(SAVE,JSON.stringify({version:1,stars:s.stars,completed:s.completed,decorations:s.decorations,lang:s.lang,age:s.age,motion:s.motion}))}catch{/* Guest mode remains playable */}}
