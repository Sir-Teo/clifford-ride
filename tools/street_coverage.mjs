// Measure coverage of unique street intervals, keeping each travel direction
// separate. A planned path uses only portions of some of its road records.
import {readFileSync,writeFileSync} from 'node:fs';
import * as W from '../world.js';
import {mapPlaces,roadIndex,cruiseRoad} from '../navigation.js';
import {routePlanner} from '../routing.js';
import assert from 'node:assert/strict';

const [runsFile,output]=process.argv.slice(2);
if(!runsFile || !output)throw Error('Usage: node tools/street_coverage.mjs streets.json coverage.csv');
W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();
const data=JSON.parse(readFileSync(runsFile));
const id=(i,j)=>i+'/'+j;
const trials=new Map(data.map(r=>[id(r.i,r.j),r]));
assert.equal(trials.size,data.length);
const eligible=W.roads.filter(cruiseRoad);
const pins=mapPlaces(W.D,W.roads),plan=routePlanner(W.roads,pins,roadIndex(W.roads));
const coverage=new Map();
for(const r of eligible)for(const dir of r.one?[1]:[1,-1]){
  coverage.set(id(r.i,dir),{r,dir,trips:new Set(),spans:[]});
}
assert.equal(trials.size,coverage.size);
for(let i=0;i<pins.length;i++)for(let j=0;j<pins.length;j++)if(i!==j){
  const trip=plan(i,j);
  for(const s of trip.segments){
    const c=coverage.get(id(s.r.i,s.dir));
    const a=s.d,b=a+s.dir*(s.to-s.from);
    c.spans.push([Math.min(a,b),Math.max(a,b)]);
    c.trips.add(id(i,j));
  }
}
function union(spans){
  let sum=0,cursor=0;
  for(const [a,b] of spans.sort((a,b)=>a[0]-b[0])){
    sum+=Math.max(0,b-Math.max(a,cursor));
    cursor=Math.max(b,cursor);
  }
  return sum;
}
const rows=[['road_index','name','road_class','width_m','one_way','direction','length_m','planned_pairs',
  'unique_planned_m','isolated_trial_m','arrived','off_road_samples','resets','peak_step_m','end_gap_m',
  'longest_stop_seconds','flagged']];
let total=0,planned=0,tested=0,count=0,issues=0;
const involved=new Set();
for(const [key,{r,dir,trips,spans}] of coverage){
  const t=trials.get(key);
  assert(t,'Missing direction '+key);
  assert(Math.abs(t.length-(r.len-2*Math.min(4,r.len/5)))<1e-6,'Stale road '+key);
  const length=union(spans);
  assert(length<=r.len+1e-6);
  if(trips.size){count++;involved.add(r.i)}
  // Isolated trials can still check the physical width in reverse.
  // Only the legally available part contributes to directed coverage.
  const available=r.len-(dir<0?r.inboundEnd??0:0);
  assert(spans.every(([a])=>a>=r.len-available-1e-6));
  total+=available;
  planned+=length;
  tested+=t.length;
  const issue=!t.arrived || t.off>0 || t.gap>=8 || t.resets>0 || t.jump>1;
  if(issue)issues++;
  rows.push([r.i,r.n,r.c,r.w,!!r.one,dir,available.toFixed(2),trips.size,length.toFixed(2),t.length.toFixed(2),
    t.arrived,t.off,t.resets,t.jump.toFixed(3),t.gap.toFixed(2),t.longestStopSeconds.toFixed(2),issue]);
}
const csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
writeFileSync(output,'\ufeff'+csv+'\r\n');
console.log({roads:eligible.length,plannedRoads:involved.size,directions:coverage.size,plannedDirections:count,
  totalMetres:total,plannedMetres:planned,isolatedTrialMetres:tested,flagged:issues});
