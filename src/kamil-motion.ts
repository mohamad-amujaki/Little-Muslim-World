// Shortest-arc facing blend for the exploration avatar. No change to route,
// collision, movement speed or save state. Cap elapsed time after hidden tabs.
export function followHeading(current:number,target:number,dt:number,snap=false):number{
 if(snap)return target;
 const difference=Math.atan2(Math.sin(target-current),Math.cos(target-current));
 return current+difference*(1-Math.exp(-Math.min(.1,Math.max(0,dt))*13));
}
