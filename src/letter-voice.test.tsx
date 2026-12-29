import {afterEach,describe,expect,it,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {LETTERS,LESSONS} from './learning';
import {LETTER_SHAPES} from './letter-shapes';
import {clipUrl,createLetterVoice,hasVoice,nextTap,withFathah} from './letter-voice';
import {LetterShapeArt,LiveLetterCards} from './letter-cards';
const DOTS:Record<string,number>={ب:1,ت:2,ث:3,ج:1,خ:1,ذ:1,ز:1,ش:3,ض:1,ظ:1,غ:1,ف:1,ق:2,ن:1,ي:2};
afterEach(()=>vi.unstubAllGlobals());
describe('moving letters',()=>{
 it('splits every letter into one body and its correct number of dots',()=>{for(const l of LETTERS){const s=LETTER_SHAPES[l.id];expect(s.body.startsWith('M'),l.id).toBe(true);expect(s.dots,l.id).toHaveLength(DOTS[l.glyph]??0)}});
 it('rises dots from below only for ba, jim and ya',()=>{const below=LETTERS.filter(l=>renderToStaticMarkup(<LetterShapeArt id={l.id}/>).includes('from-below')).map(l=>l.glyph);expect(below).toEqual(['ب','ج','ي'])});
 it('renders four labelled buttons and keeps the reduced-motion class',()=>{const voice={on:true,failed:false,toggle(){},say:async()=>{}};const html=renderToStaticMarkup(<LiveLetterCards letters={LESSONS[0].letters} lang="id" motion voice={voice}/>);expect(html.match(/live-letter still/g)).toHaveLength(4);for(const l of LESSONS[0].letters)expect(html).toContain(l.name.id)});
});
describe('letter voice',()=>{
 it('says the name first, then the sound, and starts over on another letter',()=>{const a=nextTap(null,'ba',true),b=nextTap(a,'ba',true),c=nextTap(b,'ba',true),d=nextTap(b,'ta',true);expect([a,b,c,d].map(x=>x.reading)).toEqual(['name','sound','name','name']);expect(d.turn).toBe(3)});
 it('repeats the name while no sound recordings exist',()=>expect(nextTap(nextTap(null,'ba',false),'ba',false).reading).toBe('name'));
 it('writes the letter with fathah',()=>{expect(withFathah('ba','ب')).toBe('بَ');expect(withFathah('alif','ا')).toBe('أَ')});
 it('names all 28 letters, and has sounds for all or none',()=>{for(const l of LETTERS){expect(clipUrl(l.id,'name'),l.id).toBeTruthy();expect(!!clipUrl(l.id,'sound'),l.id).toBe(hasVoice('sound'))}});
 it('plays only the latest tap and downloads each recording once',async()=>{
  const started:unknown[]=[];let fetched=0;
  vi.stubGlobal('fetch',async()=>{fetched++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}});
  const session={type:'auto'};vi.stubGlobal('navigator',{audioSession:session});
  vi.stubGlobal('window',{AudioContext:class{state='running';destination={};resume(){return Promise.resolve()}close(){return Promise.resolve()}decodeAudioData(){return Promise.resolve({})}createBufferSource(){const s={onended:()=>{},buffer:null,connect(){},stop(){},start(){started.push(s);queueMicrotask(()=>s.onended())}};return s}}});
  const v=createLetterVoice(),a=v.play('ba','name'),b=v.play('ta','name');expect(await a).toBe('stopped');expect(await b).toBe('ended');expect(started).toHaveLength(1);expect(session.type).toBe('playback');expect(await v.play('ta','name')).toBe('ended');expect(fetched).toBe(2);v.close();expect(session.type).toBe('auto');
 });
 it('stays quiet without audio support',async()=>{vi.stubGlobal('window',{});const v=createLetterVoice();expect(await v.play('ba','name')).toBe('failed');expect(()=>v.stop()).not.toThrow()});
});
