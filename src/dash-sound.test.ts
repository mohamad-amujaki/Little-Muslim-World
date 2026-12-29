import {afterEach,describe,expect,it,vi} from 'vitest';
import {CATCH_NOTES,createDashSound,jingleGap,makeCrickets,makeFrameDrum} from './dash-sound';
import {rounds} from './game-rules';
function fakeAudio(){
 const log={contexts:0,limiters:0,bells:[] as number[],pans:[] as number[],loops:0,rustles:0,state:()=>''};
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(v:number){this.value=v}});
 const gains:{gain:ReturnType<typeof param>}[]=[];
 class Ctx{state='running';currentTime=0;sampleRate=8000;destination={};constructor(){log.contexts++;log.state=()=>this.state}
  resume(){this.state='running';return Promise.resolve()}suspend(){this.state='suspended';return Promise.resolve()}close(){this.state='closed';return Promise.resolve()}
  createOscillator(){const f=param();return {type:'',frequency:f,connect(){},start(){log.bells.push(f.value)},stop(){}}}
  createGain(){const g={gain:param(),connect(){}};gains.push(g);return g}
  createDynamicsCompressor(){log.limiters++;return {threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(){}}}
  createBiquadFilter(){return {type:'',Q:param(),frequency:param(),connect(){}}}
  createStereoPanner(){const pan=param();return {pan,connect(){log.pans.push(pan.value)}}}
  createBuffer(){return {copyToChannel(){}}}
  createBufferSource(){return {loop:false,buffer:null,connect(){},stop(){},start(){if(this.loop)log.loops++;else log.rustles++}}}}
 vi.stubGlobal('window',{AudioContext:Ctx});vi.stubGlobal('document',{hidden:false});return {log,gains};
}
afterEach(()=>vi.unstubAllGlobals());
describe('Dash sound',()=>{
 it('plays through the iPhone silent switch while open, then lets go',()=>{
  const session={type:'auto'};vi.stubGlobal('navigator',{audioSession:session});fakeAudio();const s=createDashSound();expect(session.type).toBe('auto');s.start();expect(session.type).toBe('playback');s.close();expect(session.type).toBe('auto');
 });
 it('creates no audio until a button press, and starts without ambience or drum',()=>{
  const {log}=fakeAudio(),s=createDashSound();s.setPlaying(true);s.tick(.5,0,true);s.caught(1);expect(log.contexts).toBe(0);
  s.start();s.caught(1);expect(log.contexts).toBe(1);expect(log.bells.length).toBeGreaterThan(0);expect(log.loops).toBe(0);
 });
 it('gives each of the 12 lanterns a higher note',()=>{expect(CATCH_NOTES).toHaveLength(rounds.length);for(let i=1;i<CATCH_NOTES.length;i++)expect(CATCH_NOTES[i]).toBeGreaterThan(CATCH_NOTES[i-1])});
 it('places the approaching jingle in its lane and quickens it nearby',()=>{
  const {log}=fakeAudio(),s=createDashSound();s.start();s.tick(.5,-1,false);expect(log.pans.length).toBeGreaterThan(0);expect(log.pans.every(p=>p<0)).toBe(true);
  expect(log.rustles).toBe(0);expect(jingleGap(1)).toBeLessThan(jingleGap(0));
 });
 it('muting effects leaves an independently chosen ambience playing',()=>{
  const {log}=fakeAudio(),s=createDashSound();s.start();s.setChannel('ambience',true);expect(log.loops).toBe(2);
  s.setChannel('effects',false);const n=log.bells.length;s.caught(3);s.tick(1,1,true);expect(log.bells).toHaveLength(n);expect(log.state()).toBe('running');
  s.setChannel('ambience',false);expect(log.state()).toBe('suspended');s.start();expect(log.state()).toBe('suspended');
 });
 it('background layers are silent while the game is paused',()=>{
  const {gains}=fakeAudio(),s=createDashSound();s.setChannel('rhythm',true);const bus=gains[0].gain;expect(bus.value).toBe(0);
  s.setPlaying(true);expect(bus.value).toBeGreaterThan(0);s.setPlaying(false);expect(bus.value).toBe(0);
 });
 it('confirms with a chime when effects start, but not when they are off',async()=>{
  const {log}=fakeAudio(),s=createDashSound();s.start(true);await Promise.resolve();await Promise.resolve();expect(log.bells.length).toBeGreaterThan(0);expect(log.limiters).toBe(1);
  s.setChannel('ambience',true);s.setChannel('effects',false);const n=log.bells.length;s.start(true);await Promise.resolve();await Promise.resolve();expect(log.bells).toHaveLength(n);expect(log.limiters).toBe(1);
 });
 it('synthesizes bounded loops with silent seams',()=>{for(const a of [makeCrickets(8000,6),makeFrameDrum(8000)]){expect(a.every(v=>Number.isFinite(v)&&Math.abs(v)<1)).toBe(true);expect(Math.abs(a[0])).toBeLessThan(.02);expect(Math.abs(a[a.length-1])).toBeLessThan(.02);expect(a.some(v=>Math.abs(v)>.05)).toBe(true)}});
 it('is optional when Web Audio is missing',()=>{vi.stubGlobal('window',{});vi.stubGlobal('document',{hidden:false});const s=createDashSound();expect(()=>{s.start();s.caught(1);s.passed();s.moved();s.finished();s.setChannel('rhythm',true);s.close()}).not.toThrow()});
});
