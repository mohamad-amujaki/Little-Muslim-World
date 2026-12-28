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
 it('gives Maryam both human poses while Noor remains separate',()=>{
  expect(studioView('maryam',true)).toEqual(studioView('zayd',true));
  expect(studioView('noor',true)).toEqual(studioView('noor',false));
 });
});

import {channels,kamilPose} from './kamil-face';
describe('Kamil v0.9.3 expression controls',()=>{
 it('has temporal cues for blinks, gaze, a questioning brow and laughter',()=>{
  const pose=(t:number)=>kamilPose(t,'Auto','Idle',false);
  expect(pose(.84).LookLeft).toBeGreaterThan(.6);
  expect(pose(.99).BrowLift).toBeGreaterThan(.5);
  expect(pose(2.29).Blink).toBeGreaterThan(.8);
  expect(pose(4.78).LookRight).toBeGreaterThan(.6);
  expect(pose(7.8).Laugh).toBeGreaterThan(.6);
  expect(pose(10.8)).toEqual(pose(0));
 });
 it('never drives the eyes in opposite directions or overdrives the mouth',()=>{
  for(const clip of ['Idle','Walk','Wave'] as const)for(let i=0;i<=540;i++){
   const w=kamilPose(i/50,'Auto',clip,false);
   if(w.LookLeft*w.LookRight!==0||w.Laugh+w.Smile>1||Object.values(w).some(x=>!Number.isFinite(x)||x<0||x>1))throw Error(clip+' at '+i);
  }
 });
 it('manual controls clear all other targets even in reduced motion',()=>{
  for(const name of channels){
   const w=kamilPose(3,name,'Wave',true);
   expect(w[name]).toBe(1);
   expect(Object.values(w).reduce((a,b)=>a+b)).toBe(1);
  }
  expect(Object.values(kamilPose(7,'Neutral','Idle',false)).every(x=>!x)).toBe(true);
 });
 it('keeps the automatic pose stable for reduced motion',()=>{
  expect(kamilPose(.84,'Auto','Idle',true)).toEqual(kamilPose(7.8,'Auto','Wave',true));
 });
 it('frames the peci to the chin at portrait zoom, preserving the other friends',()=>{
  const view=studioView('zayd',false,true);
  for(const y of [1.31,1.68])expect(Math.abs(y+view.offset[1]-.8)).toBeLessThan(view.framing[1]/2);
  expect(studioView('maryam',false,true)).toEqual(view);
  expect(studioView('noor',false,true)).toEqual(studioView('noor',false));
 });
});
