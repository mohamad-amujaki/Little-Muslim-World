import layout from './village-layout.json';
export type Point={x:number;z:number};
export const {bounds,spawn,radius,obstacles,places}=layout;
export type Place=typeof places[number];
export const SPEED=3.25, REACH=1.25;
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export function walkable(p:Point){
 if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||p.x<bounds.minX+radius||p.x>bounds.maxX-radius||p.z<bounds.minZ+radius||p.z>bounds.maxZ-radius)return false;
 return obstacles.every(o=>Math.hypot(Math.max(0,Math.abs(p.x-o.x)-o.hx),Math.max(0,Math.abs(p.z-o.z)-o.hz))>=radius);
}
export function move(p:Point,dir:Point,dt:number):Point{
 let n={...p}; const len=Math.hypot(dir.x,dir.z);
 if(!Number.isFinite(len)||!Number.isFinite(dt)||len===0||dt<=0)return n;
 const dist=SPEED*Math.min(dt,.12), factor=dist/Math.max(1,len),dx=dir.x*factor,dz=dir.z*factor;
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.075));
 for(let i=0;i<steps;i++){const x={x:n.x+dx/steps,z:n.z};if(walkable(x))n=x;const z={x:n.x,z:n.z+dz/steps};if(walkable(z))n=z;}
 return n;
}
export function clearSegment(a:Point,b:Point){
 const n=Math.max(1,Math.ceil(distance(a,b)/.05));for(let i=0;i<=n;i++)if(!walkable({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}))return false;return true;
}
const step=.35;const grid:Point[]=[];
for(let iz=0;iz<=Math.floor((bounds.maxZ-bounds.minZ)/step);iz++)for(let ix=0;ix<=Math.floor((bounds.maxX-bounds.minX)/step);ix++)grid.push({x:bounds.minX+ix*step,z:bounds.minZ+iz*step});
const nx=Math.floor((bounds.maxX-bounds.minX)/step)+1;const valid=grid.map(walkable);
const adjacent=grid.map((p,i)=>{if(!valid[i])return [];const a:number[]=[];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const x=i%nx+dx,z=Math.floor(i/nx)+dz,j=z*nx+x;if(x>=0&&x<nx&&z>=0&&j<grid.length&&valid[j]&&clearSegment(p,grid[j]))a.push(j)}return a;});
function nearestGrid(p:Point,connected:boolean){let best=-1,d=Infinity;grid.forEach((q,i)=>{if(valid[i]){const k=distance(p,q);if(k<d&&(!connected||clearSegment(p,q))){best=i;d=k}}});return best}
export function findRoute(start:Point,target:Point):Point[]{
 if(!walkable(start)||!Number.isFinite(target.x)||!Number.isFinite(target.z))return [];
 const end=walkable(target)?target:grid[nearestGrid(target,false)];if(!end)return [];
 if(clearSegment(start,end))return [end];
 const from=nearestGrid(start,true),to=nearestGrid(end,true);if(from<0||to<0)return [];
 const open=new Set([from]),g=new Map([[from,0]]),parent=new Map<number,number>(),closed=new Set<number>();
 while(open.size){let curr=-1,best=Infinity;for(const i of open){const f=g.get(i)!+distance(grid[i],grid[to]);if(f<best){best=f;curr=i}}if(curr===to){const path:Point[]=[end];let i=curr;while(i!==from){path.unshift(grid[i]);i=parent.get(i)!}path.unshift(grid[from]);const result:Point[]=[];let last=start,index=0;while(index<path.length){let furthest=path.length-1;while(furthest>index&&!clearSegment(last,path[furthest]))furthest--;if(!clearSegment(last,path[furthest]))return [];last=path[furthest];result.push(last);index=furthest+1}return result}
 open.delete(curr);closed.add(curr);for(const j of adjacent[curr]){if(closed.has(j))continue;const cost=g.get(curr)!+distance(grid[curr],grid[j]);if(cost<(g.get(j)??Infinity)){g.set(j,cost);parent.set(j,curr);open.add(j)}}}
 return [];
}
export function nearestPlace(p:Point):Place|undefined{return [...places].sort((a,b)=>distance(p,a)-distance(p,b)).find(a=>distance(p,a)<=REACH)}
export function follow(p:Point,route:Point[],dt:number):{point:Point;route:Point[]}{
 if(!route.length)return {point:p,route};const d=distance(p,route[0]);if(d<.045)return {point:route[0],route:route.slice(1)};
 const amount=Math.min(d,SPEED*Math.min(Math.max(dt,0),.12));const target={x:p.x+(route[0].x-p.x)*amount/d,z:p.z+(route[0].z-p.z)*amount/d};
 if(!clearSegment(p,target))return {point:p,route:[]};return {point:target,route:amount===d?route.slice(1):route};
}
