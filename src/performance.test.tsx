import {describe,it,expect} from 'vitest';
import {renderToString} from 'react-dom/server';
import {lazy} from 'react';
import {LazyVisual} from './lazy-visual';
import {renderProfile} from './visual';
import {compactDisplay,advanceAdaptive,freshAdaptive} from './device-optimization';
import {Dash,Chef} from './games';
import {Studio} from './studio';
describe('V0.10.1 device presets',()=>{
 it('starts Balanced on touch tablets, HD on a fine-pointer laptop',()=>{
  for(const [w,h] of [[768,1024],[820,1180],[1024,768],[1100,834]]) expect(renderProfile('auto',w,{height:h,coarse:true})).toMatchObject({detail:false,actorDetail:true,dpr:1.5,shadows:false});
  expect(renderProfile('auto',1024,{height:768,coarse:false})).toMatchObject({detail:true,dpr:2,shadows:true});
  expect(compactDisplay(1200,{height:800,coarse:true})).toBe(false);
 });
 it('keeps all explicit modes even when compact or downshifted',()=>{
  expect(renderProfile('detail',390,{coarse:true,downshifted:true})).toMatchObject({detail:true,shadows:true,dpr:2.5});
  expect(renderProfile('eco',1440)).toMatchObject({detail:false,dpr:1.25});
  expect(renderProfile('illustrated',1024)).toMatchObject({illustrated:true});
 });
 it('requires sustained active slow windows and resets interrupted sampling',()=>{
  let s=freshAdaptive();for(let i=0;i<4;i++)s=advanceAdaptive(s,23,true);
  expect(s.eco).toBe(false);s=advanceAdaptive(s,23,false);expect(s).toEqual(freshAdaptive());
  for(let i=0;i<5;i++)s=advanceAdaptive(s,23,true);expect(s.eco).toBe(true);
 });
});
describe('Illustrated-first visual boundaries (SSR smoke)',()=>{
 it('shows the usable fallback with a bilingual status while the module suspends',()=>{
  const Pending=lazy(()=>new Promise<{default:()=>null}>(()=>{}));
  const html=renderToString(<LazyVisual lang="id" fallback={<button>Pilih petualangan</button>}><Pending/></LazyVisual>);
  expect(html).toContain('Pilih petualangan');expect(html).toContain('Menyiapkan tampilan 3D');expect(html).toContain('role="status"');
 });
 it('renders no loading state or canvas for explicit Illustrated gameplay and studio',()=>{
  const dash=renderToString(<Dash lang="id" age="5-7" motion={false} webgl quality="illustrated" avatar="zayd" blocked={false} onFinish={()=>{}}/>);
  const chef=renderToString(<Chef lang="en" age="5-7" motion={false} webgl quality="illustrated" blocked={false} onFinish={()=>{}}/>);
  const studio=renderToString(<Studio lang="en" quality="illustrated" motion={false} webgl active onSelect={()=>{}}/>);
  for(const s of [dash,chef,studio]){expect(s).not.toContain('lazy-visual-status');expect(s).not.toContain('<canvas')}
  expect(dash).toContain('flat-runner');expect(chef).toContain('flat-plate');expect(studio).toContain('studio-portrait');
 });
});
