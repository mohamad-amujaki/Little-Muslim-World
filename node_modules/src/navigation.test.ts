import {describe,it,expect} from 'vitest';
import {bounds,spawn,places,obstacles,radius,distance,walkable,move,clearSegment,findRoute,nearestPlace,follow,SPEED} from './navigation';
describe('village navigation',()=>{
 it('has valid spawn and all seven destinations',()=>{expect(walkable(spawn)).toBe(true);expect(places).toHaveLength(7);for(const p of places)expect(walkable(p),p.id).toBe(true)});
 it('blocks all obstacle interiors',()=>{for(const p of obstacles)expect(walkable(p),p.id).toBe(false)});
 it('checks circular corners and world edges',()=>{expect(walkable({x:bounds.maxX-radius+.01,z:0})).toBe(false);expect(walkable({x:1.35,z:1.35})).toBe(true);expect(walkable({x:1.22,z:1.22})).toBe(false)});
 it('normalizes diagonal input',()=>{expect(distance(spawn,move(spawn,{x:1,z:1},.1))).toBeCloseTo(SPEED*.1)});
 it('caps huge suspended-frame delta',()=>{expect(distance(spawn,move(spawn,{x:0,z:-1},10))).toBeLessThanOrEqual(SPEED*.12+.0001)});
 it('slides without entering footprint',()=>{let p={x:1.5,z:0};for(let i=0;i<15;i++){p=move(p,{x:-1,z:1},.1);expect(walkable(p)).toBe(true)}expect(p.z).toBeGreaterThan(1.5)});
 it('cannot walk through fountain or leave island',()=>{for(const dir of [{x:0,z:-1},{x:1,z:1}]){let p=spawn;for(let i=0;i<100;i++){p=move(p,dir,.1);expect(walkable(p)).toBe(true)}if(dir.z===-1)expect(p.z).toBeGreaterThan(1.4)}});
 it('finds safe paths to all landmarks',()=>{for(const p of places){const route=findRoute(spawn,p);expect(route.length,p.id).toBeGreaterThan(0);let prior=spawn;for(const q of route){expect(clearSegment(prior,q),p.id).toBe(true);prior=q}expect(distance(prior,p)).toBeLessThan(.001)}});
 it('routes around fountain rather than cutting through',()=>{const end={x:0,z:-2.5};expect(clearSegment(spawn,end)).toBe(false);expect(findRoute(spawn,end).length).toBeGreaterThan(1)});
 it('snaps obstacle clicks to a safe destination',()=>{const route=findRoute(spawn,{x:0,z:0});expect(route.length).toBeGreaterThan(0);expect(walkable(route.at(-1)!)).toBe(true)});
 it('safely handles malformed input',()=>{expect(findRoute(spawn,{x:NaN,z:0})).toEqual([]);expect(move(spawn,{x:Infinity,z:0},.1)).toEqual(spawn)});
 it('only offers talk within interaction range',()=>{expect(nearestPlace(spawn)).toBeUndefined();expect(nearestPlace(places[0])?.id).toBe('noor')});
 it('follows collision-free paths to each landmark',()=>{for(const target of places){let p=spawn,route=findRoute(p,target);for(let n=0;route.length&&n<500;n++){const step=follow(p,route,.05);p=step.point;route=step.route;expect(walkable(p)).toBe(true)}expect(route).toHaveLength(0);expect(distance(p,target)).toBeLessThan(.05)}});
});
