import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {seg,roadIndex} from '../navigation.js';
import {stationSite} from '../metro.js';

const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const data=read('../data/world.json');
const records=read('../docs/building-evidence.json').rows;
W.setData(data);
W.prepRoads();
const {nearRoad,landing}=roadIndex(W.roads);

test('only the station hall and three mapped entrance shells get special geometry',()=>{
  const site=W.metroSite;
  assert.equal(site.underground,data.buildings[6]);
  assert.equal(records.find(r=>r[0]===6)[1],832854204);
  assert.deepEqual([...site.replaced].map(b=>data.buildings.indexOf(b)),[6,34,35,37]);
  assert.deepEqual(site.portals.map(p=>[p.ref,p.node]),[
    ['A',9143482243],['B',9143482244],['C',9671332205]
  ]);
  for(const portal of site.portals){
    const {index,way,front,point,length}=portal;
    assert.equal(records.find(r=>r[0]===index)[1],way);
    const ring=W.pts(data.buildings[index][4]);
    assert(seg(...front,ring[2],ring[3])[0]<.05);
    assert(seg(...point(0,-length),ring[0],ring[1])[0]<.05);
    assert(W.inside(ring,...point(0,-length/2)));
    assert(!W.inside(ring,...point(0,1)));
  }
  // The old generic underground footprint covered both a canopy and a road.
  const hall=W.pts(site.underground[4]);
  assert(W.inside(hall,974,-931.2));
  assert(nearRoad(974,-931.2,r=>r.c<=8).e<0);
});

test('metro overlay does not mask mismatched, missing or reordered buildings',()=>{
  const changed=structuredClone(data.buildings.slice(0,38));
  changed[37][4][2]+=1;
  const reordered=data.buildings.slice();
  [reordered[6],reordered[35]]=[reordered[35],reordered[6]];
  for(const list of [changed,reordered,[],undefined]){
    const site=stationSite(list);
    assert.equal(site.underground,null);
    assert.equal(site.replaced.size,0);
    assert.deepEqual(site.portals,[]);
  }
});

test('all three entrance structures, forecourts and signs stay off travel lanes',()=>{
  const {x,z}=landing(1000,-968);
  assert(nearRoad(x,z).e<0);
  for(const {point,length,ref,front,angle} of W.metroSite.portals){
    // Includes the overhang, stair apron, marker post and the bike radius.
    const half=4.25,back=-length-.75,frontEdge=2.85;
    const corners=[[-half,back],[half,back],[half,frontEdge],[-half,frontEdge]];
    for(const [i,a] of corners.entries()){
      const b=corners[(i+1)%4];
      const steps=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.25);
      for(let j=0;j<steps;j++){
        const p=point(...a.map((v,k)=>v+(b[k]-v)*j/steps));
        const road=nearRoad(...p,r=>r.c<=8);
        assert(!road || road.e>2,ref+' too close to road '+road?.r.i);
      }
    }
    assert(Math.hypot(x-front[0],z-front[1])>length+5);
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const [X,Z] of data.items){
      const dx=X/10-front[0],dz=Z/10-front[1],u=dx*c-dz*s,v=dx*s+dz*c;
      assert(Math.abs(u)>4 || v< -length || v>2.8,ref+' obstructed');
    }
  }
});
