// Offline inventory, not a frame capture. Build and discard one room at
// a time, including collision data but without rasterising its canvases.
import {makeSchoolRoom} from '../school-room.js';
import {walkLevels} from '../school-walk.js';
import {schoolRooms} from '../school-tour.js';
import {classroomBuilder} from '../school-international.js';
import {floors} from '../international-plan.js';

const rooms=schoolRooms.map(([id,,,draw])=>[id,draw,walkLevels(id)]);
for(const [i,level] of floors.entries())
  for(const d of level)rooms.push([String(d.no),classroomBuilder(i,d)]);

const gradient={addColorStop(){}};
const context=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
  {get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>context})};

function measure([id,draw,levels],compact){
  const room=makeSchoolRoom(draw,compact,levels);
  const maps=new Set();
  const row={id,batches:0,triangles:0,geometryBytes:0,uvBytes:0,canvasPixels:0};
  try{
    for(const {geometry:g,material} of room.scene.children){
      if(!g)continue;
      row.batches++;
      row.triangles+=g.index.count/3;
      row.geometryBytes+=g.index.array.byteLength;
      for(const a of Object.values(g.attributes))row.geometryBytes+=a.array.byteLength;
      row.uvBytes+=g.attributes.uv?.array.byteLength??0;
      for(const map of [material.map,material.alphaMap])if(map?.isCanvasTexture)maps.add(map);
    }
    for(const {image} of maps)row.canvasPixels+=image.width*image.height;
    return row;
  }finally{room.dispose()}
}

const ids=process.argv.slice(2);
const selected=ids.length?rooms.filter(([id])=>ids.includes(id)):rooms;
for(const id of ids)if(!selected.some(([name])=>name===id))throw Error('Unknown school room '+id);
for(const quality of ['compact','full']){
  const rows=selected.map(room=>measure(room,quality==='compact'));
  const total={id:'total'};
  const columns=Object.keys(rows[0]);
  for(const k of columns.slice(1))total[k]=rows.reduce((sum,row)=>sum+row[k],0);
  if(quality==='compact')console.log(['quality',...columns].join(','));
  for(const row of [...rows,total])console.log([quality,...columns.map(k=>row[k])].join(','));
}
