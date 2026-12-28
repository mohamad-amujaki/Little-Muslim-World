// V0.9.8: first-party local, opt-in aggregate counts only. No event log, identifiers,
// networking, free text, actual dates, URLs, IPs, answers, coordinates or user agents.
import {useSyncExternalStore} from 'react';
export const COUNTERS=[
 'runs','meaningfulRuns','guideStarted','guideWelcome','guideFriend','guideExplore','guideCompleted','guideSkipped',
 'dashStarted','dashCompleted','chefStarted','chefCompleted','gardenStarted','gardenDecorated','arabicStarted','arabicCompleted','storyStarted','storyCompleted',
 'villageOpened','fountainUsed','flowersWatered','lanternsUsed','noorTalked','greetings','kamilSelected','maryamSelected',
 'compactRuns','mediumRuns','wideRuns','detailScenes','ecoScenes','illustratedScenes','autoDownshifts','contextLosses','sceneErrors','webglUnavailable',
 'fpsLow','fpsMedium','fpsHigh','firstFrameFast','firstFrameMedium','firstFrameSlow'
] as const;
export type Counter=typeof COUNTERS[number];
export type Counts=Record<Counter,number>;
export type Report={schema:'lmw-creator-aggregate-v1';version:1;counts:Counts};
export const MAX_COUNT=1_000_000;
export const MAX_REPORT_BYTES=16_384;
const allowed=new Set<string>(COUNTERS);
export function emptyReport():Report{return {schema:'lmw-creator-aggregate-v1',version:1,counts:Object.fromEntries(COUNTERS.map(k=>[k,0])) as Counts}}
const plain=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
export function validateReport(v:unknown):Report|null{
 if(!plain(v)||Object.keys(v).sort().join(',')!=='counts,schema,version'||v.schema!=='lmw-creator-aggregate-v1'||v.version!==1||!plain(v.counts))return null;
 const c=v.counts;
 if(Object.keys(c).length!==COUNTERS.length||Object.keys(c).some(k=>!allowed.has(k)))return null;
 const report=emptyReport();
 for(const k of COUNTERS){const n=c[k];if(typeof n!=='number'||!Number.isSafeInteger(n)||n<0||n>MAX_COUNT)return null;report.counts[k]=n}
 // A meaningful run must have actually begun. A run has one width category.
 if(report.counts.meaningfulRuns>report.counts.runs||report.counts.compactRuns+report.counts.mediumRuns+report.counts.wideRuns!==report.counts.runs)return null;
 // Each reported successful activity must originate in an attempted activity.
 for(const [a,b] of [['dashCompleted','dashStarted'],['chefCompleted','chefStarted'],['gardenDecorated','gardenStarted'],['arabicCompleted','arabicStarted'],['storyCompleted','storyStarted'],['guideCompleted','guideStarted'],['guideSkipped','guideStarted']] as const)if(report.counts[a]>report.counts[b])return null;
 if(report.counts.guideCompleted+report.counts.guideSkipped>report.counts.guideStarted||['guideWelcome','guideFriend','guideExplore'].some(k=>report.counts[k as Counter]>report.counts.guideStarted))return null;
 return report;
}
export function parseReport(text:string):Report|null{
 if(typeof text!=='string'||text.length>MAX_REPORT_BYTES||new TextEncoder().encode(text).length>MAX_REPORT_BYTES)return null;
 try{return validateReport(JSON.parse(text))}catch{return null}
}
export function mergeReports(a:Report,b:Report):Report|null{
 const x=validateReport(a),y=validateReport(b);if(!x||!y)return null;
 const next=emptyReport();for(const k of COUNTERS){const n=x.counts[k]+y.counts[k];if(n>MAX_COUNT)return null;next.counts[k]=n}
 return validateReport(next);
}
export function exportJson(r:Report){const safe=validateReport(r);if(!safe)throw new Error('Invalid aggregate');return JSON.stringify(safe,null,2)}
export function exportCsv(r:Report){const safe=validateReport(r);if(!safe)throw new Error('Invalid aggregate');return ['schema,metric,count',...COUNTERS.map(k=>safe.schema+','+k+','+safe.counts[k])].join('\r\n')+'\r\n'}
export function percent(n:number,d:number){return d>0?Math.min(100,Math.round(n/d*100)):null}
export const viewportBucket=(w:number):Counter=>w<600?'compactRuns':w<1100?'mediumRuns':'wideRuns';
export const fpsBucket=(fps:number):'fpsLow'|'fpsMedium'|'fpsHigh'|null=>!Number.isFinite(fps)||fps<=0?null:fps<24?'fpsLow':fps<40?'fpsMedium':'fpsHigh';
export const firstFrameBucket=(ms:number):'firstFrameFast'|'firstFrameMedium'|'firstFrameSlow'|null=>!Number.isFinite(ms)||ms<0?null:ms<500?'firstFrameFast':ms<1500?'firstFrameMedium':'firstFrameSlow';
const starts={dash:'dashStarted',chef:'chefStarted',garden:'gardenStarted',story:'storyStarted',explore:'villageOpened'} as const;
const completes={dash:'dashCompleted',chef:'chefCompleted',garden:'gardenDecorated',arabic:'arabicCompleted',story:'storyCompleted'} as const;
export type Activity=keyof typeof completes;
export type Recordable=Exclude<Counter,'runs'|'meaningfulRuns'|'compactRuns'|'mediumRuns'|'wideRuns'|'dashCompleted'|'chefCompleted'|'gardenDecorated'|'arabicCompleted'|'storyCompleted'>;
type Snapshot={recording:boolean;report:Report};
export function createPlaytest(){
 let data:Snapshot={recording:false,report:emptyReport()},meaningful=false,lastScreen='',attempts=new Set<Activity>(),listeners=new Set<()=>void>();
 const emit=(next:Snapshot)=>{data=next;for(const fn of listeners)fn()};
 function change(keys:Counter[]){
  if(keys.some(k=>data.report.counts[k]>=MAX_COUNT))return false;
  const counts={...data.report.counts};for(const k of keys)counts[k]++;
  emit({...data,report:{...data.report,counts}});return true;
 }
 function start(width:number){
  if(data.recording||!Number.isFinite(width)||width<=0||!change(['runs',viewportBucket(width)]))return false;
  meaningful=false;lastScreen='';attempts.clear();emit({...data,recording:true});return true;
 }
 function stop(){if(data.recording){attempts.clear();lastScreen='';emit({...data,recording:false})}}
 function record(key:Recordable){if(!data.recording||!allowed.has(key)||['runs','meaningfulRuns','compactRuns','mediumRuns','wideRuns',...Object.values(completes)].includes(key))return false;return change([key])}
 function screen(name:string){
  if(!data.recording||name===lastScreen)return;
  lastScreen=name;attempts.clear();
  if(Object.prototype.hasOwnProperty.call(starts,name)){
   const startKey=starts[name as keyof typeof starts];if(record(startKey)&&name!=='explore')attempts.add(name as Activity);
  }
 }
 function arabicStart(){if(data.recording&&record('arabicStarted'))attempts.add('arabic')}
 function complete(game:Activity){
  if(!data.recording||!attempts.has(game))return false;
  if(!change(meaningful?[completes[game]]:[completes[game],'meaningfulRuns']))return false;
  attempts.delete(game);meaningful=true;return true;
 }
 return {
  get:()=>data,subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn)}},start,stop,record,screen,arabicStart,complete,
  clear:()=>{stop();meaningful=false;emit({recording:false,report:emptyReport()})},
  merge:(r:Report)=>{if(data.recording)return false;const next=mergeReports(data.report,r);if(!next)return false;emit({recording:false,report:next});return true},
  restore:(r:Report)=>{if(data.recording)return false;const next=validateReport(r);if(!next)return false;emit({recording:false,report:next});return true}
 };
}
export const playtest=createPlaytest();
export function useRecording(){return useSyncExternalStore(playtest.subscribe,()=>playtest.get().recording,()=>false)}
export function usePlaytest(){return useSyncExternalStore(playtest.subscribe,playtest.get,playtest.get)}
export function recordFps(fps:number){const k=fpsBucket(fps);if(k)playtest.record(k)}
export function recordFirstFrame(ms:number){const k=firstFrameBucket(ms);if(k)playtest.record(k)}
