import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {defaultPack,parsePack,validatePack} from './content-pack';
import {CuratedPackTools,CuratedSpotlight} from './spotlight';
import {emptyWorkspace,validateWorkspace,validateFeedback,emptyFeedback,compareReports,insights,sampleWorkspace,rate} from '../admin/model';
import {dashboard,loginView} from '../admin/view';
import {emptyReport} from './analytics';
describe('curated local pack',()=>{
 it('round trips fixed IDs and schema',()=>{expect(parsePack(JSON.stringify(defaultPack()))).toEqual(defaultPack());expect(validatePack({...defaultPack(),quest:'garden',lesson:'home',event:'ramadan'})).not.toBeNull()});
 for(const invalid of [{...defaultPack(),quest:'unknown'},{...defaultPack(),lesson:'<script>'},{...defaultPack(),event:'countdown'},{...defaultPack(),url:'https://example.invalid'},{...defaultPack(),version:2},{...defaultPack(),name:'child'},null,[],42])it('rejects invalid pack '+JSON.stringify(invalid),()=>expect(validatePack(invalid)).toBeNull());
 it('rejects oversized or malformed pack',()=>{expect(parsePack(' '.repeat(3000))).toBeNull();expect(parsePack('{')).toBeNull()});
 for(const lang of ['en','id'] as const)it('renders curated localized links '+lang,()=>{const result=renderToStaticMarkup(<CuratedSpotlight pack={{...defaultPack(),event:'ramadan'}} lang={lang} onStory={()=>{}} onLesson={()=>{}}/>);expect(result).toContain(lang==='en'?'Ramadan spotlight':'Sorotan Ramadan');expect(result).toContain(lang==='en'?'A little hello':'Salam kecil yang hangat');expect(result).toContain(lang==='en'?'Moon gate':'Gerbang bulan')});
 it('adult tools show import and removal only if active',()=>{const a=renderToStaticMarkup(<CuratedPackTools lang="en" pack={null} onChange={()=>{}}/>),b=renderToStaticMarkup(<CuratedPackTools lang="id" pack={defaultPack()} onChange={()=>{}}/>);expect(a).toContain('Choose pack JSON');expect(a).not.toContain('Remove spotlight');expect(b).toContain('Hapus sorotan');expect(a).toContain('does not connect')});
});
describe('aggregate founder workspace',()=>{
 it('starts empty and valid',()=>{const w=emptyWorkspace();expect(validateWorkspace(w)).toEqual(w);expect(w.checks.privacy).toBe(false);expect(w.reports.followup).toBeNull();expect(w.packReviewed).toBe(false)});
 it('validates sample separately',()=>{expect(validateWorkspace(sampleWorkspace())).not.toBeNull();expect(emptyWorkspace().reports.baseline).toBeNull()});
 it('blocks unexpected child info and report invalidity',()=>{expect(validateWorkspace({...emptyWorkspace(),name:'child'})).toBeNull();const w=emptyWorkspace();w.reports.baseline=emptyReport();expect(validateWorkspace(w)).toBeNull()});
 it('validates exact feedback counts',()=>{expect(validateFeedback(emptyFeedback())).toEqual(emptyFeedback());for(const invalid of [{...emptyFeedback(),responses:1,controls:2},{...emptyFeedback(),responses:-1},{...emptyFeedback(),responses:1.5},{...emptyFeedback(),responses:10001},{...emptyFeedback(),responses:'1'},{...emptyFeedback(),notes:'x'}])expect(validateFeedback(invalid)).toBeNull()});
 it('strictly validates checklist and content review flags',()=>{expect(validateWorkspace({...emptyWorkspace(),checks:{android:true}})).toBeNull();expect(validateWorkspace({...emptyWorkspace(),packReviewed:'true'})).toBeNull();expect(validateWorkspace({...emptyWorkspace(),revision:-1})).toBeNull()});
 it('suppresses ratios below five and computes descriptive comparison only',()=>{expect(rate(1,4)).toBeNull();expect(rate(0,5)).toBe(0);const row=compareReports(sampleWorkspace())[0];expect(row.left).toBe(65);expect(row.right).toBe(79);expect(row.delta).toBe(14);expect(compareReports(emptyWorkspace()).every(x=>x.delta===null)).toBe(true)});
 it('flags safety concern even for one adult response',()=>{const w=emptyWorkspace();w.feedback.baseline={...emptyFeedback(),responses:1,contentConcern:1};expect(insights(w).some(x=>x.level==='p0')).toBe(true)});
 it('gives no causal inference or forced retention from empty report',()=>{expect(insights(emptyWorkspace())[0].id).toContain('Sampel belum cukup')});
 it('handles low completion with adequate attempts',()=>{const w=sampleWorkspace();w.reports.followup!.counts.arabicCompleted=2;expect(insights(w).some(x=>x.id.includes('Arabic Adventure')&&x.level==='p1')).toBe(true)});
});
describe('admin UI separation',()=>{
 it('sample has no live forms, credentials, or download endpoints',()=>{const html=dashboard(sampleWorkspace(),{sample:true});expect(html).toContain('DATA FIKTIF');expect(html).not.toContain('<form');expect(html).not.toContain('/studio/export');expect(html).toContain("form-action 'none'");expect(html).toContain('<meta name="referrer" content="no-referrer">')});
 it('actual empty dashboard has forms, no fabricated stats, and CSRF field',()=>{const html=dashboard(emptyWorkspace(),{csrf:'test-token',lang:'en'});expect(html).toContain('LOCAL AUTH');expect(html).toContain('<meta name="referrer" content="same-origin">');expect(html).toContain('Baseline / first round');expect(html).toContain('test-token');expect(html).not.toContain('SAMPLE DATA');expect(html).not.toContain('/studio/export/pack')});
 it('login does not reveal credential or dashboard',()=>{const html=loginView('en','<script>');expect(html).toContain('type="password"');expect(html).toContain('<meta name="referrer" content="same-origin">');expect(html).toContain('&lt;script&gt;');expect(html).not.toContain('Reviewed playtest reports')});
});
