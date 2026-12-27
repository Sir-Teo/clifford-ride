// Export the captures made by tests/map-approaches.cjs for offline review.
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {rideStart} from '../ride-starts.js';

const dir=resolve(process.argv[2]||'dist/map-approaches');
const samples={};
for(const profile of ['full','compact']){
  const rows=JSON.parse(readFileSync(join(dir,profile+'.json'),'utf8'));
  if(!rows.length||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Expected unique approaches');
  samples[profile]=rows;
  for(const {id,start} of rows){
    if(start&&!rideStart('#'+start))throw Error('Missing start '+start);
    for(const suffix of ['-start.jpg','-finish.jpg','-map.png']){
      if(statSync(join(dir,profile+'-'+id+suffix)).size<512)throw Error('Missing capture '+id);
    }
  }
}
if(samples.full.map(r=>r.id).join()!==samples.compact.map(r=>r.id).join())
  throw Error('Recapture both profiles from the same build');
const html=readFileSync(new URL('approach-gallery.html',import.meta.url),'utf8');
writeFileSync(join(dir,'index.html'),html.replace('/*SAMPLES*/',JSON.stringify(samples).replace(/</g,'\\u003c')));
console.log(samples.full.length,'approaches in',join(dir,'index.html'));
