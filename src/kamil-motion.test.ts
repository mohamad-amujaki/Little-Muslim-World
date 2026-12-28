import {expect,it} from 'vitest';
import {followHeading} from './kamil-motion';
import {lightProfile} from './lighting';
it('turns along the short arc across the ±pi boundary',()=>{
 const next=followHeading(Math.PI-.04,-Math.PI+.04,.05);
 expect(next).toBeGreaterThan(Math.PI-.04);expect(next).toBeLessThan(Math.PI+.04);
});
it('converges without overshoot and snaps for reduced motion',()=>{
 let yaw=0;for(let i=0;i<60;i++){const n=followHeading(yaw,1,.016);expect(n).toBeGreaterThan(yaw);expect(n).toBeLessThan(1);yaw=n}
 expect(yaw).toBeCloseTo(1,4);expect(followHeading(yaw,-2,.016,true)).toBe(-2);
 expect(followHeading(0,1,50)).toBe(followHeading(0,1,.1));
});
it('gives studio a warm and neutral choice with one bounded shadow frustum',()=>{
 const warm=lightProfile(true),day=lightProfile(true,'daylight'),world=lightProfile(false);
 expect(warm.key).not.toBe(day.key);expect(warm.rim).not.toBe(day.rim);
 expect(warm.shadowExtent).toBeLessThan(world.shadowExtent);
 expect(warm.fillIntensity).toBeGreaterThan(0);expect(world.fillIntensity).toBe(0);
 expect(lightProfile(false,'daylight')).toEqual(world);
});
