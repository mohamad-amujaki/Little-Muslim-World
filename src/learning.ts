import {bi,type Text} from './quests';
// Introductory isolated Arabic letter shapes; written labels, not phonetic or recitation assessment.
const letter=<I extends string>(id:I,glyph:string,en:string,idn:string)=>({id,glyph,name:bi(en,idn)});
export const LETTERS=[
 letter('alif','ا','Alif','Alif'),letter('ba','ب','Bāʾ','Ba'),letter('ta','ت','Tāʾ','Ta'),letter('tha','ث','Thāʾ','Tsa'),
 letter('jim','ج','Jīm','Jim'),letter('ha-dotless','ح','Ḥāʾ','Ḥa'),letter('kha','خ','Khāʾ','Kha'),letter('dal','د','Dāl','Dal'),
 letter('dhal','ذ','Dhāl','Dzal'),letter('ra','ر','Rāʾ','Ra'),letter('zay','ز','Zāy','Zai'),letter('sin','س','Sīn','Sin'),
 letter('shin','ش','Shīn','Syin'),letter('sad','ص','Ṣād','Shad'),letter('dad','ض','Ḍād','Dhad'),letter('ta-emphatic','ط','Ṭāʾ','Ṭa'),
 letter('za-emphatic','ظ','Ẓāʾ','Ẓa'),letter('ayn','ع','ʿAyn','Ain'),letter('ghayn','غ','Ghayn','Ghain'),letter('fa','ف','Fāʾ','Fa'),
 letter('qaf','ق','Qāf','Qaf'),letter('kaf','ك','Kāf','Kaf'),letter('lam','ل','Lām','Lam'),letter('mim','م','Mīm','Mim'),
 letter('nun','ن','Nūn','Nun'),letter('ha','ه','Hāʾ','Ha'),letter('waw','و','Wāw','Waw'),letter('ya','ي','Yāʾ','Ya')
] as const;
export type LetterId=typeof LETTERS[number]['id'];
export type Letter=typeof LETTERS[number];
export const LESSON_IDS=['first','garden','trail','oasis','sky','library','home'] as const;
export type LessonId=typeof LESSON_IDS[number];
type Lesson={id:LessonId;title:Text;icon:string;color:string;letters:readonly Letter[];index:number};
const lessonNames=[
 {title:bi('Moon gate','Gerbang bulan'),icon:'🌙',color:'#e5c477'},
 {title:bi('Flower garden','Taman bunga'),icon:'🌼',color:'#b9d8af'},
 {title:bi('Lantern trail','Jalur lentera'),icon:'🏮',color:'#f6cbad'},
 {title:bi('Little oasis','Oasis kecil'),icon:'🌴',color:'#b8d8d8'},
 {title:bi('Starry sky','Langit berbintang'),icon:'⭐',color:'#d5c9e8'},
 {title:bi('Village library','Perpustakaan desa'),icon:'📚',color:'#e5c5c9'},
 {title:bi('Welcome home','Kembali ke rumah'),icon:'🏡',color:'#bcd9bc'}
] as const;
export const LESSONS:readonly Lesson[]=LESSON_IDS.map((id,index)=>({id,index,...lessonNames[index],letters:LETTERS.slice(index*4,index*4+4)}));
export const TOTAL_LETTERS=LETTERS.length,TOTAL_LESSONS=LESSONS.length;
export type LearningSave={practiced:LetterId[]};
export const emptyLearning=():LearningSave=>({practiced:[]});
export const lessonById=(id:unknown)=>LESSONS.find(l=>l.id===id);
export const letterById=(id:unknown)=>LETTERS.find(l=>l.id===id);
export function validateLearning(value:unknown):LearningSave{
 const maybe=value&&typeof value==='object'?(value as {practiced?:unknown}).practiced:undefined;
 const ids=Array.isArray(maybe)?new Set<unknown>(maybe):new Set();
 return {practiced:LETTERS.filter(l=>ids.has(l.id)).map(l=>l.id)};
}
export function lessonProgress(save:LearningSave|undefined,id:LessonId){const l=lessonById(id);return l?.letters.filter(x=>save?.practiced.includes(x.id)).length??0}
export const lessonComplete=(save:LearningSave|undefined,id:LessonId)=>lessonProgress(save,id)===4;
export function learningStats(save:LearningSave|undefined){return {letters:LETTERS.filter(l=>save?.practiced.includes(l.id)).length,lessons:LESSONS.filter(l=>lessonComplete(save,l.id)).length}}
export const nextLesson=(save:LearningSave|undefined)=>LESSONS.find(l=>!lessonComplete(save,l.id))??LESSONS[0];
export function questionsFor(save:LearningSave,id:LessonId,replay=false):Letter[]{
 const l=lessonById(id);return l?l.letters.filter(x=>replay||!save.practiced.includes(x.id)):[];
}
// Deterministic varied position, two or four unique choices drawn from the current group.
export function choicesFor(lessonId:LessonId,target:LetterId,age:'5-7'|'8-12'):Letter[]{
 const l=lessonById(lessonId);if(!l)return [];
 const index=l.letters.findIndex(x=>x.id===target);if(index<0)return [];
 const targetLetter=l.letters[index];const count=age==='5-7'?2:4;
 const others=l.letters.filter(x=>x.id!==target);
 const selected=age==='5-7'?[others[(index+l.index)%others.length]]:others;
 const position=(index+l.index)%count;
 return [...selected.slice(0,position),targetLetter,...selected.slice(position)];
}
export function answerLetter(save:LearningSave,lessonId:LessonId,target:LetterId,choice:LetterId):LearningSave{
 const lesson=lessonById(lessonId);
 if(!lesson||target!==choice||!lesson.letters.some(l=>l.id===target)||save.practiced.includes(target))return save;
 return validateLearning({practiced:[...save.practiced,target]});
}
