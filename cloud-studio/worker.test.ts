import {beforeAll,beforeEach,afterAll,describe,expect,it,vi} from 'vitest';
import worker,{type Env} from './worker';
import {mintCsrf,verifyCsrf,verifyAccess} from './auth';
import {SELECT,INSERT,UPDATE,type D1,type Statement} from './store';
import {emptyReport,exportJson} from '../src/analytics';
import {emptyWorkspace} from '../admin/model';

const base='https://studio.game-edukatif-anak.my.id',issuer='https://studio-fixture.cloudflareaccess.com',aud='a'.repeat(64),email='founder@fixture.test',now=()=>Math.floor(Date.now()/1000);
const enc=new TextEncoder(),b64=(b:Uint8Array)=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
let keys:CryptoKeyPair,token:string,env:Env,db:FixtureDb;
function claims(){let time=now();return {iss:issuer,aud:[aud],type:'app',email,sub:'founder-test-only',iat:time-5,nbf:time-5,exp:time+1800}}
async function signed(c:Record<string,unknown>=claims(),header={alg:'RS256',kid:'fixture-key',typ:'JWT'}){
 const msg=b64(enc.encode(JSON.stringify(header)))+'.'+b64(enc.encode(JSON.stringify(c)));
 return msg+'.'+b64(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,enc.encode(msg))));
}
class FixtureDb implements D1{
 row:{revision:number;payload:string}|null=null;reads=0;writes=0;race=false;unavailable=false;
 prepare(sql:string):Statement{
  let args:(string|number)[]=[];
  const stmt:Statement={bind(...x){args=x;return stmt},first:async<T>()=>{this.reads++;if(this.unavailable)throw Error('simulated error');expect(sql).toBe(SELECT);return (this.row?{...this.row}:null) as T|null},run:async()=>{
   this.writes++;if(this.unavailable)throw Error('simulated error');if(this.race)return {success:true,meta:{changes:0}};
   if(sql===INSERT&&this.row||sql===UPDATE&&this.row?.revision!==args[2])return {success:true,meta:{changes:0}};
   expect([INSERT,UPDATE]).toContain(sql);this.row={revision:args[0] as number,payload:args[1] as string};return {success:true,meta:{changes:1}};
  }};
  return stmt;
 }
}
const req=(path='/studio/',jwt:string|null=token,init:RequestInit={})=>new Request(base+path,{...init,headers:{...(jwt===null?{}:{'Cf-Access-Jwt-Assertion':jwt}),...Object.fromEntries(new Headers(init.headers))}});
const call=(path='/studio/',jwt:string|null=token,init:RequestInit={})=>worker.fetch(req(path,jwt,init),env);
async function formToken(jwt=token){const page=await call('/studio/',jwt);expect(page.status).toBe(200);const html=await page.text();const match=html.match(/name="csrf" value="([^"]+)"/);expect(match).not.toBeNull();return match![1]}
function post(path:string,form:Record<string,string>,jwt=token,origin=base){return call(path,jwt,{method:'POST',headers:{Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(form)})}
const reviewedReport=()=>{const r=emptyReport();r.counts.runs=5;r.counts.wideRuns=5;return exportJson(r)};
beforeAll(async()=>{
 keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
 const jwk={...await crypto.subtle.exportKey('jwk',keys.publicKey),kid:'fixture-key',alg:'RS256',use:'sig'};
 vi.stubGlobal('fetch',vi.fn(async(url:string,init:RequestInit)=>{expect(url).toBe(issuer+'/cdn-cgi/access/certs');expect(init.redirect).toBe('manual');return Response.json({keys:[jwk]})}));
 token=await signed();
});
afterAll(()=>vi.unstubAllGlobals());
beforeEach(()=>{
 db=new FixtureDb();env={DB:db,STUDIO_RATE_LIMIT:{limit:async()=>({success:true})},ACCESS_ISSUER:issuer,ACCESS_AUDIENCE:aud,FOUNDER_EMAIL:email,CSRF_SECRET:'z'.repeat(64)};
 // Reserved .test founder addresses are intentional, no deployed identity.
 env.FOUNDER_EMAIL='founder@fixture.test';
});
describe('Creator Studio Cloud signed Access gate',()=>{
 it.each(['/','/studio/','/studio/health','/studio/export/report/baseline','/studio/export/pack','/studio/export/insights','/whatever'])('denies anonymous %s before DB',async path=>{expect((await call(path,null)).status).toBe(401);expect(db.reads).toBe(0)});
 it('rejects spoofed email header',async()=>{expect((await call('/studio/',null,{headers:{'Cf-Access-Authenticated-User-Email':env.FOUNDER_EMAIL}})).status).toBe(401)});
 it('rejects wrong host and alternate preview URL',async()=>{expect((await worker.fetch(new Request('https://preview.example.com/studio/',{headers:{'Cf-Access-Jwt-Assertion':token}}),env)).status).toBe(403);expect((await call('/studio/',token,{headers:{Host:'wrong.example'}})).status).toBe(403)});
 it('requires real configured issuer, audience, owner and secret',async()=>{env.CSRF_SECRET='';expect((await call()).status).toBe(503)});
 it.each([['issuer',{iss:'https://evil.cloudflareaccess.com'}],['audience',{aud:['b'.repeat(64)]}],['email',{email:'other@fixture.test'}],['service token',{type:'org'}],['expired',{exp:1}],['not yet valid',{nbf:4102444800}],['future issue',{iat:4102444800}],['missing subject',{sub:''}]])('denies %s claim',async(_name,patch)=>{const bad=await signed({...claims(),email:env.FOUNDER_EMAIL,...patch});expect((await call('/studio/',bad)).status).toBe(401);expect(db.reads).toBe(0)});
 it('denies tampered signature and unknown kid',async()=>{const [h,p,s]=token.split('.');expect((await call('/studio/',h+'.'+p+'.'+(s[0]==='A'?'B':'A')+s.slice(1))).status).toBe(401);expect((await call('/studio/',await signed({...claims(),email:env.FOUNDER_EMAIL},{alg:'RS256',kid:'unknown',typ:'JWT'}))).status).toBe(401)});
 it('fails closed when the signing-key endpoint redirects',async()=>{
  vi.resetModules();const fresh=await import('./auth'),before=globalThis.fetch;
  vi.stubGlobal('fetch',vi.fn(async()=>new Response(null,{status:302,headers:{Location:'https://evil.example/certs'}})));
  try{expect(await fresh.verifyAccess(req(),env)).toBeNull();expect(globalThis.fetch).toHaveBeenCalledTimes(1)}finally{vi.stubGlobal('fetch',before)}
 });
 it('rejects algorithm confusion',async()=>{expect((await call('/studio/',await signed({...claims(),email:env.FOUNDER_EMAIL},{alg:'none',kid:'fixture-key',typ:'JWT'}))).status).toBe(401)});
 it('serves authenticated empty dashboard without persistence',async()=>{const r=await call();expect(r.status).toBe(200);expect(r.headers.get('cache-control')).toContain('no-store');expect(r.headers.get('content-security-policy')).toContain("form-action 'self'");expect(await r.text()).toContain('ZERO TRUST');expect(db.row).toBeNull();expect(db.writes).toBe(0)});
 it('applies rate limiting, never reads DB on denial',async()=>{env.STUDIO_RATE_LIMIT={limit:async()=>({success:false})};const r=await call();expect(r.status).toBe(429);expect(db.reads).toBe(0)});
 it('returns generic failure for corrupt workspace',async()=>{db.row={revision:1,payload:'{"secret":"not-returned"}'};const r=await call();expect(r.status).toBe(503);expect(await r.text()).not.toContain('not-returned')});
});
describe('Cloud reviewed forms and CAS',()=>{
 const f=(csrf:string,action='checks',revision='0')=>({csrf,lang:'id',revision,action});
 it.each(['null','https://evil.example',''])('rejects invalid Origin %s',async(origin)=>{expect((await post('/studio/update',f(await formToken()),token,origin)).status).toBe(403);expect(db.writes).toBe(0)});
 it('rejects missing Origin, unsupported type, oversized body and duplicate fields',async()=>{
  const csrf=await formToken();expect((await call('/studio/update',token,{method:'POST',body:new URLSearchParams(f(csrf))})).status).toBe(403);
  expect((await call('/studio/update',token,{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:'{}'})).status).toBe(415);
  expect((await post('/studio/update',{...f(csrf),huge:'a'.repeat(66000)})).status).toBe(413);
  expect((await call('/studio/update',token,{method:'POST',headers:{Origin:base,'Content-Type':'application/x-www-form-urlencoded'},body:'csrf=x&csrf=y'})).status).toBe(400);
  expect(db.writes).toBe(0)
 });
 it('rejects missing/tampered CSRF and another signed session',async()=>{const csrf=await formToken();expect((await post('/studio/update',f('invalid'))).status).toBe(403);const another=await signed({...claims(),email:env.FOUNDER_EMAIL,identity_nonce:'another-session'});expect((await post('/studio/update',f(csrf),another)).status).toBe(403);expect(db.writes).toBe(0)});
 it('CSRF expires and is cryptographically bound to verified JWT',async()=>{const identity=await verifyAccess(req(),env);expect(identity).not.toBeNull();const t=await mintCsrf(identity!,env.CSRF_SECRET,now());expect(await verifyCsrf(t,identity!,env.CSRF_SECRET,now())).toBe(true);expect(await verifyCsrf(t,identity!,env.CSRF_SECRET,now()+901)).toBe(false)});
 it('authenticates health and rejects GET mutation',async()=>{expect((await call('/studio/health')).status).toBe(200);expect((await call('/studio/update')).status).toBe(405);expect(db.writes).toBe(0)});
 it('saves validated checklist then rejects stale revision',async()=>{const csrf=await formToken();const r=await post('/studio/update',{...f(csrf),laptop:'yes'});expect(r.status).toBe(303);expect(JSON.parse(db.row!.payload).checks.laptop).toBe(true);expect(db.row!.revision).toBe(1);expect((await post('/studio/update',f(csrf))).status).toBe(409);expect(db.row!.revision).toBe(1)});
 it('rejects unknown extra field and unreviewed report',async()=>{const csrf=await formToken();expect((await post('/studio/update',{...f(csrf),id:'child'})).status).toBe(400);expect((await post('/studio/update',{...f(csrf,'report'),batch:'baseline',report:reviewedReport()})).status).toBe(400);expect(db.writes).toBe(0)});
 it('imports reviewed report, rejects duplicate and exports fixed JSON/CSV',async()=>{
  const csrf=await formToken(),r=await post('/studio/update',{...f(csrf,'report'),batch:'baseline',report:reviewedReport(),reviewed:'yes'});expect(r.status).toBe(303);
  expect((await post('/studio/update',{...f(csrf,'report','1'),batch:'followup',report:reviewedReport(),reviewed:'yes'})).status).toBe(409);
  const json=await call('/studio/export/report/baseline');expect(json.status).toBe(200);expect((await json.json()).counts.runs).toBe(5);
  expect((await post('/studio/export/insights',{csrf,lang:'id',revision:'1'})).status).toBe(400);
  const csv=await post('/studio/export/insights',{csrf,lang:'id',revision:'1',reviewed:'yes'});expect(csv.status).toBe(200);expect(csv.headers.get('content-disposition')).toContain('.csv');expect(await csv.text()).not.toContain(env.FOUNDER_EMAIL);expect(db.row!.revision).toBe(1);
 });
 it('does not export unreviewed content; requires explicit reset; preserves revision',async()=>{const csrf=await formToken();expect((await call('/studio/export/pack')).status).toBe(409);db.row={revision:2,payload:JSON.stringify({...emptyWorkspace(),revision:2})};expect((await post('/studio/update',f(csrf,'reset','2'))).status).toBe(400);expect((await post('/studio/update',{...f(csrf,'reset','2'),reviewed:'yes'})).status).toBe(303);expect(db.row!.revision).toBe(3)});
 it('returns 409 for concurrent update, avoids overwriting',async()=>{const csrf=await formToken();db.race=true;expect((await post('/studio/update',f(csrf))).status).toBe(409);expect(db.row).toBeNull()});
 it('logout redirects to Access endpoint only after guarded POST',async()=>{const csrf=await formToken();const r=await post('/studio/logout',{csrf,lang:'id'});expect(r.status).toBe(303);expect(r.headers.get('location')).toBe('/cdn-cgi/access/logout')});
});
