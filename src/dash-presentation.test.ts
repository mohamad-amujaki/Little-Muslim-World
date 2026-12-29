import {describe,it,expect} from 'vitest';
import {PerspectiveCamera,Vector3} from 'three';
import {adaptiveMaxLevel,fitPixelRatio,renderProfile} from './visual';
import {advanceAdaptive,freshAdaptive} from './device-optimization';
import {dashTravel,dashClip,dashLanternZ,dashCamera,DASH_SEGMENT} from './dash-presentation';
import {laneAt,rewardDash,rounds} from './game-rules';
describe('V0.10.2 retina policy',()=>{
 it('retains native CSS pixel detail on a DPR3 phone within the balanced cap',()=>{
  const p=renderProfile('auto',390,{coarse:true,height:844});
  expect(p).toMatchObject({tier:'balanced',detail:false,actorDetail:true,shadows:false});
  expect(fitPixelRatio(3,390,320,p.dpr,p.pixelBudget)).toBe(1.5);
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
  expect(adaptiveMaxLevel(390,{coarse:true})).toBe(1);expect(adaptiveMaxLevel(1440)).toBe(2);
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
  expect(dashClip('playing',false,.2,false)).toBe('Share');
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
 it('relaxed mode uses fixed visual position until a scored choice',()=>{
  expect(dashTravel(2,2000,2000,true,'playing')).toBe(2*DASH_SEGMENT);
  expect(dashLanternZ(0,2000,true)).toBe(dashLanternZ(2000,2000,true));
  expect(dashLanternZ(5000,2000,false)).toBeCloseTo(1.1);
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
