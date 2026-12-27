import {describe,it,expect} from 'vitest';
import {validateSave,fresh} from './state';
import {recipe,laneAt,rewardDash,rounds} from './games';
describe('safe guest persistence',()=>{
 it('recovers invalid versions and null',()=>{expect(validateSave(null)).toEqual(fresh);expect(validateSave({version:2,stars:999})).toEqual(fresh)});
 it('clamps invalid values and removes duplicate activities',()=>{expect(validateSave({version:1,stars:-2,decorations:9,completed:['dash','dash','bad'],lang:'bad'})).toMatchObject({stars:0,decorations:5,completed:['dash'],lang:'en'})});
 it('retains supported saved choices',()=>expect(validateSave({...fresh,stars:12,age:'8-12',lang:'id',motion:true})).toMatchObject({stars:12,age:'8-12',lang:'id',motion:true}));
});
describe('learning game logic',()=>{
 it('uses valid runner lanes',()=>expect(rounds.every((_,i)=>[-1,0,1].includes(laneAt(i)))).toBe(true));
 it('awards a gentle minimum without negative penalties',()=>{expect(rewardDash(-5)).toBe(5);expect(rewardDash(12)).toBe(17)});
 it('uses age-specific deterministic recipes',()=>{expect(recipe('5-7')).toHaveLength(4);expect(recipe('8-12')).toHaveLength(7);expect(recipe('5-7').slice(0,2)).toEqual(['dates','dates'])});
});

import {clampLane,swipeDirection,renderProfile} from './visual';
import {useGame} from './state';
import {nextIngredientStep} from './games';
describe('prototype 0.2 enhancements',()=>{
 it('migrates old guest saves with new defaults without losing stars',()=>expect(validateSave({version:1,stars:19,completed:['chef'],decorations:2,lang:'id'})).toMatchObject({stars:19,completed:['chef'],decorations:2,lang:'id',avatar:'zayd',quality:'auto'}));
 it('persists validated avatar and quality, rejecting unknown preferences',()=>{
  expect(validateSave({...fresh,avatar:'maryam',quality:'eco'})).toMatchObject({avatar:'maryam',quality:'eco'});
  expect(validateSave({...fresh,avatar:'other',quality:'high'})).toMatchObject({avatar:'zayd',quality:'auto'});
 });
 it('chooses eco rendering on narrow screens, detail on wider screens',()=>{
  expect(renderProfile('auto',390)).toMatchObject({dpr:1,shadows:false});
  expect(renderProfile('auto',1024)).toMatchObject({dpr:1.5,shadows:true});
  expect(renderProfile('eco',1920).shadows).toBe(false);
  expect(renderProfile('detail',390).shadows).toBe(true);
  expect(renderProfile('illustrated',390).illustrated).toBe(true);
 });
 it('bounds lane input and ignores vertical scrolling',()=>{
  expect([-8,0,9].map(clampLane)).toEqual([-1,0,1]);
  expect(swipeDirection(-40,5)).toBe(-1);
  expect(swipeDirection(45,12)).toBe(1);
  expect(swipeDirection(20,60)).toBe(0);
  expect(swipeDirection(6,1)).toBe(0);
 });
 it('accepts only the next recipe ingredient and never overruns',()=>{
  const plan=recipe('5-7');
  expect(nextIngredientStep(plan,0,'banana')).toBe(0);
  expect(nextIngredientStep(plan,0,'dates')).toBe(1);
  expect(nextIngredientStep(plan,3,'banana')).toBe(4);
  expect(nextIngredientStep(plan,4,'banana')).toBe(4);
 });
 it('atomically charges or refunds garden lanterns without negative stars',()=>{
  const store=useGame.getState();store.reset();store.decorate();expect(useGame.getState().decorations).toBe(0);
  store.reward('chef',15);for(let i=0;i<9;i++)store.decorate();
  expect(useGame.getState()).toMatchObject({stars:0,decorations:3});
  for(let i=0;i<9;i++)store.decorate(true);
  expect(useGame.getState()).toMatchObject({stars:15,decorations:0});store.reset();
 });
 it('caps decoration at five and preserves unused stars',()=>{
  const store=useGame.getState();store.reset();store.reward('chef',100);
  for(let i=0;i<8;i++)store.decorate();
  expect(useGame.getState()).toMatchObject({stars:75,decorations:5});store.reset();
 });
});

import {ASSETS,animationStep,clipFor,faceWeights,lodFor} from './rig';
describe('v0.3 premium rig controls',()=>{
 it('maps each actor and profile to a distinct valid GLB',()=>{
  const urls=Object.values(ASSETS).flatMap(x=>Object.values(x));expect(new Set(urls).size).toBe(6);expect(urls.every(x=>x.endsWith('.glb'))).toBe(true);
  expect(lodFor(false)).toBe('eco');expect(lodFor(true)).toBe('detail');
 });
 it('selects walk, wave and idle deterministically',()=>{expect(clipFor(true,true)).toBe('Walk');expect(clipFor(false,true)).toBe('Wave');expect(clipFor(false,false)).toBe('Idle')});
 it('blinks automatically and keeps reduced motion static',()=>{
  expect(faceWeights(3.75).Blink).toBe(1);expect(faceWeights(1).Blink).toBe(0);
  expect(faceWeights(3.75,'Auto',true)).toEqual(faceWeights(1,'Auto',true));
 });
 it('sets facial targets exclusively for manual expressions',()=>{
  expect(faceWeights(5,'Surprise')).toEqual({Blink:0,Smile:0,Surprise:1});
  expect(faceWeights(2,'Blink',true)).toEqual({Blink:1,Smile:0,Surprise:0});
  expect(faceWeights(2,'Neutral')).toEqual({Blink:0,Smile:0,Surprise:0});
 });
 it('throttles Eco mixer updates, retains remainder, caps hidden-tab catch-up',()=>{
  expect(animationStep(0,.016,false)).toEqual({step:0,remaining:.016});
  expect(animationStep(.032,.016,false).step).toBeCloseTo(.048);
  expect(animationStep(0,.016,true).step).toBe(.016);
  expect(animationStep(0,6,true).step).toBe(.1);
 });
});
