import {bi,QUESTS,finished,stepOf,validateQuests,type QuestSave} from './quests';
import {LESSONS,LETTERS,learningStats,validateLearning,lessonProgress,type LearningSave} from './learning';
import {validatePersonalization,discoveries,DECOR,ACCESSORIES,PALETTES,unlocked,PADS,badges,type Personalization,type DecorId,type PadId,type PaletteId,type AccessoryId} from './progression';
import type {Avatar} from './visual';

// Adult-guided invitations, not a score or a checklist imposed on children.
export const FAMILY_CHALLENGES=[
 {id:'thank-you',icon:'💛',title:bi('A moment of thanks','Momen terima kasih'),activity:bi('Together, notice a small helpful thing someone at home did. Say thank you or draw a thank-you picture.','Bersama, perhatikan bantuan kecil seseorang di rumah. Ucapkan terima kasih atau buat gambar apresiasi.'),reflect:bi('How did it feel to be noticed?','Bagaimana rasanya ketika perhatian kita dihargai?')},
 {id:'tidy',icon:'🧺',title:bi('A cozy corner','Sudut yang nyaman'),activity:bi('Choose a few safe toys or books and put them away together. Let the child choose what to help with.','Pilih beberapa mainan atau buku yang aman, lalu rapikan bersama. Biarkan anak memilih bantuan yang ingin dilakukan.'),reflect:bi('What made the shared space more comfortable?','Apa yang membuat ruang bersama lebih nyaman?')},
 {id:'listen',icon:'📖',title:bi('Listen and tell','Dengarkan dan bercerita'),activity:bi('Read a short story together or revisit a village story. Allow everyone to speak or listen quietly.','Baca cerita pendek bersama atau kunjungi kembali cerita desa. Biarkan setiap orang bercerita atau mendengarkan dengan tenang.'),reflect:bi('What kind choice did a character make?','Pilihan penuh kebaikan apa yang dibuat tokoh cerita?')},
 {id:'plant',icon:'🌱',title:bi('Care for a little plant','Merawat tanaman kecil'),activity:bi('With a trusted adult, look at a safe household plant. Ask what care it needs; let the adult handle anything unsafe.','Bersama orang dewasa tepercaya, amati tanaman rumah yang aman. Tanyakan cara merawatnya; orang dewasa menangani hal yang tidak aman.'),reflect:bi('What does this plant need to grow?','Apa yang dibutuhkan tanaman ini agar tumbuh?')},
 {id:'letters',icon:'🔤',title:bi('Letters together','Huruf bersama'),activity:bi('Choose one familiar Hijaiyah letter from the game and look at its shape together. Ask an educator if unsure about its name or sound.','Pilih satu huruf Hijaiyah yang sudah dikenal dari game dan amati bentuknya bersama. Tanyakan kepada pengajar jika ragu nama atau bunyinya.'),reflect:bi('What shape or dots do you notice?','Bentuk atau titik apa yang terlihat?')},
 {id:'welcome',icon:'🌙',title:bi('A welcoming table','Meja yang menyambut'),activity:bi('With an adult, arrange safe unbreakable napkins or cups for a shared meal. No cooking, fasting or food rules are required.','Bersama orang dewasa, tata serbet atau gelas aman yang tidak mudah pecah untuk makan bersama. Tidak perlu memasak, berpuasa, atau aturan makanan.'),reflect:bi('How can we make everyone feel welcome?','Bagaimana membuat semua orang merasa disambut?')}
] as const;
export type FamilyId=typeof FAMILY_CHALLENGES[number]['id'];
export type FamilySave={tried:FamilyId[]};
export const emptyFamily=():FamilySave=>({tried:[]});
export function validateFamily(value:unknown):FamilySave{
 const raw=value&&typeof value==='object'&&!Array.isArray(value)?(value as {tried?:unknown}).tried:undefined;
 const ids=new Set(Array.isArray(raw)?raw:[]);
 return {tried:FAMILY_CHALLENGES.filter(c=>ids.has(c.id)).map(c=>c.id)};
}
export function setFamilyTried(save:FamilySave,id:FamilyId,tried:boolean):FamilySave{
 if(typeof tried!=='boolean'||!FAMILY_CHALLENGES.some(c=>c.id===id)||save.tried.includes(id)===tried)return save;
 return validateFamily({tried:tried?[...save.tried,id]:save.tried.filter(x=>x!==id)});
}
export type ReportEvidence={completed:readonly string[];quests:QuestSave;learning:LearningSave;personalization:Personalization};
export function learningReport(e:ReportEvidence){
 const quests=validateQuests(e.quests),learning=validateLearning(e.learning),evidence={completed:e.completed,quests,learning};
 const p=validatePersonalization(e.personalization,evidence),stats=learningStats(learning),d=discoveries(evidence);
 const activities=[
  {id:'dash',title:bi('Ramadan Dash','Ramadan Dash'),focus:bi('Attention and coordination','Perhatian dan koordinasi'),done:evidence.completed.includes('dash')},
  {id:'chef',title:bi('Little Iftar Chef','Little Iftar Chef'),focus:bi('Counting and sequencing','Berhitung dan urutan'),done:evidence.completed.includes('chef')},
  {id:'garden',title:bi('Kindness Garden','Kindness Garden'),focus:bi('Creative choices','Pilihan kreatif'),done:evidence.completed.includes('garden')},
  {id:'arabic',title:bi('Arabic Adventure','Arabic Adventure'),focus:bi('Isolated letter recognition','Pengenalan bentuk huruf tunggal'),done:stats.lessons>0}
 ] as const;
 return {letters:stats.letters,letterTotal:LETTERS.length,groups:stats.lessons,groupTotal:LESSONS.length,activities,gameCount:d.games,storyCount:d.stories,storyTotal:QUESTS.length,
  letterGroups:LESSONS.map(l=>({id:l.id,title:l.title,count:lessonProgress(learning,l.id),total:l.letters.length,letters:l.letters.map(x=>({id:x.id,glyph:x.glyph,name:x.name,practised:learning.practiced.includes(x.id)}))})),
  stories:QUESTS.map(q=>({id:q.id,title:q.title,theme:q.theme,done:finished(quests,q.id),steps:stepOf(quests,q.id),total:q.scenes.length})),
  rewardCount:DECOR.filter(x=>unlocked(x,evidence)).length+ACCESSORIES.filter(x=>x.id!=='none'&&unlocked(x,evidence)).length+PALETTES.filter(x=>unlocked(x,evidence)).length+d.stories+stats.lessons,
  badgeCount:badges(evidence,p).length};
}

