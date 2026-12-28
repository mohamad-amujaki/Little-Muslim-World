import {it,expect,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {Studio} from './studio';
// Isolate DOM labels from WebGL and browser-only canvas APIs.
vi.mock('./scene',()=>({SceneCanvas:()=>null}));
const noop=()=>{};
for(const lang of ['id','en'] as const)it('offers localized Kamil facial controls in '+lang,()=>{
 const html=renderToStaticMarkup(<Studio lang={lang} quality="eco" webgl active motion onSelect={noop}/>);
 for(const caption of lang==='id'?['Wajah','Penasaran','Tertawa','Lirik ←','Lirik →','Studio hangat','Cahaya siang']:['Face','Curious','Laugh','Eyes ←','Eyes →','Warm studio','Daylight'])expect(html).toContain(caption);
});

for(const lang of ['id','en'] as const)it('offers localized Maryam controls when Maryam is selected in the save '+lang,()=>{
 const html=renderToStaticMarkup(<Studio initialActor="maryam" lang={lang} quality="eco" webgl active motion onSelect={noop}/>);
 expect(html).toContain('<h2>Maryam</h2>');
 for(const caption of lang==='id'?['Wajah','Penasaran','Tertawa','Lirik ←','Lirik →','Studio hangat','Cahaya siang']:['Face','Curious','Laugh','Eyes ←','Eyes →','Warm studio','Daylight'])expect(html).toContain(caption);
});

for(const lang of ['id','en'] as const)it('Noor offers a portrait, expressive controls and group preview in '+lang,()=>{
 const html=renderToStaticMarkup(<Studio initialActor="noor" lang={lang} quality="eco" webgl active motion={false} onSelect={noop}/>);
 expect(html).toContain('<h2>Noor</h2>');
 for(const text of lang==='id'?['Lompat','Gembira','Tertawa','Semua sahabat bersama']:['Hop','Cheer','Laugh','All friends together'])expect(html).toContain(text);
 expect(html).not.toContain(lang==='id'?'Menawarkan hadiah':'Offer a gift');
});
