// A curated presentation pack only. Stable story/lesson IDs, no authored HTML,
// remote URLs, schedules, hidden activities, rewards or new save fields.
import {QUEST_IDS,type QuestId} from './quests';
import {LESSON_IDS,type LessonId} from './learning';
export const EVENTS=['none','ramadan','kindness'] as const;
export type Spotlight=typeof EVENTS[number];
export type ContentPack={schema:'lmw-curated-content-v1';version:1;event:Spotlight;quest:QuestId;lesson:LessonId};
export const MAX_PACK_BYTES=2048;
export const defaultPack=():ContentPack=>({schema:'lmw-curated-content-v1',version:1,event:'none',quest:'noor',lesson:'first'});
export function validatePack(v:unknown):ContentPack|null{
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).sort().join(',')!=='event,lesson,quest,schema,version')return null;
 const p=v as Record<string,unknown>;
 if(p.schema!=='lmw-curated-content-v1'||p.version!==1||!EVENTS.includes(p.event as Spotlight)||!QUEST_IDS.includes(p.quest as QuestId)||!LESSON_IDS.includes(p.lesson as LessonId))return null;
 return {schema:'lmw-curated-content-v1',version:1,event:p.event as Spotlight,quest:p.quest as QuestId,lesson:p.lesson as LessonId};
}
export function parsePack(text:string):ContentPack|null{
 if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_PACK_BYTES)return null;
 try{return validatePack(JSON.parse(text))}catch{return null}
}
