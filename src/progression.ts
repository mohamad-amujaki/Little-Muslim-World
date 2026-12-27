import {bi,completedQuests,type QuestSave,type Text} from './quests';
import {learningStats,type LearningSave} from './learning';
import type {Avatar} from './visual';
export const GAMES=['dash','chef','garden'] as const;
export const TOTAL_GAMES=4,TOTAL_DISCOVERIES=11;
export type Evidence={completed:readonly string[];quests:QuestSave;learning?:LearningSave};
export function discoveries(e:Evidence){const games=GAMES.filter(g=>e.completed.includes(g)).length+(learningStats(e.learning).lessons>0?1:0),stories=completedQuests(e.quests).length;return {games,stories,total:games+stories};}
export const CHAPTERS=[{at:0,name:bi('First steps','Langkah pertama'),icon:'🌙'},{at:3,name:bi('Little explorer','Penjelajah kecil'),icon:'🧭'},{at:6,name:bi('Village creator','Kreator desa'),icon:'🌷'},{at:10,name:bi('World of wonder','Dunia penuh keajaiban'),icon:'✨'}] as const;
export const DECOR=[
 {id:'flower',icon:'🌼',name:bi('Daisy pot','Pot daisy'),at:0,color:'#f6c957'},
 {id:'lantern',icon:'🏮',name:bi('Amber lantern','Lentera amber'),at:0,color:'#eeac4f'},
 {id:'tree',icon:'🌳',name:bi('Little olive tree','Pohon zaitun kecil'),at:2,color:'#789f65'},
 {id:'bench',icon:'🪑',name:bi('Cozy bench','Bangku nyaman'),at:3,color:'#ce9260'},
 {id:'star',icon:'⭐',name:bi('Star sculpture','Patung bintang'),at:5,color:'#f4cb6e'},
 {id:'fountain',icon:'⛲',name:bi('Tiny fountain','Air mancur mini'),at:8,color:'#7ac7d4'},
 {id:'books',icon:'📚',name:bi('Reading nook','Pojok baca'),at:0,lessons:1,color:'#b7b1d0'}
] as const;
export const PALETTES=[
 {id:'mint',name:bi('Mint','Mint'),color:'#66b49a',at:0},
 {id:'gold',name:bi('Honey','Madu'),color:'#eab15b',at:1},
 {id:'rose',name:bi('Rose','Mawar'),color:'#d88fac',at:3},
 {id:'sky',name:bi('Sky','Langit'),color:'#7fa9df',at:6}
] as const;
export const ACCESSORIES=[
 {id:'none',icon:'–',name:bi('No accessory','Tanpa aksesori'),at:0},
 {id:'satchel',icon:'🎒',name:bi('Little satchel','Tas kecil'),at:0},
 {id:'badge',icon:'⭐',name:bi('Star pin','Pin bintang'),at:2},
 {id:'pouch',icon:'👝',name:bi('Explorer pouch','Kantong penjelajah'),at:5}
] as const;
export const PADS=[
 {id:'nw',x:-5.7,z:-5.95,name:bi('Northwest','Barat laut')},
 {id:'n',x:-3.5,z:-5.95,name:bi('North garden','Taman utara')},
 {id:'ne',x:5.7,z:-5.95,name:bi('Northeast','Timur laut')},
 {id:'w',x:-7.75,z:1,name:bi('West edge','Tepi barat')},
 {id:'e',x:7.75,z:1,name:bi('East edge','Tepi timur')},
 {id:'sw',x:-2.5,z:5.95,name:bi('Southwest','Barat daya')},
 {id:'s',x:3.4,z:5.95,name:bi('South garden','Taman selatan')},
 {id:'se',x:5.9,z:5.95,name:bi('Southeast','Tenggara')}
] as const;
export type DecorId=typeof DECOR[number]['id'];export type PadId=typeof PADS[number]['id'];export type PaletteId=typeof PALETTES[number]['id'];export type AccessoryId=typeof ACCESSORIES[number]['id'];
export type Look={palette:PaletteId;accessory:AccessoryId};
export type Personalization={placements:Partial<Record<PadId,DecorId>>;looks:Record<Avatar,Look>;built:boolean;styled:boolean};
export const emptyPersonalization=():Personalization=>({placements:{},looks:{zayd:{palette:'mint',accessory:'none'},maryam:{palette:'mint',accessory:'none'}},built:false,styled:false});
const obj=(x:unknown):Record<string,unknown>=>x&&typeof x==='object'&&!Array.isArray(x)?x as Record<string,unknown>:{};
export function unlocked(item:{at:number;lessons?:number},e:Evidence){return discoveries(e).total>=item.at&&learningStats(e.learning).lessons>=(item.lessons??0)}
export const decorById=(id:unknown)=>DECOR.find(x=>x.id===id);
export const paletteById=(id:unknown)=>PALETTES.find(x=>x.id===id);
export const accessoryById=(id:unknown)=>ACCESSORIES.find(x=>x.id===id);
export function validatePersonalization(value:unknown,e:Evidence):Personalization{
 const raw=obj(value),p=emptyPersonalization(),placements=obj(raw.placements),looks=obj(raw.looks),used=new Set<DecorId>();
 for(const pad of PADS){const item=decorById(placements[pad.id]);if(item&&unlocked(item,e)&&!used.has(item.id)){p.placements[pad.id]=item.id;used.add(item.id)}}
 for(const avatar of ['zayd','maryam'] as const){const rawLook=obj(looks[avatar]),palette=paletteById(rawLook.palette),accessory=accessoryById(rawLook.accessory);if(palette&&unlocked(palette,e))p.looks[avatar].palette=palette.id;if(accessory&&unlocked(accessory,e))p.looks[avatar].accessory=accessory.id;}
 p.built=raw.built===true||used.size>0;p.styled=raw.styled===true||Object.values(p.looks).some(l=>l.palette!=='mint'||l.accessory!=='none');return p;
}
export function placeDecoration(p:Personalization,e:Evidence,pad:PadId,item:DecorId|null):Personalization{
 if(!PADS.some(x=>x.id===pad))return p;
 if(item===null){if(!p.placements[pad])return p;const placements={...p.placements};delete placements[pad];return {...p,placements}}
 const decor=decorById(item);if(!decor||!unlocked(decor,e)||p.placements[pad]===item)return p;
 const placements={...p.placements};for(const slot of PADS)if(placements[slot.id]===item)delete placements[slot.id];placements[pad]=item;return {...p,placements,built:true};
}
export function changeLook(p:Personalization,e:Evidence,avatar:Avatar,look:Look):Personalization{
 if(avatar!=='zayd'&&avatar!=='maryam')return p;
 const color=paletteById(look?.palette),accessory=accessoryById(look?.accessory);
 if(!color||!accessory||!unlocked(color,e)||!unlocked(accessory,e))return p;
 if(p.looks[avatar].palette===color.id&&p.looks[avatar].accessory===accessory.id)return p;
 return {...p,looks:{...p.looks,[avatar]:{palette:color.id,accessory:accessory.id}},styled:true}
}
type Achievement={id:string;icon:string;name:Text;requirement:Text;earned:(d:ReturnType<typeof discoveries>,p:Personalization,e:Evidence)=>boolean};
export const ACHIEVEMENTS:readonly Achievement[]=[
 {id:'story1',icon:'📖',name:bi('Story seeker','Pencari cerita'),requirement:bi('Discover a story','Temukan satu cerita'),earned:d=>d.stories>=1},
 {id:'story3',icon:'📚',name:bi('Story collection','Koleksi cerita'),requirement:bi('Discover 3 different stories','Temukan 3 cerita berbeda'),earned:d=>d.stories>=3},
 {id:'story7',icon:'🌙',name:bi('Ramadan storybook','Buku cerita Ramadan'),requirement:bi('Discover all 7 stories','Temukan semua 7 cerita'),earned:d=>d.stories===7},
 {id:'game1',icon:'🧩',name:bi('Curious explorer','Penjelajah penasaran'),requirement:bi('Explore an activity','Jelajahi satu aktivitas'),earned:d=>d.games>=1},
 {id:'game3',icon:'🧭',name:bi('Village explorer','Penjelajah desa'),requirement:bi('Explore all 3 original activities','Jelajahi 3 aktivitas awal'),earned:(_,__,e)=>GAMES.every(g=>e.completed.includes(g))},
 {id:'journey5',icon:'🌟',name:bi('Little discoveries','Penemuan kecil'),requirement:bi('Make 5 different discoveries','Temukan 5 hal berbeda'),earned:d=>d.total>=5},
 {id:'builder',icon:'🌷',name:bi('Village designer','Perancang desa'),requirement:bi('Place your first decoration','Pasang dekorasi pertamamu'),earned:(_,p)=>p.built},
 {id:'stylist',icon:'🎨',name:bi('Creative style','Gaya kreatif'),requirement:bi('Try a new accessory style','Coba gaya aksesori baru'),earned:(_,p)=>p.styled},
 {id:'letters1',icon:'🔤',name:bi('Letter explorer','Penjelajah huruf'),requirement:bi('Complete one letter group','Selesaikan satu kelompok huruf'),earned:(_,__,e)=>learningStats(e.learning).lessons>=1},
 {id:'letters3',icon:'📚',name:bi('Letter collector','Kolektor huruf'),requirement:bi('Complete 3 letter groups','Selesaikan 3 kelompok huruf'),earned:(_,__,e)=>learningStats(e.learning).lessons>=3},
 {id:'letters7',icon:'🌙',name:bi('Alphabet adventurer','Petualang Hijaiyah'),requirement:bi('Practise all 28 letters','Latih seluruh 28 huruf'),earned:(_,__,e)=>learningStats(e.learning).lessons===7}
];
export function badges(e:Evidence,p:Personalization){const d=discoveries(e);return ACHIEVEMENTS.filter(a=>a.earned(d,p,e))}
