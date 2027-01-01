// node tools/compact-map.mjs
// Export the actual assembled roof outlines, including replacements, joined
// houses and added districts that cannot be read straight out of world.json.
import {readFileSync,writeFileSync} from 'node:fs';
import {snapshot} from './pages/map.mjs';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {makeLandmarks} from '../landmarks.js';
import {terraceRoof} from '../terrace-roofs.js';

const world=new URL('../data/world.json',import.meta.url);
const output=new URL('../data/compact.json',import.meta.url);

// Footprints are independent of surface art. Give the district builders a
// drawing sink and discard triangles without allocating their GPU buffers.
const noop=()=>{};
const pixels=()=>({data:new Uint8ClampedArray(0)});
function canvas(){
  const element={getContext:()=>ctx};
  const gradient=()=>({addColorStop:noop});
  const ctx=new Proxy({canvas:element,getImageData:pixels,createImageData:pixels,
    createLinearGradient:gradient,createRadialGradient:gradient,
    measureText:text=>({width:String(text).length*16})},
    {get:(target,key)=>target[key]??noop});
  return element;
}
globalThis.document={createElement:canvas};
Object.assign(W.Buf.prototype,{v:noop,tri:noop,quad:noop,room:noop});
for(const key of ['road','worn','tile','pave','bark','grass','plaster'])W.IM[key]={n:1,image:{width:1,height:1}};
const scene=new T.Scene();
W.setData(JSON.parse(readFileSync(world,'utf8')));
W.prepRoads();
const mapFile=new URL('../data/map.json',import.meta.url);
const mapJson=JSON.stringify(snapshot());
if(process.argv.includes('--check')){
  if(readFileSync(mapFile,'utf8')!==mapJson)throw new Error('Run node tools/compact-map.mjs to refresh data/map.json');
}else writeFileSync(mapFile,mapJson);
W.makeMaterials();
W.makeBuildings();
W.makeWater(scene);
makeLandmarks(scene);

const round=n=>Math.round(n*100)/100;
const records=W.tops.map((t,index)=>{
  const p=t.p.map(([x,z])=>[round(x),round(z)]);
  const {st,name,floors,terminal,huoliAnnex,suites,mall,podium,academy,gardenVilla}=t;
  const lo=round(t.lo),top=round(t.top);
  if(![lo,top,st,floors,...p.flat()].every(Number.isFinite)||lo>=top||p.length<3||
      new Set(p.map(String)).size!==p.length)throw new Error('Invalid compact roof '+index);
  // Keep the compass order (north, south) when terrace front doors swap sides.
  const row=t.aqu||t.bqu;
  const terrace=row?[-1,1].map(sign=>terraceRoof(row,sign*row.side)).join(''):undefined;
  if(row&&terrace.length!==2)throw new Error('Missing terrace finish '+index);
  const flat=(t.cqu&&!t.cqu.pitched)||t.hujing||t.dqu||t.luyi||t.cuiyi;
  return {p,lo,top,st,name:name||undefined,floors,
    terminal:terminal||undefined,huoliAnnex:huoliAnnex||undefined,
    suites:suites||undefined,mall:mall||undefined,podium:podium||undefined,academy,
    street18:gardenVilla?.plan||gardenVilla?.feature?true:undefined,
    shop:t.shop?true:undefined,gardenVilla:gardenVilla?true:undefined,
    terrace,flat:flat?true:undefined};
});
const encoded=JSON.stringify(records)+'\n';
if(process.argv.includes('--check')){
  if(readFileSync(output,'utf8')!==encoded)throw new Error('Run node tools/compact-map.mjs to update compact.json');
  console.log('Verified',records.length,'roof outlines');
}else{
  writeFileSync(output,encoded);
  console.log('Exported',records.length,'roof outlines to',output.pathname);
}
