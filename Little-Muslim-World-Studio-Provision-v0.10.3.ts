// Local-only founder helper for the reviewed V0.10.3 branch.
// No account data, API tokens, JWTs, or secrets are sent to ChatGPT or written to Git.
// Run from the repository root with your existing authenticated Wrangler.
import {createInterface} from 'node:readline/promises';
import {stdin,stdout} from 'node:process';
import {randomBytes} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';

const VERSION='0.10.3', COMMIT='700ba9b06aaaea1ca2a1e89de7cf3283548dfa47';
const NAME='little-muslim-world-studio', HOST='studio.game-edukatif-anak.my.id';
const ROOT=process.cwd(), DIR=join(ROOT,'cloud-studio'), PRIVATE=join(DIR,'wrangler.private.jsonc');
const SHA=/^[a-f0-9]{32}$/i, UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const ISSUER=/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,60}[a-z0-9])?\.cloudflareaccess\.com$/;
const AUD=/^[a-f0-9]{64}$/, EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type Inputs={accountId:string;databaseId:string;issuer:string;audience:string;email:string;namespace:string};
function validate(i:Inputs){
 if(!SHA.test(i.accountId)||!UUID.test(i.databaseId)||!ISSUER.test(i.issuer)||i.issuer.includes('replace-me')||
    !AUD.test(i.audience)||/^0+$/.test(i.audience)||!EMAIL.test(i.email)||i.email.endsWith('.invalid')||
    !/^[1-9]\d{0,9}$/.test(i.namespace))throw Error('Invalid or placeholder configuration. No remote operation performed by validation.');
}
function config(i:Inputs,active:boolean){
 validate(i);
 return {name:NAME,main:'worker.ts',account_id:i.accountId,compatibility_date:'2026-12-17',workers_dev:false,preview_urls:false,
  routes:active?[{pattern:HOST,custom_domain:true,previews_enabled:false}]:[],observability:{enabled:false},
  vars:{ACCESS_ISSUER:i.issuer,ACCESS_AUDIENCE:i.audience,FOUNDER_EMAIL:i.email},
  d1_databases:[{binding:'DB',database_name:NAME,database_id:i.databaseId,migrations_dir:'migrations'}],
  ratelimits:[{name:'STUDIO_RATE_LIMIT',namespace_id:i.namespace,simple:{limit:60,period:60}}]};
}
function inputFrom(c:ReturnType<typeof config>):Inputs{
 return {accountId:c.account_id,databaseId:c.d1_databases?.[0]?.database_id,issuer:c.vars?.ACCESS_ISSUER,
 audience:c.vars?.ACCESS_AUDIENCE,email:c.vars?.FOUNDER_EMAIL,namespace:c.ratelimits?.[0]?.namespace_id}
}
function canonical(c:ReturnType<typeof config>){
 const i=inputFrom(c),active=c.routes?.length===1;
 if(JSON.stringify(c)!==JSON.stringify(config(i,active)))throw Error('Private config differs from the safe generated template. Inspect manually; refusing deployment.');
 return {i,active}
}
async function proc(args:string[],{capture=false,input}:{capture?:boolean;input?:string}={}){
 const p=Bun.spawn(args,{cwd:ROOT,stdin:input!==undefined?'pipe':capture?'ignore':'inherit',stdout:capture?'pipe':'inherit',stderr:'inherit'});
 if(input!==undefined){p.stdin.write(input);p.stdin.end()}
 const output=capture?await new Response(p.stdout).text():'';
 if(await p.exited!==0)throw Error('Command failed. Review terminal output before retrying.');
 return output;
}
const cli=(args:string[],options?:{capture?:boolean;input?:string})=>proc([process.execPath,'x','wrangler',...args],options);
const withConfig=(args:string[],path=PRIVATE)=>[...args,'--config',path];
function writePrivate(c:ReturnType<typeof config>){writeFileSync(PRIVATE,JSON.stringify(c,null,2)+'\n',{mode:0o600});}
function selfTest(){
 const i={accountId:'a'.repeat(32),databaseId:'11111111-2222-3333-4444-555555555555',issuer:'https://founder-fixture.cloudflareaccess.com',audience:'b'.repeat(64),email:'founder@fixture.test',namespace:'10301'};
 const a=config(i,false),b=config(i,true);
 if(a.routes.length||a.workers_dev||a.preview_urls||canonical(a).active||!canonical(b).active||b.routes[0]?.pattern!==HOST)throw Error('Self-test failed');
 let rejected=0;
 for(const bad of [{...i,issuer:'https://evil.test'},{...i,audience:'0'.repeat(64)},{...i,email:'founder@example.invalid'},{...i,databaseId:'wrong'}]){
  try{config(bad,true)}catch{rejected++}
 }
 for(const bad of [{...a,name:'little-muslim-world'},{...a,workers_dev:true},{...a,routes:[{pattern:'game-edukatif-anak.my.id',custom_domain:true,previews_enabled:false}]}]){
  try{canonical(bad as ReturnType<typeof config>)}catch{rejected++}
 }
 if(rejected!==7)throw Error('Self-test failed');
 console.log('PASS: config generation, exact host, disabled alternate URLs, placeholder and unsafe route/Worker rejection. No network or remote actions.');
}
async function preflight(){
 const pkg=JSON.parse(readFileSync(join(ROOT,'package.json'),'utf8'));
 if(pkg.name!=='little-muslim-world'||pkg.version!==VERSION||!existsSync(join(DIR,'worker.ts')))throw Error('Run from the V0.10.3 repository root.');
 // The helper's own commit and the main merge are descendants of the reviewed code.
 // Permit only documentation/helper changes after that baseline, not altered deployable code.
 await proc(['git','merge-base','--is-ancestor',COMMIT,'HEAD'],{capture:true});
 const protectedPaths=['src','admin','cloud-studio','scripts','public','package.json','bun.lock','wrangler.jsonc','index.html','tsconfig.json','vite.config.ts'];
 await proc(['git','diff','--quiet',COMMIT,'HEAD','--',...protectedPaths],{capture:true});
 if((await proc(['git','status','--porcelain','--untracked-files=all','--',...protectedPaths,'Little-Muslim-World-Studio-Provision-v0.10.3.ts'],{capture:true})).trim())throw Error('Review modified or untracked source before deployment.');
 await proc(['git','check-ignore','cloud-studio/wrangler.private.jsonc'],{capture:true});
}
const ask=async(q:string)=>{const r=createInterface({input:stdin,output:stdout});try{return (await r.question(q)).trim()}finally{r.close()}};
async function confirm(q:string,word:string){if(await ask(q+' Type '+word+': ')!==word)throw Error('Cancelled; no further remote action.');}
async function prepare(){
 if(existsSync(PRIVATE))throw Error('Private config already exists. No overwrite; inspect it and finish recorded steps manually.');
 await cli(['whoami']);
 const accountId=await ask('Cloudflare Account ID (32 hex, from your own Dashboard): ');
 const issuer=await ask('Access team issuer e.g. https://your-team.cloudflareaccess.com: ');
 const audience=await ask('Studio Access application AUD (64 hex): ');
 const email=await ask('Exact founder email allowed by Access: ');
 const namespace=(await ask('Unused account rate-limit namespace positive integer [10301]: '))||'10301';
 validate({accountId,issuer,audience,email,namespace,databaseId:'11111111-2222-3333-4444-555555555555'});
 await confirm('Confirm correct account, Free plan, studio Worker/domain not in use, Access app exact hostname ALL paths, only founder Allow with MFA, no Bypass.','PREPARE PRIVATE STUDIO');
 const tmp=mkdtempSync(join(tmpdir(),'lmw-studio-bootstrap-')),bootstrap=join(tmp,'wrangler.json');
 writeFileSync(bootstrap,JSON.stringify({name:NAME,account_id:accountId,compatibility_date:'2026-12-17',workers_dev:false,preview_urls:false,routes:[]}));
 let databaseId:string;
 try{
  const list=async()=>{
   const a=JSON.parse(await cli(withConfig(['d1','list','--json'],bootstrap),{capture:true}));
   if(!Array.isArray(a))throw Error('Unexpected D1 list format; use dashboard and runbook instead.');
   return a.filter((db:unknown):db is {name:string;uuid:string}=>!!db&&typeof db==='object'&&'name' in db&&'uuid' in db&&(db as {name:string}).name===NAME&&UUID.test((db as {uuid:string}).uuid));
  }
  let rows=await list();
  if(!rows.length){
   await confirm('Create only a new empty D1 database '+NAME+' in the selected account (no game binding).','CREATE D1');
   await cli(withConfig(['d1','create',NAME,'--update-config=false'],bootstrap));
   rows=await list();
  }else await confirm('Reuse the existing Studio-named D1 only if it is an empty database intended for this Studio.','REUSE EMPTY D1');
  if(rows.length!==1)throw Error('Could not identify exactly one Studio D1 UUID. Stop and inspect.');
  databaseId=rows[0].uuid;
 }finally{rmSync(tmp,{recursive:true,force:true})}
 const c=config({accountId,databaseId,issuer,audience,email,namespace},false);
 writePrivate(c);
 console.log('Private config created. No route, no workers.dev, no preview URL. Never commit this file.');
 await cli(withConfig(['d1','migrations','apply',NAME,'--local']));
 await cli(withConfig(['d1','migrations','apply',NAME,'--remote']));
 const count=JSON.parse(await cli(withConfig(['d1','execute',NAME,'--remote','--command','SELECT count(*) AS row_count FROM founder_workspace','--json']),{capture:true}));
 if(!Array.isArray(count)||count.length!==1||count[0]?.success!==true||count[0]?.results?.[0]?.row_count!==0)throw Error('Could not confirm D1 workspace is empty. Stop and inspect; no Studio deploy.');
 await confirm('Deploy ONLY '+NAME+' without a public hostname. Existing public game is untouched.','DEPLOY PRIVATE WORKER');
 await cli(withConfig(['deploy']));
 const secret=randomBytes(32).toString('base64url');
 // Via standard input, never CLI argument, terminal display, or source file.
 await cli(withConfig(['secret','put','CSRF_SECRET']),{input:secret+'\n'});
 console.log('STUDIO_PREPARED: D1 migration and private Worker deploy commands succeeded; secret set. Confirm Worker has no public domains/preview URLs in dashboard. No live URL yet.');
}
async function verify(c:ReturnType<typeof config>){
 const paths=['/studio/','/studio/health','/studio/export/pack','/studio/export/insights','/studio/export/report/baseline','/studio/update'];
 let edge=0,denied=0,issues=0,successfulAnonymous=false;
 for(const path of paths){
  try{
   const res=await fetch('https://'+HOST+path,{method:path.endsWith('/update')?'POST':'GET',headers:path.endsWith('/update')?{'Origin':'https://'+HOST,'Content-Type':'application/x-www-form-urlencoded','Cf-Access-Authenticated-User-Email':'spoof@example.invalid'}:{},body:path.endsWith('/update')?'action=not-a-real-action':undefined,redirect:'manual',credentials:'omit',signal:AbortSignal.timeout(10000)});
   const loc=res.headers.get('location');
   const challenge=!!loc&&[301,302,303,307,308].includes(res.status)&&new URL(loc,'https://'+HOST).origin===c.vars.ACCESS_ISSUER;
   if(res.status>=200&&res.status<300)successfulAnonymous=true;
   if(challenge)edge++;else if([401,403].includes(res.status))denied++;else issues++;
   console.log(path,'HTTP',res.status,challenge?'Access redirect':([401,403].includes(res.status)?'Denied (edge not proven)':'UNVERIFIED'));
   await res.body?.cancel();
  }catch{issues++;console.log(path,'Not reachable or TLS/DNS not ready');}
 }
 console.log('Anonymous checks:',{expectedAccessRedirects:edge,deniedWithoutRedirect:denied,issues});
 if(issues||edge!==paths.length){console.log('NOT VERIFIED: do not import real data. If any route returns 2xx or unexpected content, disable Studio custom domain immediately. For pending DNS, retry verify after propagation.');process.exitCode=2}
 else console.log('ANONYMOUS_ACCESS_GATE_PASS: now test actual founder MFA login, fixture import/export, logout/revocation and non-founder denial in private browser. Not a complete security certification.');
 return {successfulAnonymous,issues,edge,denied};
}
async function activate(){
 const prior=JSON.parse(readFileSync(PRIVATE,'utf8')), {i,active}=canonical(prior);
 if(active)throw Error('Config already contains Studio route. Use verify mode or inspect dashboard.');
 await confirm('Confirm Studio Worker deployed without alternate URLs; Access app AND policy visibly configured for this exact hostname, all paths, only founder and MFA, no Bypass; target subdomain unused and no paid resources.','ACTIVATE PROTECTED STUDIO');
 const next=config(i,true);writePrivate(next);
 try{await cli(withConfig(['deploy']))}catch(e){writePrivate(prior);throw Error('Deployment failed or uncertain. Local config restored; inspect Worker domains in Dashboard, ensure no unintended route remains.')}
 console.log('Studio route deploy command succeeded. Verify DNS/Access before using; no player data imported.');
 const result=await verify(next);
 if(result.successfulAnonymous){
  console.error('Unexpected anonymous 2xx: attempting fail-closed removal of the Studio route only. D1 remains intact.');
  writePrivate(prior);
  try{await cli(withConfig(['deploy']));console.log('No-route redeploy succeeded. Verify in dashboard that the Studio domain is removed.');}catch{console.error('Rollback uncertain. Immediately remove Studio custom domain in dashboard; do not touch game domain.');}
  process.exitCode=2;
 }
}
async function disable(){
 const prior=JSON.parse(readFileSync(PRIVATE,'utf8')), {i,active}=canonical(prior);
 if(!active)throw Error('Private config already has no route. Inspect Worker dashboard.');
 await confirm('Remove only Studio custom-domain attachment via deployment without route. Keep Access policy and D1, leave game domain untouched.','DISABLE STUDIO ROUTE');
 writePrivate(config(i,false));await cli(withConfig(['deploy']));console.log('No-route deploy command succeeded. Verify custom domain removed in dashboard; no database deletion.');
}
let mode=process.argv[2];
try{
 if(mode==='self-test')selfTest();
 else if(['prepare','activate','verify','disable'].includes(mode)){
  await preflight();
  if(mode==='prepare')await prepare();
  if(mode==='activate')await activate();
  if(mode==='verify'){const c=JSON.parse(readFileSync(PRIVATE,'utf8'));if(!canonical(c).active)throw Error('Studio route is not configured.');await verify(c)}
  if(mode==='disable')await disable();
 }else console.log('Usage (in V0.10.3 repo): bun <this-file.ts> prepare|activate|verify|disable|self-test');
}catch(e){console.error(e instanceof Error?e.message:'Operation stopped.');process.exitCode=1}
