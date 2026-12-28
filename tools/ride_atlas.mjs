// A shareable 2D browser for all of the game's itineraries. The HTML has
// no dependencies after export. Its elevation and map painters run in-game too.
import {readFileSync,writeFileSync} from 'node:fs';
import * as world from '../world.js';
import {mapPlaces,roadIndex} from '../navigation.js';
import {mapFootprints,layout} from '../ride-charts.js';
import {routePlanner,elevation} from '../routing.js';

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
world.setData(JSON.parse(read('../data/world.json')));
world.prepRoads();
const pins=mapPlaces(world.D,world.roads);
const plan=routePlanner(world.roads,pins,roadIndex(world.roads));
const places=pins.map(({en,zh})=>({en,zh}));
const routes=[], rows=[['from_id','to_id','from_en','to_en','from_zh','to_zh','length_m','climb_m',
  'descent_m','min_elevation_m','max_elevation_m','turns','sharpest_turn_degrees','game_road_indices']];
const round=v=>Math.round(v*100)/100;
for(let i=0;i<pins.length;i++)for(let j=0;j<pins.length;j++){
  if(i===j)continue;
  const trip=plan(i,j);
  if(!trip)throw Error('No route for stops '+i+' and '+j);
  const {start,finish,length,course,turns,segments}=trip;
  const p=elevation(trip);
  const roads=segments.map(s=>s.r.i).filter((v,k,a)=>!k||a[k-1]!==v);
  const angles=turns.map(t=>t.change*180/Math.PI);
  rows.push([i,j,start.en,finish.en,start.zh,finish.zh,...[length,p.up,p.down,p.min,p.max].map(round),
    turns.length, round(Math.max(0,...angles.map(Math.abs))),roads.join(' ')]);
  routes.push({i,j,length,up:p.up,down:p.down,min:p.min,max:p.max,samples:p.samples.map(round),
    course:course.map(point=>point.map(round)),
    turns:turns.map((t,k)=>[round(t.position),round(angles[k]),t.name||''])});
}
const data={places,routes,footprints:mapFootprints(world),layout,roads:world.roads.filter(r=>r.c<=8).map(({c,w,p,widths})=>({c,w,p,widths})),
  D:{water:world.D.water,breeze:{pools:world.D.breeze?.pools},huoli:{pools:world.D.huoli?.pools},
    mingwang:!!world.D.mingwang,oldYard:!!world.D.oldYard}};
const html=read('./ride_atlas.html').replace('/* PAINTERS */',()=>read('../map-paint.js'))
  .replace('/* DATA */null',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
const output=process.argv[2] || 'rides.html';
if(!output.endsWith('.html'))throw Error('Specify an output with an .html extension');
const quote=v=>'"'+String(v).replaceAll('"','""')+'"';
writeFileSync(output,html);
writeFileSync(output.slice(0,-5)+'.csv','\ufeff'+rows.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n');
console.log(routes.length,'directed routes in',output,'and matching CSV');
