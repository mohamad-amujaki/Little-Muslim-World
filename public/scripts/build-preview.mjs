// Reproducible single-file offline review copy. Source of truth remains src/.
import { build } from 'vite';
import { mkdtemp, readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const tmp=await mkdtemp(join(tmpdir(),'lmw-preview-'));
try{
  await build({configFile:false,define:{'process.env.NODE_ENV':JSON.stringify('production')},build:{outDir:tmp,emptyOutDir:true,lib:{entry:'src/main.tsx',name:'LittleMuslimWorld',formats:['iife'],fileName:'lmw',cssFileName:'lmw'},rollupOptions:{output:{inlineDynamicImports:true}}}});
  const image=await readFile('public/village-fallback.webp');
  const dataURL='data:image/webp;base64,'+image.toString('base64');
  const js=(await readFile(join(tmp,'lmw.iife.js'),'utf8')).replaceAll('/village-fallback.webp',dataURL).replaceAll('</script','<\\/script');
  const css=await readFile(join(tmp,'lmw.css'),'utf8');
  await mkdir('preview',{recursive:true});
  await writeFile('preview/Little-Muslim-World-Playable-v0.2.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f7f4ea"><title>Little Muslim World — Prototype V0.2</title><style>'+css+'</style></head><body><div id="root"></div><script>'+js+'</script></body></html>');
} finally {await rm(tmp,{recursive:true,force:true})}
