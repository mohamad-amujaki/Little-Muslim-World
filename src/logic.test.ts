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
