import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {Onboarding,changeGuideStep,shouldShowWelcome} from './onboarding';
import {CreatorStudio,exampleReport} from './creator';
import {validateReport,playtest} from './analytics';
import {renderProfile} from './visual';
import {compactDisplay,advanceAdaptive,freshAdaptive,cameraEase,cinematicEase} from './device-optimization';
describe('optional onboarding',()=>{
 it('shows tour only for new or corrupt save unless marked seen',()=>{expect(shouldShowWelcome(null,null)).toBe(true);expect(shouldShowWelcome(null,{version:1,stars:12})).toBe(false);expect(shouldShowWelcome('1',null)).toBe(false);expect(shouldShowWelcome(null,{version:2})).toBe(true)});
 it('bounds steps and allows backwards',()=>{expect(changeGuideStep(0,-1)).toBe(0);expect(changeGuideStep(0,1)).toBe(1);expect(changeGuideStep(1,1)).toBe(2);expect(changeGuideStep(2,1)).toBe(2);expect(changeGuideStep(2,-1)).toBe(1)});
 for(const lang of ['en','id'] as const)it('renders localized accessible first step with skip and motion choice '+lang,()=>{const html=renderToStaticMarkup(<Onboarding lang={lang} avatar="zayd" motion onAvatar={()=>{}} onDone={()=>{}}/>);expect(html).toContain('Assalamu Alaikum!');expect(html).toContain('/portraits/noor.webp');expect(html).toContain('guide-still');expect(html).toContain('role="progressbar"');expect(html).toContain('aria-valuenow="1"');expect(html).toContain(lang==='id'?'Lewati ke desa':'Skip to village');expect(html).toContain(lang==='id'?'Lanjut':'Continue')});
});
describe('creator foundation UI',()=>{
 it('example data is valid fixed aggregate, separate from live data',()=>{playtest.clear();expect(validateReport(exampleReport())).not.toBeNull();expect(exampleReport().counts.runs).toBe(12);expect(playtest.get().report.counts.runs).toBe(0)});
 for(const lang of ['en','id'] as const)it('renders local creator dashboard and privacy disclosure '+lang,()=>{playtest.clear();const html=renderToStaticMarkup(<CreatorStudio lang={lang} onStart={()=>{}} onExit={()=>{}}/>);expect(html).toContain('Creator Studio');expect(html).toContain(lang==='id'?'PLAYTEST LOKAL':'LOCAL PLAYTEST');expect(html).toContain(lang==='id'?'Mulai playtest terawasi':'Start supervised playtest');expect(html).toContain(lang==='id'?'Lihat contoh dashboard':'View sample dashboard');expect(html).toContain(lang==='id'?'Unduh JSON':'Download JSON');expect(html).toContain(lang==='id'?'bukan autentikasi administrator':'not administrator authentication');expect(html).toContain('disabled=""');expect(html).not.toContain('EXAMPLE DATA')});
});
describe('device-adaptive quality and accessible camera',()=>{
 it('uses compact viewport or coarse short landscape, respects desktop and manual choice',()=>{expect(compactDisplay(390)).toBe(true);expect(compactDisplay(920,{height:390,coarse:true})).toBe(true);expect(compactDisplay(920,{height:390,coarse:false})).toBe(false);expect(renderProfile('auto',920,{height:390,coarse:true}).detail).toBe(false);expect(renderProfile('detail',390,{downshifted:true}).detail).toBe(true);expect(renderProfile('eco',1440).dpr).toBe(1.25);expect(renderProfile('illustrated',1440).illustrated).toBe(true)});
 it('waits two warmup windows and three consecutive slow active windows',()=>{let s=freshAdaptive();for(let i=0;i<4;i++){s=advanceAdaptive(s,20,true);expect(s.eco).toBe(false)}s=advanceAdaptive(s,20,true);expect(s.eco).toBe(true);expect(renderProfile('auto',1440,{downshifted:s.eco}).detail).toBe(false)});
 it('good window breaks low streak; pause discards warmup',()=>{let s=freshAdaptive();for(const v of [60,60,20,20,45,20,20])s=advanceAdaptive(s,v,true);expect(s.eco).toBe(false);expect(s.low).toBe(2);expect(advanceAdaptive(s,20,false)).toEqual(freshAdaptive())});
 it('ignores nonfinite samples and does not auto-upgrade until manual/scene reset',()=>{let s=freshAdaptive();for(const v of [60,60,20,NaN,20,20])s=advanceAdaptive(s,v,true);expect(s.eco).toBe(false);s=advanceAdaptive(s,20,true);expect(s.eco).toBe(true);expect(advanceAdaptive(s,120,true)).toBe(s)});
 it('camera interpolation is bounded, settles and is instant with reduced motion',()=>{expect(cameraEase(-1)).toBe(0);expect(cameraEase(NaN)).toBe(0);expect(cameraEase(20)).toBe(cameraEase(.1));expect(cameraEase(0,true)).toBe(1);expect(cinematicEase(0)).toBe(0);expect(cinematicEase(.45)).toBeGreaterThan(.5);expect(cinematicEase(2)).toBe(1);expect(cinematicEase(0,true)).toBe(1)});
});
it('read-only sample preview clearly labels fictional counts and has no live reporting controls',()=>{
 const html=renderToStaticMarkup(<CreatorStudio lang="id" previewOnly onStart={()=>{}} onExit={()=>{}}/>);
 expect(html).toContain('DATA CONTOH');expect(html).toContain('Angka ini fiktif');
 expect(html).not.toContain('Unduh JSON');expect(html).not.toContain('Mulai playtest terawasi');expect(html).not.toContain('Kembali ke laporan lokal');expect(html).toContain('12');
});
