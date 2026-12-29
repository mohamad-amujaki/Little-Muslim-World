// Local administrator model. Stores only two reviewed aggregate snapshots,
// aggregate adult feedback, curated pack and founder-attested checklist.
import {type Report,validateReport,emptyReport,type Counter} from '../src/analytics';
import {type ContentPack,defaultPack,validatePack} from '../src/content-pack';
export const BATCHES=['baseline','followup'] as const;
export type Batch=typeof BATCHES[number];
export const FEEDBACK=['responses','controls','readability','technical','contentConcern','wouldReturn'] as const;
export type Feedback=Record<typeof FEEDBACK[number],number>;
export const CHECKS=['android','iphone','ipad','laptop','offline','accessibility','education','privacy','consentPlan','security'] as const;
export type Check=typeof CHECKS[number];
export type Workspace={schema:'lmw-admin-workspace-v1';revision:number;reports:Record<Batch,Report|null>;feedback:Record<Batch,Feedback>;pack:ContentPack;packReviewed:boolean;checks:Record<Check,boolean>};
const exact=(x:unknown,keys:readonly string[]):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===[...keys].sort().join(',');
export const emptyFeedback=():Feedback=>Object.fromEntries(FEEDBACK.map(k=>[k,0])) as Feedback;
export const emptyChecks=()=>Object.fromEntries(CHECKS.map(k=>[k,false])) as Record<Check,boolean>;
export const emptyWorkspace=():Workspace=>({schema:'lmw-admin-workspace-v1',revision:0,reports:{baseline:null,followup:null},feedback:{baseline:emptyFeedback(),followup:emptyFeedback()},pack:defaultPack(),packReviewed:false,checks:emptyChecks()});
export function validateFeedback(v:unknown):Feedback|null{
 if(!exact(v,FEEDBACK))return null;const f=emptyFeedback();
 for(const k of FEEDBACK){const n=v[k];if(typeof n!=='number'||!Number.isInteger(n)||n<0||n>10000)return null;f[k]=n}
 return FEEDBACK.every(k=>f[k]<=f.responses)?f:null;
}
export function validateWorkspace(v:unknown):Workspace|null{
 if(!exact(v,['schema','revision','reports','feedback','pack','packReviewed','checks'])||v.schema!=='lmw-admin-workspace-v1'||typeof v.revision!=='number'||!Number.isSafeInteger(v.revision)||v.revision<0||v.revision>=Number.MAX_SAFE_INTEGER||typeof v.packReviewed!=='boolean'||!exact(v.reports,BATCHES)||!exact(v.feedback,BATCHES)||!exact(v.checks,CHECKS))return null;
 const p=validatePack(v.pack);if(!p)return null;const w=emptyWorkspace();w.revision=v.revision;w.pack=p;w.packReviewed=v.packReviewed;
 for(const b of BATCHES){const r=v.reports[b],f=validateFeedback(v.feedback[b]);if(!f)return null;const clean=r===null?null:validateReport(r);if(r!==null&&(!clean||clean.counts.runs<1))return null;w.reports[b]=clean;w.feedback[b]=f}
 for(const k of CHECKS){if(typeof v.checks[k]!=='boolean')return null;w.checks[k]=v.checks[k] as boolean}
 return w;
}
export const ACTIVITY_METRICS=[
 ['meaningful','Sesi bermakna','Meaningful runs','meaningfulRuns','runs'],
 ['guide','Onboarding','Onboarding','guideCompleted','guideStarted'],
 ['dash','Ramadan Dash','Ramadan Dash','dashCompleted','dashStarted'],
 ['chef','Iftar Chef','Iftar Chef','chefCompleted','chefStarted'],
 ['garden','Kindness Garden','Kindness Garden','gardenDecorated','gardenStarted'],
 ['arabic','Arabic Adventure','Arabic Adventure','arabicCompleted','arabicStarted'],
 ['story','Cerita kebaikan','Kindness stories','storyCompleted','storyStarted']
] as const satisfies readonly (readonly [string,string,string,Counter,Counter])[];
// Descriptive ratios only. Suppress ratios from fewer than five denominator
// observations; do not infer causal improvement, mastery or individual users.
export const MIN_SAMPLE=5;
export function rate(n:number,d:number):number|null{return d>=MIN_SAMPLE?Math.round(n/d*100):null}
export function compareReports(w:Workspace){
 return ACTIVITY_METRICS.map(([key,id,en,num,den])=>{
  const a=w.reports.baseline?.counts,b=w.reports.followup?.counts;
  const left=a?rate(a[num],a[den]):null,right=b?rate(b[num],b[den]):null;
  return {key,id,en,a:a?[a[num],a[den]]:null,b:b?[b[num],b[den]]:null,left,right,delta:left===null||right===null?null:right-left};
 });
}
// Legacy V0.9.9 helper retained for regression tests. V0.10.0 uses deriveIntelligence.
export function insights(w:Workspace){
 const batch=w.reports.followup?'followup':'baseline',r=w.reports[batch],f=w.feedback[batch],out:{level:'p0'|'p1'|'info';id:string;en:string}[]=[];
 if(f.contentConcern>0)out.push({level:'p0',id:'Jeda pilot; tinjau kekhawatiran konten dengan reviewer yang kompeten.',en:'Pause pilot and review content concerns with a qualified reviewer.'});
 if((r?.counts.contextLosses??0)+(r?.counts.sceneErrors??0)>0||f.technical>0)out.push({level:'p0',id:'Tinjau masalah teknis dan coba ulang fallback pada perangkat asli.',en:'Investigate technical problems and retest fallback on physical devices.'});
 if(!r||r.counts.runs<MIN_SAMPLE)out.push({level:'info',id:'Sampel belum cukup untuk rasio sesi. Lanjutkan hanya jika pilot disetujui dan sukarela.',en:'Insufficient playtest sample for session rates. Continue only with approved voluntary pilot.'});
 else for(const m of ACTIVITY_METRICS){const [,id,en,n,d]=m,p=rate(r.counts[n],r.counts[d]);if(p!==null&&p<60)out.push({level:'p1',id:`Tinjau alur ${id}: ${r.counts[n]}/${r.counts[d]} selesai. Amati kebingungan tanpa menekan anak.`,en:`Review ${en}: ${r.counts[n]}/${r.counts[d]} completed. Observe confusion without pressuring children.`})}
 if(f.responses>=MIN_SAMPLE&&(f.controls/f.responses>=.25||f.readability/f.responses>=.25))out.push({level:'p1',id:'Observasi dewasa menunjukkan kendala kontrol atau keterbacaan. Prioritaskan uji aksesibilitas.',en:'Adult observations indicate control or readability friction. Prioritize accessibility testing.'});
 if(!out.length)out.push({level:'info',id:'Belum ada pemicu aturan. Ini bukan bukti tidak ada masalah.',en:'No rules triggered. This is not evidence of no problems.'});
 return out;
}
export function sampleWorkspace():Workspace{
 const w=emptyWorkspace();for(const b of BATCHES){const r=emptyReport();const a=b==='baseline';Object.assign(r.counts,{runs:a?20:24,meaningfulRuns:a?13:19,compactRuns:a?12:15,mediumRuns:5,wideRuns:a?3:4,guideStarted:20,guideWelcome:20,guideFriend:18,guideExplore:16,guideCompleted:a?12:16,guideSkipped:2,dashStarted:18,dashCompleted:a?11:14,chefStarted:15,chefCompleted:11,gardenStarted:12,gardenDecorated:8,arabicStarted:16,arabicCompleted:a?8:12,storyStarted:13,storyCompleted:9,fpsLow:a?12:6,fpsMedium:10,fpsHigh:24,firstFrameFast:a?8:14,firstFrameMedium:7,firstFrameSlow:a?5:3,sceneErrors:a?1:0});w.reports[b]=r;w.feedback[b]={responses:12,controls:a?5:2,readability:2,technical:a?2:0,contentConcern:0,wouldReturn:9};}w.pack={...w.pack,event:'ramadan',quest:'friend',lesson:'garden'};return w;
}
