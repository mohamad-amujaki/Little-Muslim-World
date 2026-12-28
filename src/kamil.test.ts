import {describe,it,expect} from 'vitest';
import {studioView,KAMIL_WAVE_TIME,ASSETS,ACTOR_NAMES} from './rig';
describe('Kamil studio review',()=>{
 it('uses the legacy asset URLs in both modes',()=>{
  expect(ACTOR_NAMES.zayd).toBe('Kamil');
  expect(ASSETS.zayd).toEqual({detail:'/models/zayd-detail.glb',eco:'/models/zayd-eco.glb'});
 });
 it('frames the palm and face in a still at 24 fps',()=>{
  const {offset,still,framing}=studioView('zayd',true);
  expect(KAMIL_WAVE_TIME*24).toBe(31);expect(still).toBe(true);
  for(const y of [1.18,1.7])expect(Math.abs(y+offset[1]-.8)).toBeLessThan(framing[1]/2);
  for(const x of [-.56,.32])expect(Math.abs(x+offset[0])).toBeLessThan(framing[0]/2);
 });
 it('restores a full length studio view',()=>{
  expect(studioView('zayd',false).offset).toEqual([0,0,0]);
  expect(studioView('zayd',false).still).toBe(false);
 });
 it('never puts Maryam or Noor in a Kamil-specific pose',()=>{
  for(const a of ['maryam','noor'] as const)expect(studioView(a,true)).toEqual(studioView(a,false));
 });
});
