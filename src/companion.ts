import {clearSegment,distance,findRoute,follow,places,walkable,type Point} from './navigation';
import {finished,QUEST_IDS,type QuestId,type QuestSave} from './quests';

const noorPlace=places.find(p=>p.id==='noor')!;
export const NOOR_HOME:Readonly<Point>=Object.freeze({x:noorPlace.x,z:noorPlace.z});
export type CompanionMode='follow'|'wait'|'greet'|'home';
export type Companion={point:Point;route:Point[];facing:number;mode:CompanionMode;enabled:boolean;cooldown:number;greeting:number};
export type CompanionPlayer={point:Point;facing:number;moving:boolean};
export function createCompanion(enabled=true):Companion{return {point:{...NOOR_HOME},route:[],facing:0,mode:enabled?'wait':'home',enabled,cooldown:0,greeting:0}}
export function greetCompanion(s:Companion):Companion{return s.enabled?{...s,route:[],mode:'greet',greeting:2.5,cooldown:0}:s}
export function toward(from:Point,to:Point,fallback=0){return distance(from,to)<.015?fallback:Math.atan2(to.x-from.x,to.z-from.z)}
// Optional guide, no save changes. Fixed deterministic choices, no personal information.
export function suggestStory(save:QuestSave):QuestId|null{return QUEST_IDS.find(id=>!finished(save,id))??null}
function destination(player:CompanionPlayer,from:Point):Point|null{
 const angles=[Math.PI*.75,-Math.PI*.75,Math.PI,.5*Math.PI,-.5*Math.PI,0];
 const targets=angles.map(a=>({x:player.point.x+1.28*Math.sin(player.facing+a),z:player.point.z+1.28*Math.cos(player.facing+a)})).filter(p=>walkable(p)&&clearSegment(p,player.point));
 return targets.sort((a,b)=>distance(a,from)-distance(b,from))[0]??null;
}
export function stepCompanion(s:Companion,player:CompanionPlayer,delta:number,active=true):Companion{
 if(!s.enabled||!active||!Number.isFinite(delta)||delta<=0)return s;
 const dt=Math.min(delta,.12);let {point,route,facing}=s;
 let cooldown=Math.max(0,s.cooldown-dt);
 const d=distance(point,player.point);
 const greeting=Math.max(0,s.greeting-dt);
 // Greeting pauses movement only when the player is close. Never blocks player input.
 if(greeting>0&&d<2.35&&clearSegment(point,player.point))return {...s,route:[],facing:toward(point,player.point,facing),mode:'greet',greeting,cooldown};
 const need=d>1.82||(!clearSegment(point,player.point)&&d>1.05);
 if(!need)return {...s,route:[],mode:'wait',facing:toward(point,player.point,facing),cooldown,greeting:0};
 // Re-plan at most twice/second. Guide uses exactly the player collision and route logic.
 if(cooldown===0){
  const target=destination(player,point);
  route=target?findRoute(point,target):[];cooldown=.50;
 }
 if(route.length){
  const next=follow(point,route,dt);
  // Don't intentionally step onto the child; the companion never collides with gameplay.
  if(distance(next.point,player.point)>=.78||distance(next.point,player.point)>d){
   facing=toward(point,next.point,facing);point=next.point;route=next.route;
  }else route=[];
 }
 return {point,route,facing,mode:route.length?'follow':'wait',enabled:true,cooldown,greeting:0};
}
export function companionVisualChanged(a:Companion,b:Companion){
 return a.mode!==b.mode||a.enabled!==b.enabled||distance(a.point,b.point)>.001||Math.abs(a.facing-b.facing)>.01;
}
