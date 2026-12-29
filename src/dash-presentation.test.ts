import {describe,it,expect} from 'vitest';
import {PerspectiveCamera,Vector3} from 'three';
import {adaptiveMaxLevel,adaptiveStep,fitPixelRatio,renderProfile} from './visual';
import {advanceAdaptive,freshAdaptive} from './device-optimization';
import {dashTravel,dashClip,dashLanternZ,dashCamera,dashLanternScale,dashAdvance,dashPace,dashRunIn,dashNearness,DASH_SEGMENT,DASH_CATCH_Z,DASH_GATE_Z,DASH_LANTERN_Y,DASH_HOLD_MS,DASH_RELAXED_MS,DASH_AHEAD} from './dash-presentation';
import {laneAt,rewardDash,rounds} from './game-rules';
describe('V0.10.2 retina policy',()=>{
 it('renders every native pixel of a DPR3 phone scene inside the unchanged pixel budget',()=>{
  const p=renderProfile('auto',390,{coarse:true,height:844});
  expect(p).toMatchObject({tier:'balanced',detail:false,actorDetail:true,shadows:false});
  expect(fitPixelRatio(3,390,320,p.dpr,p.pixelBudget)).toBe(3);
  expect(390*320*9).toBeLessThanOrEqual(p.pixelBudget);
 });
 it('uses spare budget for pinch zoom only before any slowdown',()=>{
  const at=(level:number)=>{const p=renderProfile('auto',390,{coarse:true,height:844,zoom:2,level});return fitPixelRatio(3,368,279,p.dpr,p.pixelBudget,2)};
  expect(at(0)).toBeGreaterThan(3.9);expect(368*279*at(0)**2).toBeLessThanOrEqual(1_650_000);expect(at(1)).toBe(2);
 });
 it('lowers phone resolution in steps before replacing the character model',()=>{
  const at=(level:number)=>renderProfile('auto',390,{coarse:true,level});
  expect([0,1,2,3,9].map(l=>at(l).dpr)).toEqual([3,2,1.5,1.25,1.25]);
  expect([0,1,2,3].map(l=>at(l).actorDetail)).toEqual([true,true,true,false]);
  expect(adaptiveStep(12)).toBe(2);expect(adaptiveStep(24)).toBe(1);
 });
 it('balances at tablet size and does not upsample low-DPR screens',()=>{
  const p=renderProfile('auto',1024,{coarse:true,height:768});
  expect(p.tier).toBe('balanced');
  expect(fitPixelRatio(1,1024,420,p.dpr,p.pixelBudget)).toBe(1);
 });
 it('limits actual backing-store area for a large canvas',()=>{
  const p=renderProfile('detail',1920);
  const dpr=fitPixelRatio(3,1920,1080,p.dpr,p.pixelBudget);
  expect(dpr).toBeLessThan(2.5);expect(1920*1080*dpr*dpr).toBeLessThanOrEqual(p.pixelBudget);
 });
 it('allows higher native detail when a small scene is zoomed, bounded by cap',()=>{
  expect(fitPixelRatio(1.25,360,280,2.5,3_200_000,1.4)).toBe(1.75);
  expect(fitPixelRatio(3,360,280,2,1_650_000,8)).toBe(2);
 });
 it('defends against invalid measurements',()=>{expect(fitPixelRatio(NaN,NaN,0,1.5,1_650_000,NaN)).toBe(1)});
 it('downshifts environment and shadows before actor detail',()=>{
  expect(renderProfile('auto',1440,{level:0})).toMatchObject({tier:'hd',actorDetail:true,shadows:true});
  expect(renderProfile('auto',1440,{level:1})).toMatchObject({tier:'balanced',actorDetail:true,shadows:false});
  expect(renderProfile('auto',1440,{level:2})).toMatchObject({tier:'performance',actorDetail:false,shadows:false});
  expect(adaptiveMaxLevel(390,{coarse:true})).toBe(3);expect(adaptiveMaxLevel(1440)).toBe(2);
 });
 it('explicit modes never follow the adaptive level',()=>{
  expect(renderProfile('detail',390,{coarse:true,level:2}).tier).toBe('ultra');
  expect(renderProfile('eco',1440,{level:0}).tier).toBe('performance');
  expect(renderProfile('illustrated',390,{level:2}).illustrated).toBe(true);
 });
 it('each adaptive stage needs sustained active slow windows',()=>{
  let a=freshAdaptive();for(let i=0;i<5;i++)a=advanceAdaptive(a,22,true);expect(a.eco).toBe(true);
  a=freshAdaptive();for(let i=0;i<4;i++)a=advanceAdaptive(a,22,true);expect(a.eco).toBe(false);
  expect(advanceAdaptive(a,22,false)).toEqual(freshAdaptive());
 });
});
describe('Cinematic Dash visual-only behavior',()=>{
 it('uses authored Run, Share and Cheer clips; relaxed is idle and reduced motion stays static',()=>{
  expect(dashClip('playing',false,Infinity,false)).toBe('Run');
  expect(dashClip('playing',true,Infinity,false)).toBe('Idle');
  expect(dashClip('playing',false,.2,false)).toBe('Run'); // never stands still on a moving road
  expect(dashClip('playing',true,.2,false)).toBe('Share');
  expect(dashClip('playing',true,Infinity,false,true)).toBe('Run');
  expect(dashClip('playing',true,.73,false)).toBe('Idle');
  expect(dashClip('done',false,.2,false)).toBe('Cheer');
  expect(dashClip('done',false,2,false)).toBe('Idle');
  for(const status of ['ready','playing','paused','done'] as const)expect(dashClip(status,false,.1,true)).toBe('Idle');
  expect(dashClip('paused',false,.1,false)).toBe('Idle');
 });
 it('timed scene travel stays continuous across rounds and never rewinds on completion',()=>{
  expect(dashTravel(2,2000,2000,false,'playing')).toBe(dashTravel(3,0,2000,false,'playing'));
  expect(dashTravel(11,0,2000,false,'done')).toBe(12*DASH_SEGMENT);
 });
 it('every lantern starts at the mosque gate and glides evenly to the child',()=>{
  for(const [relaxed,ms] of [[true,DASH_RELAXED_MS],[false,2600],[false,2000]] as const){
   const z=(r:number,e:number)=>dashLanternZ(r,dashTravel(r,e,ms,relaxed,'playing'),relaxed),from=dashRunIn(ms,relaxed);
   expect(from).toBeLessThan(0);expect(z(0,from)).toBeCloseTo(DASH_GATE_Z);
   expect(dashTravel(0,from,ms,relaxed,'playing')).toBeCloseTo(dashTravel(0,0,ms,relaxed,'ready'));
   for(const r of [0,5,11])expect(z(r,ms)).toBeCloseTo(DASH_CATCH_Z);
   const quarter=(ms-from)/4,steps=[1,2,3,4].map(i=>z(0,from+quarter*i)-z(0,from+quarter*(i-1)));
   for(const d of steps)expect(d).toBeCloseTo((DASH_CATCH_Z-DASH_GATE_Z)/4);
   // The street is never empty: the next lantern has left before this one arrives.
   expect(dashLanternZ(1,dashTravel(0,ms,ms,relaxed,'playing'),relaxed)).toBeGreaterThan(DASH_GATE_Z+9);
   // Lanterns mounted beyond the look-ahead would still be dark.
   expect(dashLanternScale(dashLanternZ(DASH_AHEAD+1,dashTravel(0,ms,ms,relaxed,'playing'),relaxed))).toBe(0);
  }
  expect(dashLanternScale(DASH_GATE_Z)).toBe(0);expect(dashLanternScale(-10)).toBe(1);
  expect(dashNearness(DASH_GATE_Z)).toBe(0);expect(dashNearness(DASH_CATCH_Z)).toBe(1);
 });
 it('relaxed lantern eases to rest and waits forever until its lane is chosen',()=>{
  let e=dashRunIn(DASH_RELAXED_MS,true);
  for(let i=0;i<4000;i++){const n=dashAdvance(e,80,DASH_RELAXED_MS,true,false);expect(n).toBeGreaterThanOrEqual(e);e=n}
  expect(e).toBeLessThanOrEqual(DASH_RELAXED_MS-DASH_HOLD_MS);expect(dashPace(e,DASH_RELAXED_MS,true,false)).toBeLessThan(.01);
  let ticks=0;while(e<DASH_RELAXED_MS&&ticks<99){e=dashAdvance(e,80,DASH_RELAXED_MS,true,true);ticks++}
  expect(ticks).toBeLessThanOrEqual(6);
  // Leaving the lane at the last moment never rewinds or completes the round.
  expect(dashAdvance(DASH_RELAXED_MS-100,80,DASH_RELAXED_MS,true,false)).toBe(DASH_RELAXED_MS-100);
  // Timed rounds are unaffected by the lane.
  expect(dashAdvance(1900,80,2000,false,false)).toBe(1980);
 });
 it('waiting lantern stays readable above the child in the same lane',()=>{
  for(const aspect of [.7,1.32,2.4])for(const view of ['trail','close'] as const){
   const cfg=dashCamera(view,aspect),cam=new PerspectiveCamera(cfg.fov,aspect,.1,70);
   cam.position.set(...cfg.position);cam.lookAt(...cfg.target);cam.updateMatrixWorld();
   const y=(h:number,z:number)=>new Vector3(0,h,z).project(cam).y;
   expect(y(DASH_LANTERN_Y,dashLanternZ(0,dashTravel(0,DASH_RELAXED_MS-DASH_HOLD_MS,DASH_RELAXED_MS,true,'playing'),true))).toBeGreaterThan(y(1.85,2.1));
   expect(y(0,2.1)).toBeGreaterThan(-1);
  }
 });
 it('keeps all lane markers horizontally visible in both camera modes at narrow and wide ratios',()=>{
  for(const aspect of [.5,.7,1,1.33,2.2])for(const view of ['trail','close'] as const){
   const cfg=dashCamera(view,aspect),cam=new PerspectiveCamera(cfg.fov,aspect,.1,70);
   cam.position.set(...cfg.position);cam.lookAt(...cfg.target);cam.updateMatrixWorld();
   for(const x of [-2.55,2.55])for(const z of [-16,1.1,2.1]){
    const q=new Vector3(x,1,z).project(cam);expect(Math.abs(q.x)).toBeLessThan(1);expect(Math.abs(q.y)).toBeLessThan(1);
   }
  }
 });
 it('does not change any of the 12 target lanes or reward economy',()=>{
  expect(rounds).toEqual([0,1,-1,0,-1,1,0,1,-1,0,1,-1]);
  expect(laneAt(12)).toBe(0);expect(rewardDash(0)).toBe(5);expect(rewardDash(12)).toBe(17);
 });
});
