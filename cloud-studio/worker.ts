import {dashboard} from '../admin/view';
import {fields,safeInt,mutateWorkspace,type Form} from '../admin/actions';
import {deriveIntelligence,exportIntelligenceCsv} from '../admin/intelligence';
import {exportJson} from '../src/analytics';
import {d1Store,type D1} from './store';
import {configured,verifyAccess,mintCsrf,verifyCsrf,type AccessConfig} from './auth';

const HOST='studio.game-edukatif-anak.my.id',ORIGIN='https://'+HOST,LIMIT=65536;
export type Env=AccessConfig&{DB:D1;STUDIO_RATE_LIMIT:{limit(input:{key:string}):Promise<{success:boolean}>}};
const headers={
 'Cache-Control':'private, no-store, max-age=0','Pragma':'no-cache','Referrer-Policy':'same-origin',
 'X-LMW-Creator-Studio':'0.10.3-cloud','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
 'Cross-Origin-Resource-Policy':'same-origin','X-Robots-Tag':'noindex, nofollow, noarchive',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()',
 'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};
class InvalidForm extends Error{constructor(readonly status:number){super('Invalid request')}}
async function readForm(req:Request):Promise<Form>{
 if(!/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(req.headers.get('content-type')||''))throw new InvalidForm(415);
 const len=req.headers.get('content-length');if(len!==null&&(!/^\d+$/.test(len)||Number(len)>LIMIT))throw new InvalidForm(413);
 if(!req.body)throw new InvalidForm(400);
 const reader=req.body.getReader(),dec=new TextDecoder('utf-8',{fatal:true});let bytes=0,text='';
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>LIMIT){await reader.cancel();throw new InvalidForm(413)}text+=dec.decode(value,{stream:true})}text+=dec.decode()}
 catch(e){if(e instanceof InvalidForm)throw e;throw new InvalidForm(400)}
 finally{reader.releaseLock()}
 const f=new URLSearchParams(text),keys=[...f.keys()];if(keys.length>30||new Set(keys).size!==keys.length)throw new InvalidForm(400);
 return Object.fromEntries(f);
}
export default {async fetch(req:Request,env:Env):Promise<Response>{
 const reply=(status:number,body='',extra:Record<string,string>={})=>new Response(req.method==='HEAD'?null:body,{status,headers:{...headers,'Content-Type':'text/plain; charset=utf-8',...extra}});
 const html=(status:number,body:string)=>reply(status,body,{'Content-Type':'text/html; charset=utf-8'});
 const redirect=(location:string)=>reply(303,'',{Location:location});
 try{
  const u=new URL(req.url),host=req.headers.get('host');
  if(u.origin!==ORIGIN||(host!==null&&host!==HOST))return reply(403,'Invalid host.');
  if(!configured(env)||!env.DB||!env.STUDIO_RATE_LIMIT)return reply(503,'Studio unavailable.');
  const identity=await verifyAccess(req,env);if(!identity)return reply(401,'Authorized founder required.');
  // One founder; constant key only, no IP, email or identity persisted by this binding.
  if(!(await env.STUDIO_RATE_LIMIT.limit({key:'studio-founder'})).success)return reply(429,'Please retry later.',{'Retry-After':'60'});
  const lang=u.searchParams.get('lang')==='en'?'en':'id',path=u.pathname,store=d1Store(env.DB);
  const reading=req.method==='GET'||req.method==='HEAD';
  if(reading&&(path==='/'||path==='/studio'))return redirect('/studio/?lang='+lang);
  if(reading&&path==='/studio/health')return reply(200,'Creator Studio Cloud Edition is running.\n');
  if(!path.startsWith('/studio/'))return reply(404,'Not found.');
  if(reading){
   if(path==='/studio/')return html(200,dashboard((await store.load()).workspace,{lang,csrf:await mintCsrf(identity,env.CSRF_SECRET),cloud:true}));
   if(path==='/studio/export/insights'||path==='/studio/update'||path==='/studio/logout')return reply(405,'Submit the reviewed form.',{Allow:'POST'});
   if(path==='/studio/export/pack'){
    const w=(await store.load()).workspace;if(!w.packReviewed)return reply(409,'Review content selections before export.');
    return reply(200,JSON.stringify(w.pack,null,2),{'Content-Type':'application/json','Content-Disposition':'attachment; filename="LMW-Curated-Spotlight.json"'});
   }
   const batch=path.match(/^\/studio\/export\/report\/(baseline|followup)$/)?.[1] as 'baseline'|'followup'|undefined;
   if(batch){const w=(await store.load()).workspace,r=w.reports[batch];if(r)return reply(200,exportJson(r),{'Content-Type':'application/json','Content-Disposition':`attachment; filename="LMW-${batch}-Aggregate.json"`})}
   return reply(404,'Not found.');
  }
  if(req.method!=='POST')return reply(405,'Method not allowed.',{Allow:'GET, HEAD, POST'});
  if(req.headers.get('origin')!==ORIGIN)return reply(403,'Invalid form origin.');
  if(!['/studio/update','/studio/export/insights','/studio/logout'].includes(path))return reply(404,'Not found.');
  const f=await readForm(req),l=f.lang==='en'?'en':'id';
  if(!await verifyCsrf(f.csrf,identity,env.CSRF_SECRET))return reply(403,'Invalid or expired form token. Reload Studio.');
  if(path==='/studio/logout'){
   if(!fields(f,['csrf','lang']))return reply(400,'Invalid form.');
   return redirect('/cdn-cgi/access/logout');
  }
  const before=await store.load(),w=before.workspace;
  if(path==='/studio/export/insights'){
   if(!fields(f,['csrf','lang','revision','reviewed'])||f.reviewed!=='yes')return reply(400,'Review the aggregate before exporting.');
   if(safeInt(f.revision)!==w.revision)return reply(409,'Workspace changed. Review again before exporting.');
   if(!deriveIntelligence(w).hasData)return reply(409,'No reviewed data to export.');
   return reply(200,exportIntelligenceCsv(w),{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="LMW-Creator-Insights.csv"'});
  }
  const show=async(status:number,message:string,workspace=w)=>html(status,dashboard(workspace,{lang:l,csrf:await mintCsrf(identity,env.CSRF_SECRET),message,cloud:true}));
  const next=mutateWorkspace(w,f);if(!next.ok)return show(next.status,next.message);
  if(!await store.save(before,next.workspace))return show(409,'Workspace changed. Review again before saving.',(await store.load()).workspace);
  return redirect('/studio/?lang='+l);
 }catch(e){return reply(e instanceof InvalidForm?e.status:503,e instanceof InvalidForm?'Invalid request.':'Studio unavailable. No changes confirmed.')}
}};
