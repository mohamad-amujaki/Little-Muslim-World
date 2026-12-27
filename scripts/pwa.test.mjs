import {describe,it,expect} from 'vitest';
import vm from 'node:vm';
import {workerSource} from './pwa-worker.mjs';
const config={revision:'abc',files:['/index.html','/assets/a.js'],bytes:123,integrity:{'/index.html':'sha256-index','/assets/a.js':'sha256-js'}};
function harness({fail=false}={}){
 const handlers={},store=new Map(),deleted=[],requests=[],network=[];let claimed=false;
 const cache={addAll:async reqs=>{requests.push(...reqs);if(fail)throw Error('network');for(const r of reqs)store.set(r.url,'cached:'+r.url)},match:async path=>store.get(path)};
 const caches={open:async()=>cache,delete:async n=>{deleted.push(n);if(n==='lmw-offline-abc')store.clear()},keys:async()=>['lmw-offline-old','unrelated','lmw-offline-abc']};
 const context={self:{location:{origin:'https://example.test'},addEventListener:(k,fn)=>handlers[k]=fn,clients:{claim:async()=>{claimed=true}}},caches,URL,Request:class{constructor(url,options){this.url=url;this.options=options}},fetch:async r=>{network.push(r);return 'network'}};
 vm.runInNewContext(workerSource(config),context);
 const run=(name,props={})=>{let promise;handlers[name]({...props,waitUntil:p=>promise=p,respondWith:p=>promise=p});return promise};
 return {run,store,deleted,requests,network,claimed:()=>claimed};
}
describe('versioned offline worker',()=>{
 it('installs every file with integrity',async()=>{const h=harness();await h.run('install');expect(h.store.size).toBe(2);expect(h.requests.map(r=>r.options.integrity)).toEqual(['sha256-index','sha256-js'])});
 it('rejects incomplete installation',async()=>{const h=harness({fail:true});await expect(h.run('install')).rejects.toThrow();expect(h.deleted).toEqual(['lmw-offline-abc']);expect(h.store.size).toBe(0)});
 it('deletes own old versions only and claims clients',async()=>{const h=harness();await h.run('activate');expect(h.deleted).toEqual(['lmw-offline-old']);expect(h.claimed()).toBe(true)});
 it('serves cached root query and assets without network',async()=>{const h=harness();await h.run('install');expect(await h.run('fetch',{request:{url:'https://example.test/?perf=1',method:'GET',mode:'navigate'}})).toBe('cached:/index.html');expect(await h.run('fetch',{request:{url:'https://example.test/assets/a.js',method:'GET'}})).toBe('cached:/assets/a.js');expect(h.network).toHaveLength(0)});
 it('ignores POST, foreign origin, unknown URL and query variants',()=>{const h=harness();for(const request of [{url:'https://example.test/index.html',method:'POST'},{url:'https://other.test/index.html',method:'GET'},{url:'https://example.test/private',method:'GET'},{url:'https://example.test/assets/a.js?x=1',method:'GET'}])expect(h.run('fetch',{request})).toBeUndefined()});
 it('reports incomplete until all assets present and repairs missing only',async()=>{const h=harness();await h.run('install');h.store.delete('/assets/a.js');let status;const ports=[{postMessage:d=>status=d}];await h.run('message',{data:'LMW_STATUS',ports});expect(status.complete).toBe(false);await h.run('message',{data:'LMW_REPAIR',ports});expect(status.complete).toBe(true);expect(h.requests.at(-1).url).toBe('/assets/a.js');await h.run('message',{data:'LMW_STATUS',ports});expect(status.bytes).toBe(123)});
 it('validates fallback fetch integrity if an asset was evicted',async()=>{const h=harness();await h.run('fetch',{request:{url:'https://example.test/assets/a.js',method:'GET'}});expect(h.network[0].options.integrity).toBe('sha256-js')});
 it('repair failure is not readiness',async()=>{const h=harness({fail:true});let status;await h.run('message',{data:'LMW_REPAIR',ports:[{postMessage:d=>status=d}]});expect(status.complete).toBe(false)});
 it('does not force activation of a new version',()=>{expect(workerSource(config)).not.toContain('skipWaiting()');expect(workerSource(config)).not.toBe(workerSource({...config,revision:'def'}))});
});
