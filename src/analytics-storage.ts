// Only the adult's explicit Save action writes an aggregate to one fixed local slot.
// No auto-save, time, session ID, event queue, network sync or database fallback.
import {validateReport,type Report} from './analytics';
const DB='lmw-creator-local-v1',STORE='aggregates',KEY='summary';
function db():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 if(typeof indexedDB==='undefined'){reject(new Error('Local database unavailable'));return}
 const r=indexedDB.open(DB,1);
 r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE)};
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(new Error('Local database unavailable'));r.onblocked=()=>reject(new Error('Local database blocked'));
})}
async function transaction<T>(mode:IDBTransactionMode,run:(s:IDBObjectStore)=>IDBRequest<T>):Promise<T>{
 const connection=await db();
 try{return await new Promise<T>((resolve,reject)=>{
  const tx=connection.transaction(STORE,mode);const req=run(tx.objectStore(STORE));let value:T;
  req.onsuccess=()=>{value=req.result};tx.oncomplete=()=>resolve(value);
  tx.onabort=tx.onerror=()=>reject(new Error('Local database operation failed'));
 })}finally{connection.close()}
}
export async function saveAggregate(r:Report){const safe=validateReport(r);if(!safe)throw new Error('Invalid report');await transaction('readwrite',s=>s.put(safe,KEY))}
export async function loadAggregate():Promise<Report|null>{const r=await transaction('readonly',s=>s.get(KEY));if(r===undefined)return null;const safe=validateReport(r);if(!safe)throw new Error('Invalid local summary');return safe}
export async function deleteAggregate(){await transaction('readwrite',s=>s.delete(KEY))}
