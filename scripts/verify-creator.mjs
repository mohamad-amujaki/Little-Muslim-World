import {readFileSync as read} from 'node:fs';import assert from 'node:assert/strict';
const v=JSON.parse(read('package.json','utf8')).version;
const game=read(`preview/Little-Muslim-World-Playable-v${v}.html`,'utf8'),review=read(`preview/Little-Muslim-World-Creator-Studio-Preview-v${v}.html`,'utf8');
for(const x of ['Creator Studio','Local playtest active','Playtest lokal aktif','Tur sambutan','Simpan ringkasan lokal','lmw-creator-aggregate-v1','View sample dashboard','Unduh JSON','Sesi bermakna'])assert.ok(game.includes(x),x);
for(const x of ['DATA CONTOH','EXAMPLE DATA','Little Muslim World Creator Studio','Angka ini fiktif','Sesi bermakna','default-src \'none\''])assert.ok(review.includes(x),x);
for(const f of ['src/analytics.ts','src/analytics-storage.ts','src/creator.tsx','src/onboarding.tsx','src/device-optimization.ts','src/creator-preview.tsx']){
 const code=read(f,'utf8');assert.doesNotMatch(code,/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource)\s*\(/,f);assert.doesNotMatch(code,/\b(navigator\.userAgent|navigator\.geolocation|navigator\.mediaDevices|randomUUID)\b/,f);
}
assert.ok(review.length<2_000_000,'preview should not embed GLBs or assets');
console.log('PASS creator/onboarding strings in game bundle; fictional data-only review; no network or identity APIs in new modules');
