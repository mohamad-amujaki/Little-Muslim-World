import { createServer } from 'node:http';
import { readFile,stat } from 'node:fs/promises';
import { resolve,dirname,extname,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const base=resolve(dirname(fileURLToPath(import.meta.url)),'dist');
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.glb':'model/gltf-binary','.json':'application/json'};
createServer(async(req,res)=>{
 try{const raw=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);let path=resolve(base,'.'+raw);if(path!==base&&!path.startsWith(base+sep)){res.writeHead(403);res.end();return}if((await stat(path)).isDirectory())path=resolve(path,'index.html');const data=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]??'application/octet-stream'});res.end(data)}catch{res.writeHead(404);res.end('Not found')}
}).listen(4173,'127.0.0.1',()=>console.log('Little Muslim World running at http://127.0.0.1:4173/'));
