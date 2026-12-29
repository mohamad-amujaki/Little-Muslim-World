// Standalone, read-only visual review of the same Creator Studio component with clearly marked fictional data.
import {build} from 'vite';
import {mkdtemp,readFile,writeFile,rm,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const version=JSON.parse(await readFile('package.json','utf8')).version;
const tmp=await mkdtemp(join(tmpdir(),'lmw-creator-review-'));
try {
 await build({configFile:false,define:{'process.env.NODE_ENV':JSON.stringify('production')},build:{outDir:tmp,emptyOutDir:true,copyPublicDir:false,lib:{entry:'src/creator-preview.tsx',name:'LittleMuslimWorldCreatorPreview',formats:['iife'],fileName:'review',cssFileName:'review'},rollupOptions:{output:{inlineDynamicImports:true}}}});
 const css=await readFile(join(tmp,'review.css'),'utf8'),js=(await readFile(join(tmp,'review.iife.js'),'utf8')).replaceAll('</script','<\\/script');
 const license=(await readFile('public/licenses/NOTO-FONT-COPYRIGHT.txt','utf8')).replaceAll('--','–');
 await mkdir('preview',{recursive:true});await writeFile('preview/Little-Muslim-World-Creator-Studio-Preview-v'+version+'.html','<!doctype html><!-- '+license+' --><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; font-src data:; img-src data:"><title>Little Muslim World Creator Studio — Sample Data</title><style>'+css+'</style></head><body><div id="root"></div><script>'+js+'</script></body></html>');
}finally{await rm(tmp,{recursive:true,force:true})}
