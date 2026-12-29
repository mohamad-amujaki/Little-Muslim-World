// Shared, pure workspace mutation policy; no transport, identity, I/O or timestamps.
import {BATCHES,CHECKS,FEEDBACK,emptyWorkspace,validateFeedback,validateWorkspace,type Workspace,type Batch} from './model';
import {parseReport,exportJson} from '../src/analytics';
import {validatePack} from '../src/content-pack';
export type Form=Record<string,string>;
export const safeInt=(s:unknown):number|null=>typeof s==='string'&&/^\d{1,16}$/.test(s)&&Number.isSafeInteger(Number(s))?Number(s):null;
export function fields(form:Form,required:readonly string[],optional:readonly string[]=[]){const k=Object.keys(form);return required.every(x=>Object.hasOwn(form,x))&&k.every(x=>required.includes(x)||optional.includes(x))}
export type Mutation={ok:true;workspace:Workspace}|{ok:false;status:400|409;message:string};
const fail=(status:400|409,message:string):Mutation=>({ok:false,status,message});
export function mutateWorkspace(current:Workspace,f:Form):Mutation{
 const w=validateWorkspace(current);
 if(!w)return fail(400,'Invalid workspace.');
 if(safeInt(f.revision)!==w.revision)return fail(409,'Workspace changed. Review again before saving.');
 if(w.revision>=Number.MAX_SAFE_INTEGER-1)return fail(409,'Revision limit reached.');
 const required=['csrf','revision','action','lang'];
 const selected=BATCHES.includes(f.batch as Batch),batch=f.batch as Batch,reviewed=f.reviewed==='yes';
 if(f.action==='report'){
  const r=parseReport(f.report);
  if(!fields(f,[...required,'batch','report','reviewed'])||!selected||!reviewed||!r||r.counts.runs<1)return fail(400,'Invalid or unreviewed aggregate. No changes saved.');
  const other=batch==='baseline'?'followup':'baseline';
  if(w.reports[other]&&exportJson(w.reports[other])===exportJson(r))return fail(409,'Exact matching aggregate already occupies the other round. Review independent data.');
  w.reports[batch]=r;
 }else if(f.action==='delete-report'){
  if(!fields(f,[...required,'batch','reviewed'])||!selected||!reviewed)return fail(400,'Confirm deletion.');
  w.reports[batch]=null;
 }else if(f.action==='feedback'){
  const feedback=validateFeedback(Object.fromEntries(FEEDBACK.map(k=>[k,safeInt(f[k])])));
  if(!fields(f,[...required,'batch','reviewed',...FEEDBACK])||!selected||!reviewed||!feedback)return fail(400,'Invalid or unreviewed feedback counts.');
  w.feedback[batch]=feedback;
 }else if(f.action==='content'){
  const p=validatePack({schema:'lmw-curated-content-v1',version:1,event:f.event,quest:f.quest,lesson:f.lesson});
  if(!fields(f,[...required,'event','quest','lesson'],['reviewed'])||!p||(f.reviewed!==undefined&&!reviewed))return fail(400,'Invalid curated selection.');
  w.pack=p;w.packReviewed=reviewed;
 }else if(f.action==='checks'){
  if(!fields(f,required,CHECKS)||CHECKS.some(k=>f[k]!==undefined&&f[k]!=='yes'))return fail(400,'Invalid checklist.');
  for(const k of CHECKS)w.checks[k]=f[k]==='yes';
 }else if(f.action==='reset'){
  if(!fields(f,[...required,'reviewed'])||!reviewed)return fail(400,'Confirm reset.');
  const next=emptyWorkspace();next.revision=w.revision+1;return {ok:true,workspace:next};
 }else return fail(400,'Unknown action.');
 w.revision++;const next=validateWorkspace(w);
 return next?{ok:true,workspace:next}:fail(400,'Invalid workspace.');
}
