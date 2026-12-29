import {mkdirSync,readFileSync,writeFileSync,renameSync,unlinkSync,existsSync,chmodSync,statSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {type Workspace,emptyWorkspace,validateWorkspace} from './model';
export function fileStore(dir:string){
 mkdirSync(dir,{recursive:true,mode:0o700});
 // Refuse symlinks or non-private store path; OS account must be trusted.
 if(lstatSync(dir).isSymbolicLink()||!statSync(dir).isDirectory())throw Error('Invalid private workspace directory');
 if(process.platform!=='win32')chmodSync(dir,0o700);
 const path=join(dir,'workspace.json');
 function load():Workspace{
  if(!existsSync(path))return emptyWorkspace();
  const s=lstatSync(path);if(s.isSymbolicLink()||!s.isFile()||s.size>65536)throw Error('Invalid workspace file');
  if(process.platform!=='win32')chmodSync(path,0o600);
  const w=validateWorkspace(JSON.parse(readFileSync(path,'utf8')));if(!w)throw Error('Invalid workspace data');return w;
 }
 function save(data:Workspace){
  const w=validateWorkspace(data);if(!w)throw Error('Invalid workspace data');
  const tmp=join(dir,'workspace-'+randomBytes(8).toString('hex')+'.tmp');
  try{writeFileSync(tmp,JSON.stringify(w,null,2),{mode:0o600,flag:'wx'});renameSync(tmp,path)}finally{if(existsSync(tmp))unlinkSync(tmp)}
 }
 return {load,save};
}
export type Store=ReturnType<typeof fileStore>;
