import {expect,it,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {Explore} from './explore';
import {emptyQuests} from './quests';
import {spawn} from './navigation';
vi.mock('./scene',()=>({SceneCanvas:()=>null,useRenderSettings:()=>({detail:false,active:true})}));
const noop=()=>{};
for(const lang of ['id','en'] as const)it('illustrated exploration has the same bilingual companion actions '+lang,()=>{
 const html=renderToStaticMarkup(<Explore lang={lang} avatar="maryam" motion webgl={false} quality="illustrated" blocked={false} position={{current:{...spawn}}} onPlay={noop} notice="" decorations={0} quests={emptyQuests()} destination={null} onStory={noop} onJournal={noop} onBuilder={noop} onArabic={noop}/>);
 for(const text of lang==='id'?['Pendamping Noor','Bicara dengan Noor','Sapa sahabat','Tunjukkan cerita','Peta interaktif 2D']:['Noor companion','Talk to Noor','Say hello','Show a story','Interactive 2D map'])expect(html).toContain(text);
 expect(html).toContain('map-companion');
});
for(const lang of ['id','en'] as const)it('illustrated village exposes atmosphere, activities and opt-in audio '+lang,()=>{
 const html=renderToStaticMarkup(<Explore lang={lang} avatar="maryam" motion webgl={false} quality="illustrated" blocked={false} position={{current:{...spawn}}} onPlay={noop} notice="" decorations={0} quests={emptyQuests()} destination={null} onStory={noop} onJournal={noop} onBuilder={noop} onArabic={noop}/>);
 for(const text of lang==='id'?['Suasana desa','Suara mati','Siang','Senja','Malam','Ke air mancur','Ke taman','Ke lentera']:['Village atmosphere','Sound off','Day','Sunset','Night','Visit fountain','Visit garden','Visit lanterns'])expect(html).toContain(text);
 expect(html).toMatch(/aria-pressed="false"[^>]*>Suara mati|aria-pressed="false"[^>]*>Sound off/);
 expect(html).toContain('map-friend');
});
