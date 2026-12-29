import {dashboard} from '../admin/view';
import {sampleWorkspace} from '../admin/model';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('preview',{recursive:true});
await writeFile('preview/Little-Muslim-World-Creator-Studio-Cloud-v0.10.3.html',dashboard(sampleWorkspace(),{sample:true,cloud:true}));
console.log('Generated fictional read-only Creator Studio Cloud preview (no auth, data, mutation or deployment).');
