export const rounds=[0,1,-1,0,-1,1,0,1,-1,0,1,-1];
export function laneAt(round:number){return rounds[round%rounds.length]}
export function rewardDash(found:number){return 5+Math.max(0,Math.min(rounds.length,found))}
export const ingredients=[{id:'dates',en:'Dates',idn:'Kurma',emoji:'🟤',color:'#a95d36'},{id:'apple',en:'Apple',idn:'Apel',emoji:'🍎',color:'#dd7155'},{id:'banana',en:'Banana',idn:'Pisang',emoji:'🍌',color:'#f4cb64'},{id:'grape',en:'Grapes',idn:'Anggur',emoji:'🍇',color:'#9e88c3'}] as const;
export type Ingredient=typeof ingredients[number]['id'];
