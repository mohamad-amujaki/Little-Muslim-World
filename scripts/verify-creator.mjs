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

// V0.9.9: separate local creator server and curated client pack.
const pro=read('preview/Little-Muslim-World-Creator-Studio-Pro-v'+v+'.html','utf8');
for(const x of ['DATA FIKTIF','Bandingkan dua putaran','Learning Insights','Kualitas & cakupan data','Content Studio','Private beta readiness',"form-action 'none'"])assert.ok(pro.includes(x),x);
assert.doesNotMatch(pro,/<form\b|\/studio\/export\/|<script\b/);
for(const f of ['src/content-pack.ts','src/spotlight.tsx']){
 const source=read(f,'utf8');assert.doesNotMatch(source,/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource)\s*\(/,f);
 assert.doesNotMatch(source,/\b(navigator\.userAgent|navigator\.geolocation|navigator\.mediaDevices|randomUUID)\b/,f);
}
for(const x of ['Curated spotlight pack','lmw-curated-content-v1','Apply reviewed pack','Sorotan Ramadan'])assert.ok(game.includes(x),x);
const meta=JSON.parse(read('dist/pwa-meta.json','utf8'));assert.ok(meta.files.every(p=>!p.includes('admin/')&&!p.includes('.creator-local')&&!p.includes('studio-pro')&&!p.includes('_headers')&&!p.includes('_redirects')));
assert.ok(!game.includes('LMW-Curated-Spotlight.json')); // server export logic must remain outside the game
console.log('PASS curated local pack + fictional-only Pro preview + admin absent from game/PWA');

assert.ok(!game.includes('lmw-creator-insights-v1')&&!game.includes('LMW-Creator-Insights.csv'),'insight pipeline excluded from game');
console.log('PASS V0.10.0 intelligence confined to local admin and fictional preview');
