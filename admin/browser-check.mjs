// Founder-operated native browser verification. Never use the real workspace.
// The HTTP-only fixture driver below is separate and cannot certify a browser.
import {randomBytes} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {isDeepStrictEqual} from 'node:util';
import {createAdminServer} from './server.mjs';
import {fileStore} from './store.ts';
import {emptyWorkspace} from './model.ts';

export async function startBrowserCheck({log=console.log,timeoutMs=10*60*1000}={}){
 const dir=mkdtempSync(join(tmpdir(),'lmw-browser-check-'));
 const secret=randomBytes(24).toString('base64url');
 let server,timer,ended=false,step=0,sessionCookie='',resolveResult;
 const result=new Promise(resolve=>{resolveResult=resolve});
 const expected=emptyWorkspace();
 expected.revision=1;expected.checks.laptop=true;
 const finish=(status)=>{
  if(ended)return;ended=true;sessionCookie='';clearTimeout(timer);
  // Stop accepting requests, allow outstanding browser response to finish.
  const force=setTimeout(()=>server.closeAllConnections(),2000);force.unref();
  server.once('close',()=>{
   clearTimeout(force);
   try{rmSync(dir,{recursive:true,force:true});resolveResult({status,completed:step})}
   catch{log('INCOMPLETE | Temporary fixture cleanup failed; no readiness gate was marked.');resolveResult({status:'incomplete',completed:step})}
  });
  server.close();
  server.closeIdleConnections();
 };
 try{
  const store=fileStore(dir);server=createAdminServer({secret,store});
  server.prependListener('request',(req,res)=>{
   const path=(req.url||'').split('?')[0];
   res.once('finish',()=>{
    if(ended)return;
    const origin='http://127.0.0.1:'+server.address().port;
    const exactOrigin=req.headers.origin===origin;
    const hasSession=()=>!!sessionCookie&&(req.headers.cookie||'').split(';').map(x=>x.trim()).includes(sessionCookie);
    const isGet=req.method==='GET'&&path==='/studio/'&&res.statusCode===200;
    const isPost=req.method==='POST';
    if(isPost&&res.statusCode>=400){
     if(res.statusCode===403&&!exactOrigin)log('BLOCKED | Form Origin rejected. Reopen the exact loopback URL in a private tab; do not weaken Origin validation.');
     else log('BLOCKED | Form rejected (HTTP '+res.statusCode+'). Check the page and retry or restart the temporary check.');
     return;
    }
    if(isPost&&path==='/studio/login'&&res.statusCode===303&&exactOrigin){
     if(step!==1){log('RETRY | Start from a fresh temporary check.');finish('incomplete');return}
     const cookie=res.getHeader('set-cookie');
     if(typeof cookie!=='string')return;
     sessionCookie=cookie.split(';')[0];
     step=2;log('PASS 2/6 | Login POST accepted with exact same Origin.');return;
    }
    if(step===0&&isGet){
     step=1;log('PASS 1/6 | Local sign-in page served.');return;
    }
    if(step===2&&isGet&&hasSession()){
     step=3;log('PASS 3/6 | Login redirect returned with session cookie.');return;
    }
    if(step===3&&isPost&&path==='/studio/update'&&res.statusCode===303&&exactOrigin&&hasSession()){
     let matches=false;
     try{matches=isDeepStrictEqual(store.load(),expected)}catch{/* invalid or unavailable fixture cannot pass */}
     if(!matches){
      log('RETRY | Temporary fixture must contain only the Laptop check, saved exactly once.');finish('incomplete');return;
     }
     step=4;log('PASS 4/6 | Authenticated native form saved the isolated fixture.');return;
    }
    if(step===4&&isPost&&path==='/studio/logout'&&res.statusCode===303&&exactOrigin&&hasSession()){
     step=5;log('PASS 5/6 | Logout POST accepted.');return;
    }
    if(step===5&&isGet&&!hasSession()){
     step=6;log('PASS 6/6 | Redirect returned without the former session cookie.');
     finish('passed');
    }
   });
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  timer=setTimeout(()=>{log('INCOMPLETE | Browser check timed out; no readiness gate was marked.');finish('timeout')},timeoutMs);
  return {url:'http://127.0.0.1:'+server.address().port+'/studio/',secret,result,stop:()=>finish('incomplete')};
 }catch(e){
  server?.close();rmSync(dir,{recursive:true,force:true});throw e;
 }
}

if(import.meta.main){
 const run=await startBrowserCheck();
 console.log('\nCreator Studio Pro — isolated browser check (NO REAL DATA)');
 console.log('Close the normal admin server/tab first. Open a fresh private browser window.');
 console.log('Open: '+run.url);
 console.log('Temporary test access code (do not share): '+run.secret);
 console.log('1. Sign in. 2. Under Private beta readiness, mark ONLY Physical laptop, then Save checklist ONCE.');
 console.log('3. Confirm 1/10 and sign out. This is a fictional fixture, not an actual readiness decision.');
 console.log('4. Wait for PASS 6/6. No browser technology is simulated by this command; you operate the browser.');
 console.log('Ctrl+C cancels. Test lasts at most 10 minutes; temporary data is removed on normal exit.');
 const stop=()=>run.stop();
 process.once('SIGINT',stop);process.once('SIGTERM',stop);
 const outcome=await run.result;
 process.removeListener('SIGINT',stop);process.removeListener('SIGTERM',stop);
 console.log(outcome.status==='passed'?'BROWSER CHECK COMPLETE | 6/6 server-observed steps; confirm visually that the sign-in page returned.':'BROWSER CHECK INCOMPLETE | '+outcome.completed+'/6 steps.');
 process.exitCode=outcome.status==='passed'?0:1;
}
