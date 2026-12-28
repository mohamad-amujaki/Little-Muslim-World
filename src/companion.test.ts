import {describe,it,expect} from 'vitest';
import {createCompanion,stepCompanion,NOOR_HOME,greetCompanion,suggestStory,companionVisualChanged,toward} from './companion';
import {distance,findRoute,follow,walkable,places,spawn,clearSegment,type Point} from './navigation';
import {emptyQuests,questById,QUEST_IDS} from './quests';
describe('Noor companion',()=>{
 it('starts at the canonical home and can rest without moving or changing saves',()=>{
  const s=createCompanion(false);expect(s.point).toEqual(NOOR_HOME);expect(s.mode).toBe('home');
  expect(stepCompanion(s,{point:spawn,facing:0,moving:true},.1)).toBe(s);
  expect(greetCompanion(s)).toBe(s);
 });
 it('honours pause/reduced active-time and invalid elapsed time',()=>{
  const s=greetCompanion(createCompanion());const player={point:spawn,facing:0,moving:false};
  expect(stepCompanion(s,player,10,false)).toBe(s);expect(stepCompanion(s,player,NaN)).toBe(s);
  expect(stepCompanion(s,player,10)).toEqual(stepCompanion(s,player,.12))
 });
 it('greets only nearby and expires without adding rewards',()=>{
  let s=greetCompanion(createCompanion());const player={point:{x:0,z:4.35},facing:0,moving:false};
  s=stepCompanion(s,player,.1);expect(s.mode).toBe('greet');
  for(let i=0;i<30;i++)s=stepCompanion(s,player,.1);
  expect(s.mode).toBe('wait');expect(s.greeting).toBe(0);expect(s.point).toEqual(NOOR_HOME);
 });
 it('follows all village destinations using shared collision and waits nearby',()=>{
  let c=createCompanion(),p:Point={...spawn},facing=Math.PI;
  for(const place of places){
   let route=findRoute(p,place);
   for(let i=0;i<2400&&(route.length||distance(c.point,p)>1.82);i++){
    const prev=p;const next=follow(p,route,.05);p=next.point;route=next.route;
    const moving=distance(prev,p)>.001;facing=toward(prev,p,facing);
    const old=c;c=stepCompanion(c,{point:p,facing,moving},.05);
    expect(walkable(c.point)).toBe(true);expect(clearSegment(old.point,c.point)).toBe(true);
   }
   expect(distance(c.point,p),place.id).toBeLessThanOrEqual(1.83);
   expect(distance(p,place),place.id).toBeLessThan(.08);
  }
 });
 it('updates visuals only for meaningful changes',()=>{
  const s=createCompanion();expect(companionVisualChanged(s,{...s,cooldown:.3})).toBe(false);
  expect(companionVisualChanged(s,greetCompanion(s))).toBe(true);
  expect(companionVisualChanged(s,{...s,point:{x:s.point.x+.01,z:s.point.z}})).toBe(true);
 });
 it('suggests only curated unfinished stories and never mutates the passport',()=>{
  const s=emptyQuests();expect(suggestStory(s)).toBe('noor');expect(s).toEqual(emptyQuests());
  s.steps.noor=questById('noor').scenes.length;expect(suggestStory(s)).toBe('friend');
  for(const id of QUEST_IDS)s.steps[id]=questById(id).scenes.length;
  expect(suggestStory(s)).toBe(null);
 });
});
