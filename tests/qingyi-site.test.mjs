import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {qingyiSite,qingyiLanes} from '../qingyi-site.js';

const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const data=load('../data/world.json');
W.setData(data);
W.prepRoads();
const sites=data.buildings.map(b=>qingyiSite(b,W.roads));
const selected=sites.filter(Boolean);

test('assign exactly the 163 five-storey 青怡居 footprints in the pinned zone',()=>{
  const source=load('../docs/footprint-sources.json').osm.filter(r=>r[6]===6);
  assert.equal(source.length,166);
  const high=source.filter(([id])=>![291,373,374].includes(id));
  assert.deepEqual(sites.flatMap((s,i)=>s?[i]:[]),high.map(r=>r[0]));
  const district=W.pts(data.zones[6][3]);
  for(const [i] of high){
    const s=sites[i],b=data.buildings[i];
    assert.ok(W.inside(district,s.cx,s.cz));
    assert.deepEqual(b.slice(0,4),[1,5,1,s.address]);
    assert.equal(s.group,'qingyi');
    assert.equal(s.street,'青怡'+b[3].split('街')[0]+'街');
  }
  assert.equal(new Set(selected.map(s=>s.address)).size,163);
  for(const [key,n] of Object.entries({rect:0,notched:41,angled:8,long:109,small:5}))
    assert.equal(selected.filter(s=>s.shape===key).length,n);
  assert.equal(selected.filter(s=>s.side==='north').length,81);
});

test('fronts face the paired row, including all eight angled east ends',()=>{
  const lanes=qingyiLanes(W.roads);
  assert.equal(lanes.length,10);
  assert.equal(lanes.filter(l=>l.roadIndex===null).length,9);
  assert.equal(selected.filter(s=>s.roadIndex!==null).length,6);
  for(const [index,s] of sites.entries()){
    if(!s)continue;
    const b=data.buildings[index],p=W.pts(b[4]);
    if(p.reduce((v,[x,z],i)=>{
      const [X,Z]=p[(i+1)%p.length];
      return v+x*Z-z*X;
    },0)>0)p.reverse();
    const {frontEdge:i,width,dx,dz,lane}=s;
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
    assert.deepEqual(s.frontEdges,[i]);
    assert.equal(width,Math.hypot(X-x,Z-z));
    assert.ok(width>9.7&&Math.abs(dz)<.025);
    assert.equal(dx,(X-x)/width);
    assert.equal(dz,(Z-z)/width);
    assert.equal(dx>0,s.side==='north');
    if(s.shape==='angled')assert.ok(width<10);
    if(s.roadIndex!==null)assert.deepEqual(lane.path,s.roadIndex===78?W.roads[78].p.slice(4,6):W.roads[s.roadIndex].p);
    const [[a,bz],[c,d]]=lane.path,k=(d-bz)/(c-a);
    const hit=(bz+k*((x+X)/2-a)-(z+Z)/2)/(dx+k*dz);
    const end=(x+X)/2-hit*dz;
    assert.ok(hit>6&&hit<23&&end>a&&end<c,s.address);
    const reversed=b.slice();
    reversed[4]=W.pts(b[4]).reverse().flat().map(v=>Math.round(v*10));
    assert.equal(qingyiSite(reversed,W.roads).frontEdge,i);
  }
});
