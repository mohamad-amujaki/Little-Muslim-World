import {describe,it,expect} from 'vitest';
import {deriveIntelligence,exportIntelligenceCsv,duplicateRounds,metricCell,INSIGHT_SCHEMA} from '../admin/intelligence';
import {dashboard} from '../admin/view';
import {emptyFeedback,emptyWorkspace,sampleWorkspace,validateWorkspace,type Workspace} from '../admin/model';
import {emptyReport,MAX_COUNT} from './analytics';

const metric=(w:Workspace,key:string)=>deriveIntelligence(w).rows.find(r=>r.key===key)!;
const run=(n:number)=>{const r=emptyReport();r.counts.runs=n;r.counts.compactRuns=n;return r};
describe('V0.10.0 computed insight cells',()=>{
 it('distinguishes absent, zero, small and eligible denominators',()=>{
  expect(metricCell(null)).toEqual({status:'missing',n:null,d:null,pct:null});
  expect(metricCell([0,0])).toEqual({status:'zero',n:null,d:null,pct:null});
  expect(metricCell([3,4])).toEqual({status:'small',n:null,d:null,pct:null});
  expect(metricCell([0,5])).toEqual({status:'available',n:0,d:5,pct:0});
  expect(metricCell([5,5]).pct).toBe(100);
 });
 it('shows nothing fabricated in an empty workspace',()=>{
  const d=deriveIntelligence(emptyWorkspace());
  expect(d.rows).toHaveLength(25);
  expect(d.rows.every(r=>r.a.pct===null&&r.b.pct===null&&r.delta===null)).toBe(true);
  expect(d.hasData).toBe(false);expect(d.hold).toBe(false);expect(d.signals).toEqual([]);
 });
 it('derives 7 activity rates, coverage and rounded pp correctly',()=>{
  const w=sampleWorkspace(),d=deriveIntelligence(w);
  expect(d.coverage.baseline.gameAvailable).toBe(7);
  expect(d.coverage.followup.gameAvailable).toBe(7);
  expect(d.latest).toBe('followup');
  expect(metric(w,'meaningful')).toMatchObject({a:{n:13,d:20,pct:65},b:{n:19,d:24,pct:79},delta:14});
  expect(metric(w,'arabic')).toMatchObject({a:{n:8,d:16,pct:50},b:{n:12,d:16,pct:75},delta:25});
 });
 it('never uses run count for activity starts, frame windows or adult feedback',()=>{
  const w=sampleWorkspace();
  expect(metric(w,'dash').a.d).toBe(18);
  expect(metric(w,'fps_low').a.d).toBe(46);
  expect(metric(w,'frame_slow').a.d).toBe(20);
  expect(metric(w,'controls').a.d).toBe(12);
  expect(metric(w,'width_compact').a.d).toBe(20);
 });
 it('can use an activity rate even when runs <5 because attempts can repeat',()=>{
  const w=emptyWorkspace();w.reports.baseline=run(1);
  Object.assign(w.reports.baseline.counts,{arabicStarted:10,arabicCompleted:3});
  expect(metric(w,'arabic').a.pct).toBe(30);
  expect(metric(w,'meaningful').a.status).toBe('small');
  expect(deriveIntelligence(w).signals.some(x=>x.key==='flow_arabic')).toBe(true);
 });
 it('never derives a delta if either denominator is small or absent',()=>{
  const w=sampleWorkspace();w.reports.followup!.counts.arabicStarted=4;w.reports.followup!.counts.arabicCompleted=3;
  expect(metric(w,'arabic')).toMatchObject({b:{status:'small',n:null,d:null,pct:null},delta:null,comparison:'withheld'});
  w.reports.followup=null;expect(metric(w,'arabic').comparison).toBe('withheld');
 });
 it('treats identical reports conservatively and withholds every delta',()=>{
  const w=sampleWorkspace();w.reports.followup=structuredClone(w.reports.baseline);
  expect(duplicateRounds(w)).toBe(true);
  expect(deriveIntelligence(w).rows.every(r=>r.delta===null&&r.comparison==='duplicate')).toBe(true);
 });
 it('handles large bounded window sums without overflow',()=>{
  const w=emptyWorkspace();w.reports.baseline=run(1);
  Object.assign(w.reports.baseline.counts,{fpsLow:MAX_COUNT,fpsMedium:MAX_COUNT,fpsHigh:MAX_COUNT});
  expect(metric(w,'fps_low').a).toEqual({status:'available',n:MAX_COUNT,d:3*MAX_COUNT,pct:33});
 });
 it('does not mutate a validated v1 workspace or create new fields',()=>{
  const w=sampleWorkspace(),before=JSON.stringify(w);
  deriveIntelligence(w);exportIntelligenceCsv(w);
  expect(JSON.stringify(w)).toBe(before);expect(validateWorkspace(w)).toEqual(w);
 });
});
describe('decision rules',()=>{
 it('keeps baseline technical P0 visible despite improved follow-up and sorts P0 first',()=>{
  const d=deriveIntelligence(sampleWorkspace());expect(d.hold).toBe(true);
  expect(d.signals[0]).toMatchObject({key:'technical_hold',batch:'baseline',level:'p0'});
  expect(d.signals.some(s=>s.key==='graphics'&&s.batch==='baseline')).toBe(true);
 });
 it('flags a single safety concern even when adult metric cannot publish a ratio',()=>{
  const w=emptyWorkspace();w.feedback.followup={...emptyFeedback(),responses:1,contentConcern:1};
  expect(metric(w,'content').b.status).toBe('small');
  expect(deriveIntelligence(w).signals).toContainEqual(expect.objectContaining({key:'content_hold',batch:'followup',level:'p0'}));
 });
 it('includes feedback-only rounds without implying game data',()=>{
  const w=emptyWorkspace();w.feedback.followup={...emptyFeedback(),responses:8,readability:2};
  const d=deriveIntelligence(w);
  expect(d.hasData).toBe(true);expect(d.coverage.followup.hasReport).toBe(false);
  expect(d.signals.some(s=>s.key==='accessibility'&&s.batch==='followup')).toBe(true);
 });
 it('thresholds are inclusive for friction/graphics but strictly below 60% for flow',()=>{
  const w=emptyWorkspace();w.reports.baseline=run(5);
  Object.assign(w.reports.baseline.counts,{meaningfulRuns:3,arabicStarted:5,arabicCompleted:3,fpsLow:2,fpsHigh:6});
  w.feedback.baseline={...emptyFeedback(),responses:8,controls:2};
  const d=deriveIntelligence(w);expect(d.signals.some(s=>s.key==='graphics')).toBe(true);
  expect(d.signals.some(s=>s.key==='accessibility')).toBe(true);
  expect(d.signals.some(s=>s.key==='flow_arabic'||s.key==='flow_meaningful')).toBe(false);
 });
 it('never treats opting out of onboarding as a completion problem, even with enough starts',()=>{
  const w=emptyWorkspace();w.reports.baseline=run(1);
  Object.assign(w.reports.baseline.counts,{guideStarted:10,guideSkipped:10});
  expect(deriveIntelligence(w).signals).toEqual([]);
 });
 it('does not raise any flow signal for voluntary skip or small denominators',()=>{
  const w=emptyWorkspace();w.reports.baseline=run(3);
  Object.assign(w.reports.baseline.counts,{guideStarted:4,guideSkipped:4,arabicStarted:4});
  expect(deriveIntelligence(w).signals).toEqual([]);
 });
});
describe('reviewed CSV and admin view',()=>{
 it('exports exactly 25 fixed rows and status columns using CRLF',()=>{
  const csv=exportIntelligenceCsv(sampleWorkspace()),lines=csv.trimEnd().split('\r\n');
  expect(lines).toHaveLength(26);expect(lines.every(l=>l.split(',').length===13)).toBe(true);
  expect(lines[0]).toBe('schema,category,metric,baseline_status,baseline_n,baseline_d,baseline_pct,followup_status,followup_n,followup_d,followup_pct,comparison,delta_pp');
  expect(csv).toContain(INSIGHT_SCHEMA+',learning,arabic,available,8,16,50,available,12,16,75,available,25');
  expect(csv).not.toMatch(/csrf|password|workspace|player_id/i);
 });
 it('leaves cells empty for small observations rather than printing zero or raw counts',()=>{
  const w=emptyWorkspace();w.reports.baseline=run(3);
  expect(exportIntelligenceCsv(w)).toContain(',journey,meaningful,small,,,,missing,,,,withheld,\r\n');
 });
 it('rejects empty or invalid inputs',()=>{
  expect(()=>exportIntelligenceCsv(emptyWorkspace())).toThrow('No reviewed data');
  expect(()=>exportIntelligenceCsv({...emptyWorkspace(),name:'child'} as Workspace)).toThrow('Invalid workspace');
 });
 for(const lang of ['id','en'] as const)it('renders semantic paired bars, clear limitations, and no export in sample '+lang,()=>{
  const html=dashboard(sampleWorkspace(),{sample:true,lang});
  expect(html).toContain('Learning Insights');expect(html).toContain('25 pp');expect(html).toContain('75% · 12/16');
  expect(html).toContain(lang==='id'?'JEDA & TINJAU':'PAUSE & REVIEW');
  expect(html).not.toMatch(/<form\b|<script\b|\/studio\/export\//);
  expect(html).toContain(lang==='id'?'bukan kemampuan belajar':'not proficiency');
 });
 it('requires reviewed export, CSRF and revision on a real populated dashboard',()=>{
  const w=sampleWorkspace();w.revision=17;
  const html=dashboard(w,{csrf:'test-token'});
  expect(html).toContain('action="/studio/export/insights"');expect(html).toContain('name="revision" value="17"');
  expect(html).toContain('name="reviewed" value="yes" required');expect(html).toContain('test-token');
  expect(dashboard(emptyWorkspace())).not.toContain('/studio/export/insights');
 });
 it('reports duplicate-round warning and suppresses the comparative delta',()=>{
  const w=sampleWorkspace();w.reports.followup=structuredClone(w.reports.baseline);
  expect(dashboard(w,{lang:'en'})).toContain('A and B are identical.');
  expect(exportIntelligenceCsv(w)).toContain(',duplicate,\r\n');
 });
});
