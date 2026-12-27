import {useEffect,useState,type RefObject} from 'react';
import type {Lang} from './state';
declare const __LMW_PWA_ENABLED__:boolean;
type Result={complete:boolean;bytes:number;revision:string};
type Phase='checking'|'available'|'preparing'|'ready'|'error'|'unsupported'|'standalone';
type InstallEvent=Event&{prompt:()=>Promise<unknown>};
let installPrompt:InstallEvent|undefined;
if(__LMW_PWA_ENABLED__&&typeof window!=='undefined'){
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e as InstallEvent;window.dispatchEvent(new Event('lmw-install-available'))});
 window.addEventListener('appinstalled',()=>{installPrompt=undefined;window.dispatchEvent(new Event('lmw-install-available'))});
}
function supported(){return __LMW_PWA_ENABLED__&&window.isSecureContext&&'serviceWorker'in navigator&&location.protocol!=='file:'}
function ask(worker:ServiceWorker,type:string,timeout=12000):Promise<Result>{
 return new Promise((resolve,reject)=>{
  const channel=new MessageChannel();
  const stop=()=>{clearTimeout(timer);channel.port1.close()};
  const timer=window.setTimeout(()=>{stop();reject(new Error('Offline status timed out'))},timeout);
  channel.port1.onmessage=e=>{stop();const data=e.data;if(typeof data?.complete==='boolean'&&Number.isFinite(data.bytes)&&typeof data.revision==='string')resolve(data);else reject(new Error('Invalid status'))};
  try{worker.postMessage(type,[channel.port2])}catch(e){stop();reject(e)}
 })
}
export function OfflinePanel({lang,heading}:{lang:Lang;heading:RefObject<HTMLHeadingElement|null>}){
 const t=(en:string,id:string)=>lang==='id'?id:en;
 const [phase,setPhase]=useState<Phase>(__LMW_PWA_ENABLED__?(supported()?'checking':'unsupported'):'standalone'),[result,setResult]=useState<Result>(),[pending,setPending]=useState(false),[installable,setInstallable]=useState(!!installPrompt);
 useEffect(()=>{const changed=()=>setInstallable(!!installPrompt);window.addEventListener('lmw-install-available',changed);return()=>window.removeEventListener('lmw-install-available',changed)},[]);
 useEffect(()=>{
  if(!supported())return;let alive=true;
  const check=async()=>{try{const reg=await navigator.serviceWorker.getRegistration('/');if(!alive)return;setPending(!!reg?.waiting);
   // A ready cache must belong to the worker controlling this actual tab.
   const worker=navigator.serviceWorker.controller;
   if(!worker){setPhase('available');return}
   const data=await ask(worker,'LMW_STATUS');if(alive){setResult(data);setPhase(data.complete?'ready':'available')}
  }catch{if(alive)setPhase('error')}};
  void check();const changed=()=>void check();navigator.serviceWorker.addEventListener('controllerchange',changed);
  return()=>{alive=false;navigator.serviceWorker.removeEventListener('controllerchange',changed)};
 },[]);
 async function prepare(){
  setPhase('preparing');
  try{
   const reg=await navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'});
   // Wait for a controlling worker or fail promptly when installation becomes redundant.
   const worker=await new Promise<ServiceWorker>((resolve,reject)=>{
    const sw=navigator.serviceWorker,installing=reg.installing;
    const clean=()=>{clearTimeout(timer);sw.removeEventListener('controllerchange',check);installing?.removeEventListener('statechange',check)};
    const check=()=>{if(sw.controller){clean();resolve(sw.controller)}else if(installing?.state==='redundant'){clean();reject(new Error('Worker install failed'))}};
    const timer=window.setTimeout(()=>{clean();reject(new Error('Install timed out'))},90000);
    sw.addEventListener('controllerchange',check);installing?.addEventListener('statechange',check);check();
   });
   let data=await ask(worker,'LMW_STATUS');
   if(!data.complete)data=await ask(worker,'LMW_REPAIR',90000);
   setResult(data);setPending(!!reg.waiting);setPhase(data.complete?'ready':'error');
  }catch(error){console.warn('Little Muslim World offline preparation did not complete:',error instanceof Error?error.message:'unknown error');setPhase('error')}
 }
 const title=phase==='ready'?t('Ready on this device','Siap di perangkat ini'):phase==='preparing'?t('Preparing game files…','Menyiapkan file game…'):phase==='checking'?t('Checking offline files…','Memeriksa file offline…'):phase==='standalone'?t('Standalone demo / development','Demo mandiri / development'):phase==='unsupported'?t('Offline installation unavailable','Instalasi offline tidak tersedia'):phase==='error'?t('Preparation incomplete','Persiapan belum selesai'):t('Not yet verified','Belum terverifikasi');
 return <><h2 ref={heading} tabIndex={-1}>{t('Install & offline play','Instal & bermain offline')}</h2><p className="parent-sub">{t('An adult can prepare the game files before travelling. No account, payment or personal information is needed.','Orang dewasa dapat menyiapkan file game sebelum bepergian. Tidak memerlukan akun, pembayaran, atau informasi pribadi.')}</p>
 <div className="offline-grid"><article className="parent-sheet offline-card"><div className={'offline-status '+(phase==='ready'?'ready':'')} role="status"><span aria-hidden="true">{phase==='ready'?'✓':'↓'}</span><div><h3>{title}</h3>{result&&<small>{(result.bytes/1048576).toFixed(1)} MiB · {result.revision.slice(0,8)}</small>}</div></div>
 {phase==='ready'?<p>{t('All versioned game files were found in the offline cache for this tab. Disconnect and reload to confirm. Browser storage can be cleared or evicted.','Seluruh file game versi ini ditemukan di cache offline untuk tab ini. Putuskan koneksi dan muat ulang untuk memastikan. Penyimpanan browser dapat dihapus atau dibersihkan.')}</p>:phase==='standalone'?<p>{t('The standalone HTML includes the game assets and needs no service worker. To install the web app, use the production build on HTTPS or localhost.','HTML mandiri memuat aset game dan tidak memakai service worker. Untuk memasang aplikasi web, gunakan build produksi di HTTPS atau localhost.')}</p>:phase==='unsupported'?<p>{t('Open the production game over HTTPS or localhost in a browser with service worker support.','Buka game produksi melalui HTTPS atau localhost di browser yang mendukung service worker.')}</p>:<p>{t('Stay connected while preparing all four activities, the village and learning assets. If preparation is interrupted, retry.','Tetap terhubung saat menyiapkan empat aktivitas, desa, dan aset pembelajaran. Jika terputus, coba lagi.')}</p>}
 {supported()&&phase!=='checking'&&<button className="primary full" disabled={phase==='preparing'} onClick={prepare}>{phase==='preparing'?t('Please wait…','Mohon tunggu…'):phase==='ready'?t('Check again','Periksa lagi'):t('Prepare offline files','Siapkan file offline')}</button>}
 {pending&&<p role="status" className="parent-note">{t('An update is waiting. Close all tabs and reopen online to switch versions safely.','Pembaruan menunggu. Tutup semua tab dan buka kembali secara online untuk berpindah versi dengan aman.')}</p>}
 <p className="parent-note">{t('Game files and local play progress are separate. Clearing site data may remove both. Offline readiness is not a backup.','File game dan progres bermain lokal terpisah. Menghapus data situs dapat menghapus keduanya. Kesiapan offline bukan cadangan data.')}</p></article>
 <article className="parent-sheet offline-card"><h3>{t('Add to your device','Tambahkan ke perangkat')}</h3>{supported()&&installable&&<button className="primary full" onClick={()=>{const prompt=installPrompt;installPrompt=undefined;setInstallable(false);if(prompt)void prompt.prompt().catch(()=>{})}}>{t('Install game','Instal game')}</button>}<ol className="install-steps"><li><strong>iPhone / iPad · Safari</strong><p>{t('Share → Add to Home Screen (if available).','Bagikan → Tambahkan ke Layar Utama (jika tersedia).')}</p></li><li><strong>Android · Chrome</strong><p>{t('Browser menu → Install app or Add to Home screen.','Menu browser → Instal aplikasi atau Tambahkan ke layar utama.')}</p></li><li><strong>{t('Laptop / desktop','Laptop / desktop')}</strong><p>{t('Use the browser install icon or menu when offered; otherwise bookmark the game.','Gunakan ikon atau menu instal jika tersedia; jika tidak, simpan bookmark game.')}</p></li></ol><p className="parent-note">{t('Browser options vary. Installation alone does not verify offline readiness.','Pilihan browser berbeda-beda. Instalasi saja bukan bukti kesiapan offline.')}</p></article></div></>;
}
