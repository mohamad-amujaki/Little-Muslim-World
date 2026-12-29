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
 it('renders four labelled buttons and keeps the reduced-motion class',()=>{const voice={on:true,toggle(){},say:async()=>false};const html=renderToStaticMarkup(<LiveLetterCards letters={LESSONS[0].letters} lang="id" motion voice={voice}/>);expect(html.match(/live-letter still/g)).toHaveLength(4);for(const l of LESSONS[0].letters)expect(html).toContain(l.name.id)});
});
describe('letter voice',()=>{
 it('says the name first, then the sound, and starts over on another letter',()=>{const a=nextTap(null,'ba'),b=nextTap(a,'ba'),c=nextTap(b,'ba'),d=nextTap(b,'ta');expect([a,b,c,d].map(x=>x.reading)).toEqual(['name','sound','name','name']);expect(d.turn).toBe(3)});
 it('writes the letter with fathah',()=>{expect(withFathah('ba','ب')).toBe('بَ');expect(withFathah('alif','ا')).toBe('أَ')});
 it('has both recordings for all letters, or none at all',()=>{for(const l of LETTERS)for(const r of ['name','sound'] as const)expect(!!clipUrl(l.id,r),l.id+' '+r).toBe(hasVoice)});
 it('stays quiet without audio support',async()=>{vi.stubGlobal('Audio',undefined);const v=createLetterVoice();expect(await v.play('ba','name')).toBe(false);expect(()=>v.stop()).not.toThrow()});
});
