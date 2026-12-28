import {expect,it} from 'vitest';
import {humanPose,channels} from './kamil-face';
import {isHuman,studioView,ASSETS} from './rig';
it('keeps stable Maryam identity and gives both children the same camera controls',()=>{
 expect(ASSETS.maryam).toEqual({detail:'/models/maryam-detail.glb',eco:'/models/maryam-eco.glb'});
 expect(isHuman('maryam')).toBe(true);expect(isHuman('noor')).toBe(false);
 for(const inspect of [false,true])for(const portrait of [false,true])expect(studioView('maryam',inspect,portrait)).toEqual(studioView('zayd',inspect,portrait));
});
it('Maryam has independent automatic expression timing and every manual channel',()=>{
 expect(humanPose('maryam',.5,'Auto','Idle',false)).not.toEqual(humanPose('zayd',.5,'Auto','Idle',false));
 for(const e of channels){const p=humanPose('maryam',4,e,'Wave',false);expect(p[e]).toBe(1);expect(Object.values(p).reduce((a,b)=>a+b)).toBe(1)}
});
it('Maryam reduced motion stays at a stable smile when walking or idle',()=>{
 expect(humanPose('maryam',1,'Auto','Walk',true)).toEqual(humanPose('maryam',9,'Auto','Idle',true));
});
