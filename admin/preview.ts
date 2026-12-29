import {mkdirSync,writeFileSync} from 'node:fs';
import {readFileSync} from 'node:fs';
import {dashboard} from './view';
import {sampleWorkspace} from './model';
mkdirSync('preview',{recursive:true});
const version=JSON.parse(readFileSync('package.json','utf8')).version;
writeFileSync('preview/Little-Muslim-World-Creator-Studio-Pro-v'+version+'.html',dashboard(sampleWorkspace(),{lang:'id',sample:true}));
