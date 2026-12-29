// HTTP fixture driver tests the diagnostic harness, NOT a browser.
// Origin and Cookie are deliberately supplied here; native browser validation is manual.
import assert from 'node:assert/strict';
import {startBrowserCheck} from './browser-check.mjs';

let n=0;
const check=(condition,label)=>{assert.ok(condition,label);console.log('PASS | '+label);n++};
async function scenario({wrongFixture=false}={}){
 const messages=[];
 const run=await startBrowserCheck({log:x=>messages.push(x),timeoutMs:10000});
 const base=new URL(run.url).origin;
 const get=(path,cookie='')=>fetch(base+path,{headers:cookie?{cookie}:{},redirect:'manual'});
 const post=(path,form,cookie='',origin=base)=>fetch(base+path,{method:'POST',redirect:'manual',headers:{origin,...(cookie?{cookie}:{}),'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams(form)});
 try{
  assert.equal((await get('/studio/')).status,200);
  assert.equal((await post('/studio/login',{password:run.secret,lang:'en'},'','null')).status,403);
  check(messages.some(x=>x.includes('Origin rejected')),'diagnostic detects opaque Origin without logging its value or secret');
  assert.equal((await post('/studio/login',{password:'wrong',lang:'en'})).status,401);
  const login=await post('/studio/login',{password:run.secret,lang:'en'});
  assert.equal(login.status,303);
  const cookie=login.headers.get('set-cookie').split(';')[0];
  const html=await (await get('/studio/?lang=en',cookie)).text();
  const csrf=html.match(/name="csrf" value="([^"]+)"/)?.[1];assert.ok(csrf);
  assert.equal((await post('/studio/update',{lang:'en',csrf,revision:'0',action:'checks',[wrongFixture?'android':'laptop']:'yes'},cookie)).status,303);
  if(wrongFixture){
   const outcome=await run.result;
   check(outcome.status==='incomplete'&&outcome.completed===3,'unexpected fixture cannot produce success');return;
  }
  const saved=await (await get('/studio/?lang=en',cookie)).text();
  check(saved.includes('name="laptop" value="yes" checked')&&saved.includes('1/10'),'redirected HTML shows exactly one test flag');
  const logout=await post('/studio/logout',{lang:'en',csrf},cookie);assert.equal(logout.status,303);
  const end=await get('/studio/?lang=en');assert.equal(end.status,200);assert.ok((await end.text()).includes('type="password"'));
  const outcome=await run.result;
  check(outcome.status==='passed'&&outcome.completed===6,'ordered six-step fixture completes');
  check(messages.filter(x=>x.startsWith('PASS')).length===6&&!messages.some(x=>x.includes(run.secret)||x.includes(csrf)||x.includes(cookie)),'only safe step summaries recorded');
 }finally{run.stop();await run.result}
}
await scenario();await scenario({wrongFixture:true});
const cancelled=await startBrowserCheck({log:()=>{},timeoutMs:10000});cancelled.stop();
check((await cancelled.result).status==='incomplete','cancelled fixture never passes');
const timeout=await startBrowserCheck({log:()=>{},timeoutMs:20});
check((await timeout.result).status==='timeout','timed-out fixture never passes');
console.log('Diagnostic HTTP fixture checks passed: '+n+' (not browser evidence)');
