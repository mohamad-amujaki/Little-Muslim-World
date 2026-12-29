// Cloudflare Access JWT verification. No unsigned identity header or local-mode bypass.
export type AccessConfig={ACCESS_ISSUER:string;ACCESS_AUDIENCE:string;FOUNDER_EMAIL:string;CSRF_SECRET:string};
export type Identity={session:string;expires:number};
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const b64url=(b:Uint8Array)=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
function decode(s:string){if(!/^[A-Za-z0-9_-]+$/.test(s)||s.length%4===1)throw Error('Invalid encoding');return Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0))}
const obj=(x:unknown):x is Record<string,unknown>=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const int=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x);
const digest=async(s:string)=>b64url(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))));
export function configured(env:AccessConfig){return typeof env.ACCESS_ISSUER==='string'&&/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,60}[a-z0-9])?\.cloudflareaccess\.com$/.test(env.ACCESS_ISSUER)&&!env.ACCESS_ISSUER.includes('replace-me')&&typeof env.ACCESS_AUDIENCE==='string'&&/^[a-f0-9]{64}$/.test(env.ACCESS_AUDIENCE)&&!/^0+$/.test(env.ACCESS_AUDIENCE)&&typeof env.FOUNDER_EMAIL==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.FOUNDER_EMAIL)&&!env.FOUNDER_EMAIL.endsWith('.invalid')&&typeof env.CSRF_SECRET==='string'&&env.CSRF_SECRET.length>=43&&env.CSRF_SECRET.length<=256}
type Jwk=JsonWebKey&{kid:string};
let cache:{issuer:string;until:number;keys:Jwk[]}|undefined;
async function signingKeys(issuer:string,now:number):Promise<Jwk[]>{
 if(cache?.issuer===issuer&&cache.until>now)return cache.keys;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4000);
 try{
  // 'error' throws before sending on compatibility dates before 2026-12-22; 'manual' keeps 3xx, which res.ok rejects.
  const res=await fetch(issuer+'/cdn-cgi/access/certs',{redirect:'manual',signal:controller.signal,headers:{Accept:'application/json'}});
  if(!res.ok)throw Error('Keys unavailable');
  const text=await res.text();if(text.length>65536)throw Error('Invalid keys');
  const body:unknown=JSON.parse(text);
  if(!obj(body)||!Array.isArray(body.keys)||body.keys.length<1||body.keys.length>20)throw Error('Invalid keys');
  const keys=body.keys.filter((x):x is Jwk=>obj(x)&&x.kty==='RSA'&&typeof x.kid==='string'&&typeof x.n==='string'&&typeof x.e==='string'&&(x.alg===undefined||x.alg==='RS256')&&(x.use===undefined||x.use==='sig'));
  if(!keys.length||new Set(keys.map(k=>k.kid)).size!==keys.length)throw Error('Invalid keys');
  cache={issuer,until:now+60,keys};return keys;
 }finally{clearTimeout(timer)}
}
// Claims are inspected only for early denial; identity is returned exclusively after signature verification.
export async function verifyAccess(req:Request,env:AccessConfig,now=Math.floor(Date.now()/1000)):Promise<Identity|null>{
 if(!configured(env))return null;
 try{
  const jwt=req.headers.get('Cf-Access-Jwt-Assertion')||'';if(jwt.length>8192)return null;
  const [h,p,s,...rest]=jwt.split('.');if(!h||!p||!s||rest.length)return null;
  const header:unknown=JSON.parse(dec.decode(decode(h))),claims:unknown=JSON.parse(dec.decode(decode(p)));
  if(!obj(header)||header.alg!=='RS256'||typeof header.kid!=='string'||header.kid.length>128||header.crit!==undefined||!obj(claims))return null;
  if(claims.iss!==env.ACCESS_ISSUER||claims.type!=='app'||!Array.isArray(claims.aud)||!claims.aud.includes(env.ACCESS_AUDIENCE)||!claims.aud.every(x=>typeof x==='string')||typeof claims.email!=='string'||claims.email.toLowerCase()!==env.FOUNDER_EMAIL.toLowerCase()||typeof claims.sub!=='string'||!claims.sub||claims.sub.length>256)return null;
  if(!int(claims.exp)||claims.exp<=now||!int(claims.iat)||claims.iat>now||claims.exp<=claims.iat||(claims.nbf!==undefined&&(!int(claims.nbf)||claims.nbf>now)))return null;
  const jwk=(await signingKeys(env.ACCESS_ISSUER,now)).find(k=>k.kid===header.kid);if(!jwk)return null;
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(s),enc.encode(h+'.'+p)))return null;
  return {session:await digest(jwt),expires:claims.exp};
 }catch{return null}
}
const hmac=(secret:string)=>crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
const message=(identity:Identity,exp:string,nonce:string)=>enc.encode('lmw-studio-csrf-v1\n'+identity.session+'\n'+exp+'\n'+nonce);
export async function mintCsrf(identity:Identity,secret:string,now=Math.floor(Date.now()/1000)){
 const exp=String(Math.min(identity.expires,now+900)),nonce=b64url(crypto.getRandomValues(new Uint8Array(24)));
 return exp+'.'+nonce+'.'+b64url(new Uint8Array(await crypto.subtle.sign('HMAC',await hmac(secret),message(identity,exp,nonce))));
}
export async function verifyCsrf(token:unknown,identity:Identity,secret:string,now=Math.floor(Date.now()/1000)){
 try{if(typeof token!=='string'||token.length>200)return false;const [exp,nonce,sig,...rest]=token.split('.');
  if(rest.length||!/^\d{1,12}$/.test(exp)||+exp<=now||+exp>identity.expires||+exp>now+900||decode(nonce).length!==24||decode(sig).length!==32)return false;
  return await crypto.subtle.verify('HMAC',await hmac(secret),decode(sig),message(identity,exp,nonce));
 }catch{return false}
}
