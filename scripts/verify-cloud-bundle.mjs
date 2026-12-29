import {readFile,readdir} from 'node:fs/promises';
const bundle=await readFile('.cloud-build/worker.js','utf8');
if(/(?:from\s+|import\s*\()\s*["'](?:node:|bun:)/.test(bundle))throw Error('Node/Bun runtime import in Worker bundle');
if(!bundle.includes('founder_workspace')||!bundle.includes('Cf-Access-Jwt-Assertion'))throw Error('Missing Cloud implementation');
const dist=await readdir('dist/assets');
for(const f of dist.filter(x=>x.endsWith('.js'))){
 const code=await readFile('dist/assets/'+f,'utf8');
 if(/founder_workspace|Cf-Access-Jwt-Assertion|STUDIO_RATE_LIMIT|lmw-studio-csrf-v1/.test(code))throw Error('Cloud Studio code leaked into public game');
}
console.log('PASS: browser-target ES module Worker bundle; no Studio binding/auth in public game JS.');
