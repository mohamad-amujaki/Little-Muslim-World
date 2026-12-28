import {describe,expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {Studio} from './studio';
import {Wardrobe} from './personalization';
import {ACTOR_NAMES,ASSETS,PORTRAITS} from './rig';
import {fresh,validateSave} from './state';
import {postcardModel} from './family';
const noop=()=>{};
describe('Kamil public name / legacy avatar compatibility',()=>{
 it('preserves the same identifiers and files for all three friends',()=>{
  expect(ACTOR_NAMES).toEqual({zayd:'Kamil',maryam:'Maryam',noor:'Noor'});
  expect(ASSETS.zayd.detail).toBe('/models/zayd-detail.glb');
  expect(PORTRAITS.zayd).toBe('/portraits/zayd.webp');
 });
 for(const lang of ['id','en'] as const)it('renders Kamil in the '+lang+' studio and alternative text',()=>{
  const html=renderToStaticMarkup(<Studio lang={lang} quality="illustrated" webgl={false} active motion onSelect={noop}/>);
  expect(html).toContain('<h2>Kamil</h2>');expect(html).toContain(lang==='id'?'Render model Kamil':'Rendered model of Kamil');
  expect(html).toContain(lang==='id'?'Bermain sebagai Kamil':'Play as Kamil');
  expect(html).toContain('Maryam');expect(html).toContain('Noor');expect(html).not.toContain('Zayd');
 });
 it('uses Kamil on wardrobe cards and portrait',()=>{
  const html=renderToStaticMarkup(<Wardrobe webgl={false} active links={{open:noop,explore:noop,journal:noop,hub:noop,arabic:noop}}/>);
  expect(html).toContain('<strong>Kamil</strong>');expect(html).toContain('alt="Kamil"');expect(html).toContain('Explore as Kamil');
 });
 it('keeps an existing v1 satchel on Kamil and keeps the postcard free of names',()=>{
  const old=validateSave({...fresh,lang:'id',avatar:'zayd',stars:43,personalization:{...fresh.personalization,looks:{...fresh.personalization.looks,zayd:{palette:'mint',accessory:'satchel'}}}});
  expect(old.stars).toBe(43);expect(ACTOR_NAMES[old.avatar]).toBe('Kamil');
  const exportModel=postcardModel(old,'garden','kindness');
  expect(exportModel).toMatchObject({avatar:'zayd',accessory:'satchel'});expect(JSON.stringify(exportModel)).not.toContain('Kamil');
 });
});
