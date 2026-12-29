import {defineConfig,type Plugin} from 'vite';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';
// Build-time report; stored outside dist so it is never published or precached.
function performanceReport():Plugin{
 return {name:'lmw-performance-report',apply:'build',writeBundle(options,bundle){
  const chunks=Object.values(bundle).flatMap(c=>c.type==='chunk'?[{
   file:c.fileName,entry:c.isEntry,imports:c.imports,dynamicImports:c.dynamicImports,raw:readFileSync(join(options.dir??'dist',c.fileName)).length,gzip:gzipSync(readFileSync(join(options.dir??'dist',c.fileName)),{level:9}).length,
   three:Object.keys(c.modules).some(id=>/\/node_modules\/(three|@react-three\/fiber)\//.test(id))
  }]:[]);
  mkdirSync('.performance-local',{recursive:true});
  writeFileSync('.performance-local/report.json',JSON.stringify({chunks},null,2)+'\n');
 }};
}
export default defineConfig(({command})=>({
 define:{__LMW_PWA_ENABLED__:JSON.stringify(command==='build')},
 plugins:[performanceReport()],
 // Recordings stay real files: the hosting CSP allows media from 'self' only, never data: URLs.
 build:{assetsInlineLimit:file=>file.endsWith('.mp3')?false:undefined,rollupOptions:{output:{onlyExplicitManualChunks:true,manualChunks(id){
  // Group the two Three.js distributions separately, without hoisting React or the game into 3D chunks.
  if(id.includes('/node_modules/three/build/three.core.js'))return 'three-core';
  if(id.includes('/node_modules/three/build/three.module.js'))return 'three-renderer';
  if(id.includes('/node_modules/three/'))return 'three-addons';
  if(id.includes('/node_modules/@react-three/'))return 'react-three';
 }}}}
}));
