import {afterEach,describe,expect,it,vi} from 'vitest';
import {createDashSound} from './dash-sound';
function fakeAudio(){
 const started:number[]=[],created:object[]=[];
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 class Ctx{state='running';currentTime=0;destination={};constructor(){created.push(this)}resume(){this.state='running';return Promise.resolve()}suspend(){this.state='suspended';return Promise.resolve()}close(){this.state='closed';return Promise.resolve()}
  createOscillator(){return {type:'',frequency:param(),connect(){},start:(t:number)=>started.push(t),stop(){}}}createGain(){return {gain:param(),connect(){}}}}
 vi.stubGlobal('window',{AudioContext:Ctx});vi.stubGlobal('document',{hidden:false});return {started,created};
}
afterEach(()=>vi.unstubAllGlobals());
describe('Dash catch chime',()=>{
 it('creates no audio until the child presses play',()=>{const a=fakeAudio(),s=createDashSound();s.chime();expect(a.created).toHaveLength(0);s.start();s.chime(.35);expect(a.created).toHaveLength(1);expect(a.started[0]).toBeCloseTo(.35)});
 it('stays silent when muted, including across a new game',()=>{const a=fakeAudio(),s=createDashSound();s.start();s.setMuted(true);s.start();s.chime();expect(a.started).toHaveLength(0);s.setMuted(false);s.start();s.chime();expect(a.started).toHaveLength(2)});
 it('is optional when Web Audio is missing',()=>{vi.stubGlobal('window',{});vi.stubGlobal('document',{hidden:false});const s=createDashSound();expect(()=>{s.start();s.chime();s.setMuted(true);s.close()}).not.toThrow()});
});
