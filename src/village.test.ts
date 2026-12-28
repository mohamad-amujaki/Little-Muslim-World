import {describe,expect,it} from 'vitest';
import {advanceVillageClock,dayMood,villageMood,initialActivities,sites,nearSite,interactSite,lightsOn,lightGlow,waterLevel} from './village-mood';
import {advancePatrol,patrolAt} from './village-patrol';
import {walkable,clearSegment,findRoute,spawn,distance} from './navigation';
import {makeAmbienceSample} from './village-ambience';
describe('village atmosphere',()=>{
 it('defaults to daylight',()=>expect(villageMood('day')).toEqual(dayMood));
 it('provides readable night light and warm sunset',()=>{expect(villageMood('night').ambient).toBeGreaterThan(.4);expect(villageMood('night').night).toBe(1);expect(villageMood('golden').night).toBeGreaterThan(0)});
 it('matches each manual mood at cycle keyframes',()=>{for(const [t,m] of [[0,'day'],[60,'golden'],[120,'night'],[180,'day']] as const)expect(villageMood('auto',t)).toEqual(villageMood(m))});
 it('has a continuous auto cycle',()=>{for(const t of [60,120,180])expect(Math.abs(villageMood('auto',t-.001).night-villageMood('auto',t+.001).night)).toBeLessThan(.001)});
 it('freezes cycle during modal or reduced motion',()=>{expect(advanceVillageClock(34,.3,false,false)).toBe(34);expect(advanceVillageClock(34,.3,true,true)).toBe(34)});
 it('caps resume delta and wraps',()=>expect(advanceVillageClock(179.75,40,true,false)).toBe(.25));
 it('handles nonfinite input',()=>{expect(villageMood('auto',NaN)).toEqual(dayMood);expect(advanceVillageClock(15,Infinity,true,false)).toBe(15)});
});
describe('village activities',()=>{
 for(const id of ['fountain','garden','lights'] as const){
  it(id+' has a reachable interaction point',()=>{expect(walkable(sites[id])).toBe(true);expect(findRoute(spawn,sites[id]).at(-1)).toEqual(sites[id]);expect(nearSite(id,sites[id])).toBe(true)});
  it(id+' cannot be triggered remotely or when blocked',()=>{const v=initialActivities();expect(interactSite(v,id,{x:0,z:5.5},0)).toBe(v);expect(interactSite(v,id,sites[id],0,false)).toBe(v)});
 }
 it('toggles fountain',()=>{const v=initialActivities();const n=interactSite(v,'fountain',sites.fountain,0);expect(n.fountain).toBe(false);expect(interactSite(n,'fountain',sites.fountain,0)).toEqual(v)});
 it('waters flowers exactly once with no reward data',()=>{const n=interactSite(initialActivities(),'garden',sites.garden,0);expect(n.watered).toBe(true);expect(interactSite(n,'garden',sites.garden,0)).toBe(n);expect(Object.keys(n)).toEqual(['fountain','watered','lights'])});
 it('lights auto at night and allow manual override',()=>{const v=initialActivities();expect(lightsOn(v,0)).toBe(false);expect(lightsOn(v,1)).toBe(true);const off=interactSite(v,'lights',sites.lights,1);expect(lightsOn(off,1)).toBe(false);const on=interactSite(off,'lights',sites.lights,0);expect(lightsOn(on,0)).toBe(true);expect(lightGlow(on,dayMood)).toBeGreaterThan(lightGlow(off,villageMood('night')))});
 it('limits water volume by distance and flow',()=>{expect(waterLevel({x:0,z:0})).toBe(1);expect(waterLevel({x:7,z:0})).toBe(0);expect(waterLevel({x:0,z:0},false)).toBe(0);expect(waterLevel({x:3.5,z:0})).toBe(.5)});
});
describe('local friend patrol',()=>{
 it('loops at anchor with collision-free transitions',()=>{let last=patrolAt(0).point;for(let t=0;t<=12;t+=.05){const p=patrolAt(t).point;expect(walkable(p)).toBe(true);expect(clearSegment(last,p)).toBe(true);expect(distance(p,patrolAt(0).point)).toBeLessThan(.8);last=p}expect(patrolAt(12)).toEqual(patrolAt(0))});
 it('pauses near player, modal and reduced motion',()=>{expect(advancePatrol(2,.1,patrolAt(0).point,true,false)).toBe(2);expect(advancePatrol(2,.1,spawn,false,false)).toBe(2);expect(advancePatrol(2,.1,spawn,true,true)).toBe(2)});
 it('moves with capped delta',()=>expect(advancePatrol(0,5,spawn,true,false)).toBe(.12));
});
describe('procedural ambience',()=>{
 for(const kind of ['wind','water','birds'] as const)it(kind+' is deterministic, bounded, silent at loop boundaries',()=>{const a=makeAmbienceSample(kind,8000,kind==='birds'?12:3);expect(a).toEqual(makeAmbienceSample(kind,8000,kind==='birds'?12:3));expect(a[0]).toBe(0);expect(Math.abs(a.at(-1)!)).toBe(0);expect(a.some(v=>Math.abs(v)>.01)).toBe(true);expect(a.every(v=>Number.isFinite(v)&&Math.abs(v)<=1)).toBe(true)});
});
