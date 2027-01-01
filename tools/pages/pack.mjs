import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import * as world from '../../world.js';
import {snapshot} from './map.mjs';
import {packMap} from './map-pack.mjs';
import {packModel,packVehicles,packWalker} from './models.mjs';
import {residents} from '../../residents.js';
import {walkerModel} from '../../texture-copies.js';
import {packSurvey} from './survey.mjs';
import {packOutlines} from './outlines.mjs';

const folder=process.argv[2];
const data=JSON.parse(readFileSync(new URL('../../data/world.json',import.meta.url)));
const survey=await packSurvey(data);
writeFileSync(join(folder,'world.bin'),survey);
console.log('world',survey.length,'bytes');
const outlines=JSON.parse(readFileSync(new URL('../../data/compact.json',import.meta.url)));
writeFileSync(join(folder,'compact.json'),JSON.stringify(packOutlines(outlines,data.buildings)));
world.setData(data);
world.prepRoads();
writeFileSync(join(folder,'map.json'),packMap(snapshot()));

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
  // One small file each for the people you can play as in compact quality.
  for(const name of new Set(residents.map(r=>r.model))){
    if(index.who.find(p=>p.name===name).part!==part)continue;
    const walker=await packWalker(index,data,name),as=name===walkerModel?'walker':'walker-'+name;
    writeFileSync(join(folder,as+'.bin'),walker);
    console.log(as,walker.length,'bytes');
  }
}
