import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const base=resolve(dirname(fileURLToPath(import.meta.url)),'dist');
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.woff2':'font/woff2','.glb':'model/gltf-binary','.json':'application/json','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8'};
const headers={
 'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()','X-Frame-Options':'DENY',
 'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'",
 'Cache-Control':'no-cache'
};
createServer(async(req,res)=>{
 try{
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{...headers,Allow:'GET, HEAD'});res.end();return}
  const raw=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  let path=resolve(base,'.'+raw);
  if(path!==base&&!path.startsWith(base+sep)){res.writeHead(403,headers);res.end();return}
  if((await stat(path)).isDirectory())path=resolve(path,'index.html');
  const data=await readFile(path);res.writeHead(200,{...headers,'Content-Type':types[extname(path)]??'application/octet-stream','Content-Length':data.length});res.end(req.method==='HEAD'?undefined:data)
 }catch{res.writeHead(404,headers);res.end(req.method==='HEAD'?undefined:'Not found')}
}).listen(4173,'127.0.0.1',()=>console.log('Little Muslim World running at http://127.0.0.1:4173/'));
