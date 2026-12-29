// Local-only admin; never deploy, proxy, forward or include this in dist.
import {createServer} from 'node:http';
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import {BATCHES,CHECKS,FEEDBACK,emptyWorkspace,validateFeedback,validateWorkspace} from './model.ts';
import {fileStore} from './store.ts';
import {dashboard,loginView} from './view.ts';
import {parseReport,exportJson} from '../src/analytics.ts';
import {validatePack} from '../src/content-pack.ts';
import {deriveIntelligence,exportIntelligenceCsv} from './intelligence.ts';
const COOKIE='lmw_creator_local';
const SESSION_MS=30*60*1000;
const LIMIT=64*1024;
const headers={
 'Cache-Control':'no-store, max-age=0','Pragma':'no-cache','Referrer-Policy':'same-origin',
 'X-LMW-Creator-Studio':'0.10.2',
 'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Cross-Origin-Resource-Policy':'same-origin',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()',
 'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
};
const token=()=>randomBytes(24).toString('base64url');
const digest=x=>createHash('sha256').update(x).digest();
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&timingSafeEqual(digest(a),digest(b));
const safeInt=s=>typeof s==='string'&&/^\d{1,16}$/.test(s)&&Number.isSafeInteger(Number(s))?Number(s):null;
function reject(status,text){return Object.assign(new Error(text),{status})}
async function readForm(req){
 if(!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers['content-type']||''))throw reject(415,'Unsupported form.');
 if(Number(req.headers['content-length']||0)>LIMIT)throw reject(413,'Request too large.');
 const chunks=[];let bytes=0;
 for await(const chunk of req){bytes+=chunk.length;if(bytes>LIMIT)throw reject(413,'Request too large.');chunks.push(chunk)}
 const form=new URLSearchParams(Buffer.concat(chunks).toString('utf8'));const keys=[...form.keys()];if(keys.length>30||new Set(keys).size!==keys.length)throw reject(400,'Invalid form.');
 return Object.fromEntries(form);
}
function fields(form,required,optional=[]){const k=Object.keys(form);return required.every(x=>Object.hasOwn(form,x))&&k.every(x=>required.includes(x)||optional.includes(x))}
function cookieValue(req){
 const matches=(req.headers.cookie||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(COOKIE+'='));
 return matches.length===1?matches[0].slice(COOKIE.length+1):'';
}
const sessionCookie=(value,max)=>COOKIE+'='+value+'; Path=/studio; HttpOnly; SameSite=Strict; Max-Age='+max;
export function createAdminServer({secret,store,clock=Date.now}){
 if(typeof secret!=='string'||secret.length<20)throw Error('Use a generated access secret');
 let session=null,failures=0,windowStart=clock(),blockedUntil=0;
 const auth=req=>{
  if(session&&clock()>=session.expires)session=null;
  return session&&equal(cookieValue(req),session.token)?session:null;
 };
 const reply=(res,status,body='',extra={})=>{if(res.destroyed)return;res.writeHead(status,{...headers,'Content-Type':'text/html; charset=utf-8',...extra});res.end(body)};
 const redirect=(res,lang='id',extra={})=>reply(res,303,'',{Location:'/studio/?lang='+lang,...extra});
 const server=createServer(async(req,res)=>{
  try{
   const host='127.0.0.1:'+server.address().port,origin='http://'+host;
   if(req.headers.host!==host)return reply(res,403,'Invalid host.');
   const u=new URL(req.url,origin);
   if(u.origin!==origin)return reply(res,403,'Invalid origin.');
   const path=u.pathname,lang=u.searchParams.get('lang')==='en'?'en':'id';
   const reading=req.method==='GET'||req.method==='HEAD';
   if(reading&&(path==='/'||path==='/studio'))return redirect(res,lang);
   if(reading&&path==='/studio/health')return reply(res,200,'Little Muslim World Creator Studio Pro is running.\n',{'Content-Type':'text/plain; charset=utf-8'});
   if(!path.startsWith('/studio/'))return reply(res,404,'Creator Studio Pro: open /studio/ to sign in.',{'Content-Type':'text/plain; charset=utf-8'});
   // Native POST forms require same-origin referrer policy (header AND page meta).
   // No public API or CORS. Reject null, missing and cross-origin Origin, including login.
   if(req.method==='POST'&&req.headers.origin!==origin)return reply(res,403,'Invalid form origin.');
   if(reading){
    if(path==='/studio/'){
     if(!auth(req))return reply(res,200,loginView(lang));
     return reply(res,200,dashboard(store.load(),{lang,csrf:session.csrf}));
    }
    if(!auth(req))return reply(res,401,'Sign in required.');
    const w=store.load();
    if(path==='/studio/export/insights')return reply(res,405,'Review and submit the export form.',{Allow:'POST'});
    if(path==='/studio/export/pack'){
     if(!w.packReviewed)return reply(res,409,'Review content selections before export.');
     return reply(res,200,JSON.stringify(w.pack,null,2),{'Content-Type':'application/json','Content-Disposition':'attachment; filename="LMW-Curated-Spotlight.json"'});
    }
    const b=path.match(/^\/studio\/export\/report\/(baseline|followup)$/)?.[1];
    if(b&&w.reports[b])return reply(res,200,exportJson(w.reports[b]),{'Content-Type':'application/json','Content-Disposition':`attachment; filename="LMW-${b}-Aggregate.json"`});
    return reply(res,404,'Not found.');
   }
   if(req.method!=='POST')return reply(res,405,'Method not allowed.',{Allow:'GET, HEAD, POST'});
   if(path!=='/studio/login'&&!auth(req))return reply(res,401,'Sign in required.');
   const f=await readForm(req),l=f.lang==='en'?'en':'id',now=clock();
   if(path==='/studio/login'){
    if(!fields(f,['password','lang'])||f.password.length>256)return reply(res,400,'Invalid form.');
    if(now<blockedUntil)return reply(res,429,loginView(l,l==='id'?'Terlalu banyak percobaan. Coba lagi setelah satu menit.':'Too many attempts. Wait one minute.'),{'Retry-After':'60'});
    if(now-windowStart>=60000){failures=0;windowStart=now}
    if(!equal(f.password,secret)){
     failures++;if(failures>=5){blockedUntil=now+60000;failures=0;windowStart=now}
     return reply(res,401,loginView(l,l==='id'?'Kode akses tidak cocok.':'Access secret did not match.'));
    }
    failures=0;session={token:token(),csrf:token(),expires:now+SESSION_MS};
    return redirect(res,l,{'Set-Cookie':sessionCookie(session.token,SESSION_MS/1000)});
   }
   const a=auth(req);if(!a||!equal(f.csrf,a.csrf))return reply(res,403,'Invalid form token.');
   if(path==='/studio/logout'){
    if(!fields(f,['csrf','lang']))return reply(res,400,'Invalid form.');
    session=null;return redirect(res,l,{'Set-Cookie':sessionCookie('',0)});
   }
   if(path==='/studio/export/insights'){
    if(!fields(f,['csrf','lang','revision','reviewed'])||f.reviewed!=='yes')return reply(res,400,'Review the aggregate before exporting.');
    const w=store.load();
    if(safeInt(f.revision)!==w.revision)return reply(res,409,'Workspace changed. Review again before exporting.');
    if(!deriveIntelligence(w).hasData)return reply(res,409,'No reviewed data to export.');
    return reply(res,200,exportIntelligenceCsv(w),{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="LMW-Creator-Insights.csv"'});
   }
   if(path!=='/studio/update')return reply(res,404,'Not found.');
   const w=store.load(),revision=safeInt(f.revision);
   const required=['csrf','revision','action','lang'];
   const show=(status,msg)=>reply(res,status,dashboard(w,{lang:l,csrf:a.csrf,message:msg}));
   if(revision!==w.revision)return show(409,'Workspace changed. Review again before saving.');
   if(w.revision>=Number.MAX_SAFE_INTEGER-1)return show(409,'Revision limit reached.');
   const selected=BATCHES.includes(f.batch);
   const reviewed=f.reviewed==='yes';
   if(f.action==='report'){
    const r=parseReport(f.report);
    if(!fields(f,[...required,'batch','report','reviewed'])||!selected||!reviewed||!r||r.counts.runs<1)return show(400,'Invalid or unreviewed aggregate. No changes saved.');
    const other=f.batch==='baseline'?'followup':'baseline';
    if(w.reports[other]&&exportJson(w.reports[other])===exportJson(r))return show(409,'Exact matching aggregate already occupies the other round. Review independent data.');
    w.reports[f.batch]=r;
   }else if(f.action==='delete-report'){
    if(!fields(f,[...required,'batch','reviewed'])||!selected||!reviewed)return show(400,'Confirm deletion.');
    w.reports[f.batch]=null;
   }else if(f.action==='feedback'){
    const feedback=validateFeedback(Object.fromEntries(FEEDBACK.map(k=>[k,safeInt(f[k])])));
    if(!fields(f,[...required,'batch','reviewed',...FEEDBACK])||!selected||!reviewed||!feedback)return show(400,'Invalid or unreviewed feedback counts.');
    w.feedback[f.batch]=feedback;
   }else if(f.action==='content'){
    const p=validatePack({schema:'lmw-curated-content-v1',version:1,event:f.event,quest:f.quest,lesson:f.lesson});
    if(!fields(f,[...required,'event','quest','lesson'],['reviewed'])||!p||(f.reviewed!==undefined&&!reviewed))return show(400,'Invalid curated selection.');
    w.pack=p;w.packReviewed=reviewed;
   }else if(f.action==='checks'){
    if(!fields(f,required,CHECKS)||CHECKS.some(k=>f[k]!==undefined&&f[k]!=='yes'))return show(400,'Invalid checklist.');
    for(const k of CHECKS)w.checks[k]=f[k]==='yes';
   }else if(f.action==='reset'){
    if(!fields(f,[...required,'reviewed'])||!reviewed)return show(400,'Confirm reset.');
    const next=emptyWorkspace();next.revision=w.revision+1;store.save(next);return redirect(res,l);
   }else return show(400,'Unknown action.');
   w.revision++;if(!validateWorkspace(w))return show(400,'Invalid workspace.');
   store.save(w);return redirect(res,l);
  }catch(e){return reply(res,e.status||500,e.status?'Invalid request.':'Local workspace unavailable. No changes confirmed.')}
 });
 server.requestTimeout=15000;server.headersTimeout=10000;server.maxHeadersCount=50;
 return server;
}
if(import.meta.main){
 const arg=process.argv.slice(2),match=arg[0]?.match(/^--port=(\d{1,5})$/);
 const port=arg.length===0?4174:arg.length===1&&match?Number(match[1]):0;
 if(!Number.isInteger(port)||port<1024||port>65535){
  console.error('Usage: bun run creator:admin [--port=4184] (port between 1024 and 65535)');
  process.exit(1);
 }
 const secret=token(),root=dirname(dirname(fileURLToPath(import.meta.url)));
 const store=fileStore(resolve(root,'.creator-local'));
 const server=createAdminServer({secret,store});
 server.on('error',err=>{
  console.error(err.code==='EADDRINUSE'
   ?'Creator Studio Pro could not start: port '+port+' is already in use. Stop the old server or choose another local port, e.g. bun run creator:admin --port=4184'
   :'Creator Studio Pro could not start on loopback: '+String(err.code||'unknown error'));
  process.exitCode=1;
 });
 server.listen(port,'127.0.0.1',()=>{
  console.log('Creator Studio Pro: http://127.0.0.1:'+port+'/studio/');
  console.log('Health check: http://127.0.0.1:'+port+'/studio/health');
  console.log('Access secret (this run only; keep private): '+secret);
  console.log('Local only. Do not tunnel or expose this server. Ctrl+C to stop.');
 });
}
