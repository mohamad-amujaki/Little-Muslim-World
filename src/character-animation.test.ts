import {expect,it} from 'vitest';
import {clipsFor,clipForActor,gazePose,angularDifference,crossfade} from './character-animation';
import {channels,noorPose,humanPose} from './kamil-face';
it('both children share eight authored clips; Noor has five',()=>{
 expect(clipsFor('zayd')).toEqual(clipsFor('maryam'));expect(clipsFor('zayd')).toHaveLength(8);
 expect(clipsFor('noor')).toHaveLength(5);expect(clipForActor('noor','Read')).toBe('Idle');
 for(const clip of clipsFor('zayd'))expect(crossfade(clip,'zayd')).toBeGreaterThan(0);
});
it('Noor has seven independent expressions and stable reduced motion',()=>{
 for(const form of channels){const w=noorPose(2,form,'Cheer',false);expect(w[form]).toBe(1);expect(Object.values(w).reduce((a,b)=>a+b)).toBe(1)}
 expect(noorPose(1,'Auto','Idle',true)).toEqual(noorPose(9,'Auto','Hop',true));
 expect(noorPose(1,'Auto','Idle',false)).not.toEqual(humanPose('zayd',1,'Auto','Idle',false));
});
it('gaze cannot run beyond limits, respects closed eyes and uses the shortest arc',()=>{
 const pose=humanPose('zayd',3,'Neutral','Idle',false);
 expect(gazePose(pose,99).LookRight).toBe(.78);expect(gazePose(pose,-99).LookLeft).toBe(.78);
 expect(gazePose({...pose,Blink:1},.4).LookRight).toBe(0);
 expect(gazePose(pose,NaN)).toBe(pose);
 expect(angularDifference(-Math.PI+.1,Math.PI-.1)).toBeCloseTo(.2);
});
