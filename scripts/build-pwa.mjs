import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {workerSource} from './pwa-worker.mjs';
// Hosting configuration read by Cloudflare; never served, so it must not be precached.
const HOST_CONFIG=new Set(['_headers','_redirects']);
export async function buildShell(base='dist'){
 const files=[];
 async function walk(dir=''){
  for(const f of await readdir(base+'/'+dir,{withFileTypes:true})){
   const p=dir+f.name;
   if(f.isDirectory())await walk(p+'/');
   else if(p!=='sw.js'&&p!=='pwa-meta.json'&&!HOST_CONFIG.has(p))files.push('/'+p);
  }
 }
 await walk();files.sort();
 const integrity={};let bytes=0;const hash=createHash('sha256');
 for(const p of files){const data=await readFile(base+p);hash.update(p).update(data);integrity[p]='sha256-'+createHash('sha256').update(data).digest('base64');bytes+=data.length;}
 hash.update(workerSource({revision:'',files,bytes,integrity}));
 return {revision:hash.digest('hex').slice(0,20),files,bytes,integrity};
}
if(process.argv[1]?.endsWith('build-pwa.mjs')){
 const shell=await buildShell();
 await writeFile('dist/sw.js',workerSource(shell));
 await writeFile('dist/pwa-meta.json',JSON.stringify(shell,null,2)+'\n');
 console.log('Offline shell:',shell.files.length,'files,',shell.bytes,'bytes,',shell.revision);
}
