// Reproducible standalone HTML, embeds all model variants and actual render portraits.
// Source of truth remains src/ and public/.
import { build } from 'vite';
import { mkdtemp, readFile, writeFile, rm, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const version=JSON.parse(await readFile('package.json','utf8')).version;
const tmp=await mkdtemp(join(tmpdir(),'lmw-preview-'));
try {
 await build({configFile:false,define:{__LMW_PWA_ENABLED__:'false','process.env.NODE_ENV':JSON.stringify('production')},build:{outDir:tmp,emptyOutDir:true,copyPublicDir:false,lib:{entry:'src/main.tsx',name:'LittleMuslimWorld',formats:['iife'],fileName:'lmw',cssFileName:'lmw'},rollupOptions:{output:{inlineDynamicImports:true}}}});
 const paths=['village-fallback.webp',...(await readdir('public/models')).filter(x=>x.endsWith('.glb')).map(x=>'models/'+x),...(await readdir('public/portraits')).filter(x=>x.endsWith('.webp')).map(x=>'portraits/'+x)];
 let js=await readFile(join(tmp,'lmw.iife.js'),'utf8');
 for(const path of paths){const data=await readFile('public/'+path);const mime=path.endsWith('.glb')?'model/gltf-binary':'image/webp';
  if(!js.includes('/'+path))throw new Error('Missing asset URL: '+path);
  js=js.replaceAll('/'+path,'data:'+mime+';base64,'+data.toString('base64'));
 }
 js=js.replaceAll('</script','<\\/script');
 const css=await readFile(join(tmp,'lmw.css'),'utf8');
 const license=(await readFile('public/licenses/NOTO-FONT-COPYRIGHT.txt','utf8')).replaceAll('--','–');
 await mkdir('preview',{recursive:true});
 await writeFile('preview/Little-Muslim-World-Playable-v'+version+'.html','<!doctype html><!-- '+license+' --><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#f7f4ea"><title>Little Muslim World — Prototype V'+version+'</title><style>'+css+'</style></head><body><div id="root"></div><script>'+js+'</script></body></html>');
} finally {await rm(tmp,{recursive:true,force:true})}
