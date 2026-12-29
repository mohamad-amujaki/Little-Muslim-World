// V0.10.0 — derive founder-only insights from the existing reviewed aggregate.
// No event capture, identities, learning grades, additional persisted fields or network calls.
import {ACTIVITY_METRICS,BATCHES,MIN_SAMPLE,validateWorkspace,type Batch,type Workspace,type Feedback} from './model';
import {COUNTERS,type Counter} from '../src/analytics';

export const INSIGHT_SCHEMA='lmw-creator-insights-v1';
export type Category='learning'|'journey'|'guide'|'feedback'|'fps'|'frame'|'viewport';
type Label={id:string;en:string};
type Metric={key:string;category:Category;label:Label;read:(w:Workspace,b:Batch)=>[number,number]|null};
const reportMetric=(key:string,category:Category,id:string,en:string,n:Counter,den:readonly Counter[]):Metric=>({
 key,category,label:{id,en},read:(w,b)=>{const c=w.reports[b]?.counts;return c?[c[n],den.reduce((s,k)=>s+c[k],0)]:null;}
});
const feedbackMetric=(key:string,id:string,en:string,n:Exclude<keyof Feedback,'responses'>):Metric=>({
 key,category:'feedback',label:{id,en},read:(w,b)=>[w.feedback[b][n],w.feedback[b].responses]
});
const fps=['fpsLow','fpsMedium','fpsHigh'] as const,frame=['firstFrameFast','firstFrameMedium','firstFrameSlow'] as const,viewport=['compactRuns','mediumRuns','wideRuns'] as const;
const metrics:readonly Metric[]=[
 ...ACTIVITY_METRICS.map(([key,id,en,num,den])=>reportMetric(key,key==='meaningful'||key==='guide'?'journey':'learning',
  key==='garden'?'Penempatan lentera pertama':id,key==='garden'?'First lantern placement':en,num,[den])),
 reportMetric('guide_welcome','guide','Langkah sambutan','Welcome step','guideWelcome',['guideStarted']),
 reportMetric('guide_friend','guide','Langkah sahabat','Friend step','guideFriend',['guideStarted']),
 reportMetric('guide_explore','guide','Langkah eksplorasi','Explore step','guideExplore',['guideStarted']),
 reportMetric('guide_skip','guide','Tur dilewati (opsional)','Tour skipped (optional)','guideSkipped',['guideStarted']),
 feedbackMetric('controls','Kontrol membingungkan','Control friction','controls'),
 feedbackMetric('readability','Keterbacaan','Readability friction','readability'),
 feedbackMetric('technical','Kendala teknis','Technical blockers','technical'),
 feedbackMetric('content','Kekhawatiran konten','Content concerns','contentConcern'),
 feedbackMetric('return_intent','Ingin bermain lagi (niat)','Would return (intent)','wouldReturn'),
 reportMetric('fps_low','fps','Di bawah 24 FPS','Below 24 FPS','fpsLow',fps),
 reportMetric('fps_mid','fps','24–39 FPS','24–39 FPS','fpsMedium',fps),
 reportMetric('fps_high','fps','40 FPS atau lebih','40 FPS or more','fpsHigh',fps),
 reportMetric('frame_fast','frame','Di bawah 0,5 detik','Below 0.5 s','firstFrameFast',frame),
 reportMetric('frame_mid','frame','0,5–<1,5 detik','0.5–<1.5 s','firstFrameMedium',frame),
 reportMetric('frame_slow','frame','1,5 detik atau lebih','1.5 s or more','firstFrameSlow',frame),
 reportMetric('width_compact','viewport','Ringkas (<600px)','Compact (<600px)','compactRuns',viewport),
 reportMetric('width_medium','viewport','Sedang (600–1099px)','Medium (600–1099px)','mediumRuns',viewport),
 reportMetric('width_wide','viewport','Lebar (≥1100px)','Wide (≥1100px)','wideRuns',viewport)
];
export type Availability='missing'|'zero'|'small'|'available';
export type Cell={status:Availability;n:number|null;d:number|null;pct:number|null};
export function metricCell(pair:[number,number]|null):Cell{
 const status:Availability=pair===null?'missing':pair[1]===0?'zero':pair[1]<MIN_SAMPLE?'small':'available';
 // Only publish numerators, denominators and ratios together when eligible.
 return status==='available'&&pair?{status,n:pair[0],d:pair[1],pct:Math.round(100*pair[0]/pair[1])}:{status,n:null,d:null,pct:null};
}
export type MetricRow={key:string;category:Category;label:Label;a:Cell;b:Cell;delta:number|null;comparison:'available'|'withheld'|'duplicate'};
export type Signal={key:string;batch:Batch;level:'p0'|'p1';label:Label;detail:Label};
export function duplicateRounds(w:Workspace){
 const a=w.reports.baseline?.counts,b=w.reports.followup?.counts;
 return !!a&&!!b&&COUNTERS.every(k=>a[k]===b[k]);
}
function roundSignals(w:Workspace,b:Batch):Signal[]{
 const c=w.reports[b]?.counts,f=w.feedback[b],out:Signal[]=[];
 const add=(key:string,level:Signal['level'],id:string,en:string,detailId:string,detailEn:string)=>out.push({key,batch:b,level,label:{id,en},detail:{id:detailId,en:detailEn}});
 // A single reported blocker merits review even when ratio publication is suppressed.
 if(f.contentConcern>0)add('content_hold','p0','Tinjau kekhawatiran konten','Review content concern','Jeda pilot; minta review pengajar yang kompeten.','Pause the pilot; seek qualified educational review.');
 if(f.technical>0||(c?.sceneErrors??0)>0||(c?.contextLosses??0)>0)add('technical_hold','p0','Investigasi kendala teknis','Investigate technical blocker','Jeda pilot dan uji fallback pada perangkat fisik.','Pause the pilot and retest fallback on physical devices.');
 if(f.responses>=MIN_SAMPLE&&(f.controls/f.responses>=.25||f.readability/f.responses>=.25))add('accessibility','p1','Tinjau kontrol dan keterbacaan','Review controls and readability','≥25% respons pada kontrol atau keterbacaan; lakukan uji aksesibilitas.','≥25% of responses flagged controls or readability; test accessibility.');
 const windows=c?fps.reduce((s,k)=>s+c[k],0):0;
 if(c&&windows>=MIN_SAMPLE&&c.fpsLow/windows>=.25)add('graphics','p1','Tinjau performa grafis','Review graphics performance','≥25% sampel jendela frame rate di bawah 24 FPS; ukur pada perangkat fisik.','≥25% of frame windows below 24 FPS; measure on physical devices.');
 return out;
}
export function deriveIntelligence(w:Workspace){
 const duplicate=duplicateRounds(w);
 const rows:MetricRow[]=metrics.map(m=>{
  const a=metricCell(m.read(w,'baseline')),b=metricCell(m.read(w,'followup'));
  // Feedback rounds are manually attributed and cannot establish cohort independence.
  // Withhold all deltas if both game reports match exactly.
  const comparison=duplicate?'duplicate':a.pct!==null&&b.pct!==null?'available':'withheld';
  return {key:m.key,category:m.category,label:m.label,a,b,comparison,delta:comparison==='available'?b.pct!-a.pct!:null};
 });
 const latest:Batch=w.reports.followup?'followup':'baseline';
 const signals=BATCHES.flatMap(b=>roundSignals(w,b));
 // Only the latest available game round is used for completion-review recommendations.
 for(const row of rows.filter(x=>x.category==='learning'||x.key==='meaningful')){
  const cell=latest==='baseline'?row.a:row.b;
  if(cell.n!==null&&cell.d!==null&&cell.n/cell.d<.60)signals.push({
   key:'flow_'+row.key,batch:latest,level:'p1',label:{id:'Tinjau alur '+row.label.id,en:'Review '+row.label.en+' flow'},
   detail:{id:'Rasio sebelum pembulatan <60% dari minimal 5 percobaan/sesi. Amati kejelasan instruksi dan pilihan berhenti; bukan kegagalan anak.',en:'Unrounded rate below 60% from at least 5 attempts/runs. Observe instruction clarity and voluntary stopping; this is not child failure.'}
  });
 }
 const ordered=signals.sort((a,b)=>Number(a.level==='p1')-Number(b.level==='p1'));
 const activityRows=rows.filter(x=>x.category==='learning'||x.category==='journey');
 const coverage=(b:Batch)=>({hasReport:w.reports[b]!==null,gameAvailable:activityRows.filter(x=>(b==='baseline'?x.a:x.b).status==='available').length,total:activityRows.length,adultAvailable:w.feedback[b].responses>=MIN_SAMPLE});
 return {rows,latest,duplicate,signals:ordered,hold:ordered.some(x=>x.level==='p0'),coverage:{baseline:coverage('baseline'),followup:coverage('followup')},hasData:BATCHES.some(b=>!!w.reports[b]||w.feedback[b].responses>0)};
}
export function exportIntelligenceCsv(workspace:Workspace){
 const w=validateWorkspace(workspace);if(!w)throw Error('Invalid workspace');
 const data=deriveIntelligence(w);if(!data.hasData)throw Error('No reviewed data');
 const cols=['schema','category','metric','baseline_status','baseline_n','baseline_d','baseline_pct','followup_status','followup_n','followup_d','followup_pct','comparison','delta_pp'];
 const cell=(c:Cell)=>[c.status,c.n??'',c.d??'',c.pct??''];
 // Fixed keys, statuses and bounded numeric fields only: no CSV user text/formula, secrets or IDs.
 const rows=data.rows.map(r=>[INSIGHT_SCHEMA,r.category,r.key,...cell(r.a),...cell(r.b),r.comparison,r.delta??''].join(','));
 return [cols.join(','),...rows].join('\r\n')+'\r\n';
}
