import {emptyWorkspace,validateWorkspace,type Workspace} from '../admin/model';
export type Statement={bind(...values:(string|number)[]):Statement;first<T>():Promise<T|null>;run():Promise<{success:boolean;meta:{changes?:number}}>};
export type D1={prepare(sql:string):Statement};
const MAX=65536;
export const SELECT='SELECT revision, payload FROM founder_workspace WHERE id = 1';
export const INSERT='INSERT INTO founder_workspace (id, revision, payload) VALUES (1, ?, ?) ON CONFLICT(id) DO NOTHING';
export const UPDATE='UPDATE founder_workspace SET revision = ?, payload = ? WHERE id = 1 AND revision = ?';
export type Snapshot={workspace:Workspace;exists:boolean};
function clean(raw:unknown):Workspace{const w=validateWorkspace(raw);if(!w)throw Error('Invalid workspace');return w}
export function d1Store(db:D1){
 async function load():Promise<Snapshot>{
  const row=await db.prepare(SELECT).first<{revision:number;payload:string}>();
  if(row===null)return {workspace:emptyWorkspace(),exists:false};
  if(typeof row.payload!=='string'||new TextEncoder().encode(row.payload).length>MAX)throw Error('Invalid workspace');
  const workspace=clean(JSON.parse(row.payload));
  if(workspace.revision!==row.revision)throw Error('Invalid workspace revision');
  return {workspace,exists:true};
 }
 async function save(before:Snapshot,data:Workspace):Promise<boolean>{
  const w=clean(data),expected=before.workspace.revision;
  if(w.revision!==expected+1||(!before.exists&&expected!==0))throw Error('Invalid revision');
  const payload=JSON.stringify(w);if(new TextEncoder().encode(payload).length>MAX)throw Error('Workspace too large');
  const result=before.exists?await db.prepare(UPDATE).bind(w.revision,payload,expected).run():await db.prepare(INSERT).bind(w.revision,payload).run();
  if(!result.success||![0,1].includes(result.meta.changes??-1))throw Error('Workspace save unavailable');
  return result.meta.changes===1;
 }
 return {load,save};
}
