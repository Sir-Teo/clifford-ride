import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import * as world from '../../world.js';
import {snapshot} from './map.mjs';
import {packModel,packVehicles,packWalker} from './models.mjs';
import {unpackItems} from '../../survey-items.js';
import assert from 'node:assert/strict';

export function packItems(items){
  const n=items.length,bytes=Buffer.alloc(7*n);
  let x=0,z=0;
  for(let i=0;i<n;i++){
    const [a,b,k,s]=items[i],dx=a-x,dz=b-z;
    bytes[i]=dx;
    bytes[n+i]=dx>>8;
    bytes[2*n+i]=dz;
    bytes[3*n+i]=dz>>8;
    bytes[4*n+i]=k;
    bytes[5*n+i]=s;
    bytes[6*n+i]=s>>8;
    x=a;z=b;
  }
  const encoded=bytes.toString('base64');
  // Fail the build if a future export changes the schema or exceeds a field.
  assert.deepEqual(unpackItems(encoded),items);
  return encoded;
}

const folder=process.argv[2];
const data=JSON.parse(readFileSync(new URL('../../data/world.json',import.meta.url)));
writeFileSync(join(folder,'world.json'),JSON.stringify({...data,items:packItems(data.items)}));
world.setData(data);
world.prepRoads();
writeFileSync(join(folder,'map.json'),JSON.stringify(snapshot()));

for(const id of ['cars','scooter']){
  const model=JSON.parse(readFileSync(new URL('../../models/'+id+'.json',import.meta.url)));
  const file=await packVehicles(model);
  writeFileSync(join(folder,id+'.bin'),file);
  console.log(id,file.length,'bytes');
}

const index=JSON.parse(readFileSync(new URL('../../models/people-index.json',import.meta.url)));
for(const [part,id] of ['people-base','people-extra'].entries()){
  const data=readFileSync(new URL('../../models/'+id+'.bin',import.meta.url));
  const file=await packModel({...index,part},data);
  writeFileSync(join(folder,id+'.bin'),file);
  console.log(id,file.length,'bytes');
  if(!part){
    const walker=await packWalker(index,data);
    writeFileSync(join(folder,'walker.bin'),walker);
    console.log('walker',walker.length,'bytes');
  }
}
