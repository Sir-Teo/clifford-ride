import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import {junctions} from '../data/junctions.js';
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {eastItem,eastLine,eastSurvey} from '../luyi-east-axis.js';
import {luyiEastParking} from '../luyi-east-parking.js';
import {zebraCrossings,crossingTiles} from '../tactile.js';
import {courtEntrance} from '../qianse-court.js';
import {inBld} from '../landmarks.js';

W.setData(data);W.prepRoads();
const road=W.roads[580],old=W.pts(junctions.get(580)[1]);
const qifu=W.pts(data.estate[0]),homes=W.pts(data.zones[34][3]),park=W.pts(data.areas[135][1]);
const interior=(x,z)=>{
  assert.ok(W.inside(qifu,x,z),[x,z].join());
  assert.ok(W.inside(homes,x,z)||W.inside(park,x,z),[x,z].join());
};
const gap=(x,z,p=road.p)=>Math.min(...p.slice(1).map((a,i)=>seg(x,z,p[i],a)[0]))-4.5;

test('nine shared mouths align with the eastern road, preserving both district approaches',()=>{
  assert.ok(eastSurvey(data));
  assert.equal(data.zones[34][0],'祈福新邨绿怡居');
  assert.deepEqual(road.p.slice(0,2),old.slice(0,2));
  // The north end stops at the line of 鸿福路 fitted to the street views.
  assert.deepEqual(road.p.slice(12,-1),old.slice(11,-1));
  assert.deepEqual(road.p.at(-1),[old.at(-1)[0],-594]);
  assert.ok(Math.abs(road.len-684.895)<.001);
  for(const [i,id] of [588,586,587,591,589,590,592,593,594].entries()){
    const r=W.roads[id],line=W.pts(data.roads[id][5]);
    assert.deepEqual(r.p[0],line[0]);
    assert.equal(r.p.at(-1)[1],line[1][1]);
    assert.deepEqual(r.p.at(-1),road.p[2+i]);
    const stale={...data,roads:data.roads.with(id,data.roads[585])};
    assert.ok(!eastSurvey(stale));
    assert.equal(luyiEastParking(stale),stale);
  }
  const bad=junctions.get(580)[1].with(12,999);
  assert.equal(eastLine(bad),bad);
  for(let d=road.L[1];d<road.L[12];d+=.125){
    const [x,z,tx,tz]=W.at(road,d);
    for(const u of [-4.5,0,4.5])interior(x-tz*u,z+tx*u);
  }
});

test('the fifteen original ends clear the western kerb, including the last turn',()=>{
  let intrusions=0;
  for(const id of [532,553,555,601,613,632,644,653,672,693,712,733,752,777,806]){
    const ring=W.pts(data.buildings[id][4]);
    assert.deepEqual(W.D.buildings[id][4],data.buildings[id][4]);
    if(ring.some(([x,z])=>gap(x,z,old)<0))intrusions++;
    for(const [i,[x,z]] of ring.entries()){
      const [u,v]=ring[(i+1)%ring.length];
      for(let j=0;j<=20;j++)assert.ok(gap(x+(u-x)*j/20,z+(v-z)*j/20)>1.599,id);
    }
  }
  assert.equal(intrusions,11);
});

test('shifted standards and garden border stay inside the two adjoining estate areas',()=>{
  const counts=[0,0,0,0];
  for(const item of data.items){
    const [x,z,k]=eastItem(item);
    if(x===item[0])continue;
    counts[k]++;
    interior(x/10,z/10);
    assert.ok(gap(x/10,z/10)>(k===3?.44:1.6));
    assert.ok(qifu.every((a,i)=>seg(x/10,z/10,a,qifu[(i+1)%qifu.length])[0]>500));
  }
  assert.deepEqual(counts,[42,0,115,8]);
});

test('the lattice and arcade have both tactile strips, and the apron stops at the curved kerb',()=>{
  for(const b of data.buildings)if(!W.metroSite.replaced.has(b))W.tops.push({p:W.pts(b[4])});
  const ds=zebraCrossings(W.roads).get(road).filter(d=>d>240&&d<334);
  assert.equal(ds.length,2);
  const mesh=crossingTiles(new Map([[road,ds]]),W.D,inBld);
  assert.equal(mesh.geometry.attributes.position.count,4*4);
  const cells={},noop=()=>{};
  const g=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]??noop});
  courtEntrance({...W,buf:k=>cells[k]??=new W.Buf(),walls:[],mats:{},tx:()=>null,
    cv:()=>[null,g],cyl:noop,box:noop,solid:noop,sign:noop});
  const p=cells.pave;
  assert.ok(p.nv>60);
  for(let i=0;i<p.nv;i++)assert.ok(gap(p.P[i*3],p.P[i*3+2])>.17);
});
