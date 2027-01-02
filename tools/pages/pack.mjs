import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {packVehicles} from './models.mjs';
import {packSurvey} from './survey.mjs';
import {packOutlines} from './outlines.mjs';

const folder=process.argv[2];
const data=JSON.parse(readFileSync(new URL('../../data/world.json',import.meta.url)));
const survey=await packSurvey(data);
writeFileSync(join(folder,'world.bin'),survey);
console.log('world',survey.length,'bytes');
const outlines=JSON.parse(readFileSync(new URL('../../data/compact.json',import.meta.url)));
writeFileSync(join(folder,'compact.json'),JSON.stringify(packOutlines(outlines,data.buildings)));

for(const id of ['cars','scooter']){
  const model=JSON.parse(readFileSync(new URL('../../models/'+id+'.json',import.meta.url)));
  const file=await packVehicles(model);
  writeFileSync(join(folder,id+'.bin'),file);
  console.log(id,file.length,'bytes');
}
