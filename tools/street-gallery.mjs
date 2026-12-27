// Generate a local, zero-network review alongside the standalone game.
// Source screenshots are the unedited canvas frames from the browser tests.
import {readFileSync,statSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {districts} from '../ride-starts.js';
import {photoNames,gardenNames,northViews} from '../photo-views.js';

const dir=resolve(process.argv[2]||'dist/views');
const photos=Object.entries({...photoNames,...gardenNames}).map(([hash,names])=>[hash.slice(1),...names]);
const north=Object.entries(northViews).map(([hash,[en,zh]])=>[hash.slice(1),en,zh]);
const sections=[['Photo views','照片取景',photos],['Northern landmarks','北区地标',north],...districts];
for(const [i,[,,rows]] of sections.entries())for(const [id] of rows){
  for(const q of ['compact','full'])for(const suffix of ['','-night']){
    const path=join(dir,i<2?'photos':'',q+'-'+id+suffix+'.png');
    if(statSync(path).size<1024)throw new Error('Empty render '+path);
  }
}
const html=readFileSync(new URL('./street-gallery.html',import.meta.url),'utf8');
writeFileSync(join(dir,'index.html'),html.replace('/*VIEWS*/',JSON.stringify(sections).replace(/</g,'\\u003c')));
console.log(sections.flatMap(s=>s[2]).length,'locations in',join(dir,'index.html'));
