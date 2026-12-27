// Generate a local, zero-network review alongside the standalone game.
// Source screenshots are the unedited canvas frames from the browser tests.
import {readFileSync,statSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {districts} from '../ride-starts.js';
import {photoNames,gardenNames,landmarkGroups} from '../photo-views.js';

const dir=resolve(process.argv[2]||'dist/views');
const photos=[['Photo views','照片取景',{...photoNames,...gardenNames}],...landmarkGroups];
const sections=photos.map(([en,zh,views])=>{
  const rows=Object.entries(views).map(([hash,[name,label]])=>[hash.slice(1),name,label]);
  return [en,zh,rows,'photos/'];
}).concat(districts);
for(const [,,rows,prefix=''] of sections)for(const [id] of rows){
  for(const q of ['compact','full'])for(const suffix of ['','-night']){
    const path=join(dir,prefix,q+'-'+id+suffix+'.png');
    if(statSync(path).size<1024)throw new Error('Empty render '+path);
  }
}
const html=readFileSync(new URL('./street-gallery.html',import.meta.url),'utf8');
writeFileSync(join(dir,'index.html'),html.replace('/*VIEWS*/',JSON.stringify(sections).replace(/</g,'\\u003c')));
console.log(sections.flatMap(s=>s[2]).length,'locations in',join(dir,'index.html'));