export const POSTCARD_THEMES=[
 {id:'garden',title:bi('Garden morning','Pagi di taman'),background:'#E7EAD9',ink:'#24584E',accent:'#C59342',panel:'#FFF9EC'},
 {id:'moon',title:bi('Moonlit evening','Malam bulan'),background:'#233B57',ink:'#F9EDCE',accent:'#F4CD79',panel:'#374D65'},
 {id:'peach',title:bi('Golden afternoon','Sore keemasan'),background:'#F5DDC5',ink:'#7B4938',accent:'#A85E49',panel:'#FFF4E6'}
] as const;
export const POSTCARD_GREETINGS=[
 {id:'kindness',text:bi('Little hearts, big kindness','Hati kecil, kebaikan besar')},
 {id:'ramadan',text:bi('Ramadan Mubarak','Ramadan Mubarak')},
 {id:'peace',text:bi('Wishing you peace & kindness','Semoga damai dan kebaikan menyertai')}
] as const;
export type ThemeId=typeof POSTCARD_THEMES[number]['id'];
export type GreetingId=typeof POSTCARD_GREETINGS[number]['id'];
export type PostcardModel={language:'en'|'id';theme:ThemeId;greeting:GreetingId;avatar:Avatar;palette:PaletteId;accessory:AccessoryId;placed:{pad:PadId;item:DecorId}[];lanterns:number};
type PostcardEvidence=ReportEvidence&{avatar:Avatar;decorations:number;lang:'en'|'id'};
// Explicit export allowlist: only fixed art IDs and game cosmetics. No name, progress, family log,
// timestamps, device IDs, location, uploaded photos, or arbitrary text may enter the renderer.
export function postcardModel(data:PostcardEvidence,theme:unknown,greeting:unknown):PostcardModel{
 const e={completed:data.completed,quests:validateQuests(data.quests),learning:validateLearning(data.learning)};
 const p=validatePersonalization(data.personalization,e),avatar=data.avatar==='maryam'?'maryam':'zayd',look=p.looks[avatar];
 return {language:data.lang==='id'?'id':'en',theme:POSTCARD_THEMES.find(x=>x.id===theme)?.id??'garden',greeting:POSTCARD_GREETINGS.find(x=>x.id===greeting)?.id??'kindness',avatar,palette:look.palette,accessory:look.accessory,placed:PADS.flatMap(pad=>{const item=p.placements[pad.id];return item?[{pad:pad.id,item}]:[]}),lanterns:Number.isFinite(data.decorations)?Math.max(0,Math.min(5,Math.floor(data.decorations))):0};
}
