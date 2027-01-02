import {loopWalk} from '../west-loop-walk.js';
import {fuyiWalk} from '../fuyi-walk.js';
import {courtLink,linkPoint} from '../court-link.js';
import {lakeFootway} from '../lake-footways.js';
import {eastApproachWalk} from '../east-approach-walk.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {outerWalk,fountainLane} from '../outer-walk.js';
import {courtTurns,courtWalk,streetRuns} from '../court-walk.js';
import {advanceBend} from '../bend-walk.js';
import {entryLane} from '../qingyi-entry.js';
import {luyiWestWalk} from '../luyi-west-walk.js';
import {northAvenueWalk} from '../north-avenue-walk.js';
import {westApproachWalk} from '../west-approach-walk.js';
import {eastArmLane} from '../qingyi-east.js';
import {eastWalk} from '../luyi-east-parking.js';
import {southAvenueWalk} from '../south-avenue-walk.js';
import {lakeWestApproach} from '../lake-west-approach.js';
import {hujingWalk} from '../hujing-walk.js';
import {academyWalk} from '../academy-footway.js';
import {fulinWalk} from '../fulin-walk.js';
import {kerbShift,fuxiangWalk,northernWalk,gardenWalk,terraceWalk,cquWalk,upperFuning} from '../funing-walk.js';
import {rowWalk} from '../lane498-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);

function position(i,d,side){
  const r=W.roads[i];
  if(i===455)return fountainLane(W.at(r,d),1);
  if(i===78)return eastArmLane(r,d,1,side,true).slice(0,2);
  if(i===479)return entryLane(r,d,1,side,true).slice(0,2);
  const [x,z,u,v]=W.at(r,d);
  const link=courtLink(i,d,side);
  if(link)return linkPoint(r,d,side,[x,z,u,v],link,W.roads);
  const line=i===649||i===224?fuyiWalk(i,d):i===20?loopWalk(d,side):
    i===5||i===461||i===620?lakeFootway(r,d,side,z):i===567?outerWalk(i,d,side):i===268||i===705?eastApproachWalk(i,d,side):i===6?luyiWestWalk(d,side):i===85?rowWalk(i):
    i===67?westApproachWalk(i,d,side):i===7||i===8?northAvenueWalk(i,d):
    i===647?hujingWalk(d,side):i===17||i===18?southAvenueWalk(i,d):i===622?lakeWestApproach(d,side):
    i===192?academyWalk(d,side):
    i===9||i===230||i>=694&&i<=697?cquWalk(i,d,side):i===698?fulinWalk(d,side):
    i===48?gardenWalk(z,side)||northernWalk(d,side):i===690||i===691?fuxiangWalk(i,d,side):
    [689,693,692,672].includes(i)?upperFuning(i,d,side):
    i===580?eastWalk(r,z,side):terraceWalk(i,d,side)||courtWalk(i,d,side);
  const w=side*line.offset,t=line.kerb||[48,620,689,698,649,224,567].includes(i)?kerbShift(r,d,w):line.along||0;
  return [x-v*w+u*t,z+u*w+v*t];
}

for(const i of [68,90,447,574])test('road '+i+' wraps only along its own edge',()=>{
  const r=W.roads[i];
  assert.deepEqual(r.p[0],r.p.at(-1));
  for(const dir of [-1,1])for(const side of [-1,1]){
    const o={r,d:dir>0?r.len-.02:.02,dir,side};
    assert.ok(advanceBend(o,.06,W.roads,()=>0));
    assert.ok(Math.abs(o.d-(dir>0?.04:r.len-.04))<1e-6);
    assert.deepEqual([o.r.i,o.side,o.dir],[i,side,dir]);
  }
});

test('all 371 approaches match the actual walking line and preserve crossing plans',()=>{
  assert.equal(courtTurns.length,371);
  assert.equal(new Set(courtTurns.map(([i,d,,,,,side=1])=>[i,d,side].join())).size,371);
  for(const [i,d,j,t,out,edge,side=1] of courtTurns){
    const [x,z]=position(i,d,side),[X,Z]=position(j,t,edge);
    assert.ok(Math.hypot(x-X,z-Z)<.02,[i,j,edge,x-X,z-Z].join());
    assert.ok(W.inside(estate,x,z)&&W.inside(estate,X,Z));
    const dir=out*edge*side;
    const o={r:W.roads[i],side,dir,d:d-dir*.02};
    const paired=courtTurns.some(([r,u,,,out2,edge2,s=1])=>
      r===i&&s===-side&&out2*edge2*s===dir&&(u-o.d)*dir>0&&(u-o.d)*dir<=.05);
    for(const copy of paired?[{...o,plan:{}}]:[{...o,plan:{}},{...o,side:-side}]){
      advanceBend(copy,.05,W.roads,()=>0);
      assert.equal(copy.r.i,i);
    }
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.d,o.side,o.dir],[j,t,edge,out]);
    o.d+=out*.02;o.dir=-out;
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.d,o.side,o.dir],[i,d,side,-dir]);
  }
});

test('a walker beyond the Sixth Street gate cannot snap back from the median',()=>{
  const o={r:W.roads[78],d:134,dir:1,side:1};
  assert.equal(advanceBend(o,.05,W.roads,()=>0),false);
  assert.equal(o.r.i,78);
  assert.equal(o.d,134);
});

test('十七街 turns back short of the western end and rejoins 绿怡东路',()=>{
  const o={r:W.roads[599],d:5.02,dir:-1,side:-1};
  assert.ok(advanceBend(o,.05,W.roads,()=>0));
  assert.deepEqual([o.r.i,o.d,o.dir,o.side],[599,5.02,1,-1]);
  o.d=180.23;
  assert.ok(advanceBend(o,.05,W.roads,()=>0));
  assert.deepEqual([o.r.i,o.d,o.side],[580,647.47,-1]);
});

test('the long avenue lists check only turns crossed during this step, in travel order',()=>{
  for(const [i,side,dir] of [[17,1,-1],[622,-1,-1],[580,-1,-1],[8,1,-1],[9,1,1],[9,1,-1],[230,-1,1],[230,-1,-1]]){
    const links=courtTurns.filter(([r,,,t,out,edge,walk=1])=>r===i&&walk===side&&out*edge*side===dir)
      .sort((a,b)=>dir*(a[1]-b[1]));
    assert.ok(links.length>=10);
    for(let k=1;k<links.length;k++){
      const [,d]=links[k-1],[,next,j,t]=links[k];
      const o={r:W.roads[i],side,dir,d};
      let attempts=0;
      assert.equal(advanceBend(o,Math.abs(next-d)-.01,W.roads,()=>{attempts++;return 0}),false);
      assert.equal(attempts,0);
      assert.ok(advanceBend(o,Math.abs(next-d)+.01,W.roads,()=>{attempts++;return 0}));
      assert.deepEqual([o.r.i,o.d,attempts],[j,t,1]);
    }
  }
});

test('each split street approach reaches its own pavement or turns back without crossing a traffic lane',()=>{
  let runs=0;
  for(const [id,parts] of Object.entries(streetRuns)){
    const r=W.roads[id];
    for(const [start,end] of parts)for(const dir of [-1,1])for(const side of [-1,1]){
      const o={r,side,dir,d:(start+end)/2};
      const k=parts.findIndex(([a])=>a===start);
      const lower=k?(parts[k-1][1]+start)/2:0;
      const upper=k+1<parts.length?(end+parts[k+1][0])/2:r.len;
      for(let tick=0;tick<9000;tick++){
        const [x,z]=position(r.i,o.d,o.side);
        if(!advanceBend(o,.071,W.roads,()=>1))o.d+=o.dir*.071;
        const [X,Z]=position(o.r.i,o.d,o.side);
        assert.ok(Math.hypot(x-X,z-Z)<.1,[id,dir,side,o.d].join());
        if(o.r!==r||o.dir!==dir)break;
        assert.ok(o.d>=lower&&o.d<=upper);
        assert.ok(o.d>=0&&o.d<=r.len);
      }
      assert.ok(o.r!==r||o.dir!==dir);
      runs++;
    }
  }
  assert.equal(runs,384);
});
test('terrace walking runs and paired visitors keep both feet inside Clifford',()=>{
  for(const [id,parts] of Object.entries(streetRuns)){
    const r=W.roads[id];
    for(const [start,end] of parts)for(const side of [-1,1]){
      for(let d=start;d<=end;d+=.25){
        const [x,z]=position(r.i,d,side),[,,u,v]=W.at(r,d);
        for(const sign of [-1,1]){
          const X=x+sign*.42*u,Z=z+sign*.42*v;
          assert.ok(W.inside(estate,X,Z),[id,d,side,X,Z].join());
        }
      }
    }
  }
});

test('both pavements stay continuous at every in-range vertex on the four curved approaches',()=>{
  let count=0;
  for(const i of [48,320,689,698]){
    const road=W.roads[i];
    for(const d of road.L.slice(1,-1))for(const side of [-1,1]){
      if(i===320&&d>streetRuns[i][0][1])continue;
      if(i===48&&side<0&&d>=35&&d<=99)continue; // Separate hillside walk
      const [x,z]=position(i,d-.001,side),[X,Z]=position(i,d+.001,side);
      assert.ok(Math.hypot(x-X,z-Z)<.01,[i,d,side,x-X,z-Z].join());
      assert.ok(W.inside(estate,x,z)&&W.inside(estate,X,Z));
      count++;
    }
  }
  assert.ok(count>=150);
});

test('the southern curve carries the unused part of a step onto the matching pavement',()=>{
  for(const [i,d,dir,j,t,newDir] of [
    [230,.02,-1,688,W.roads[688].len-.05,-1],
    [688,W.roads[688].len-.02,1,230,.05,1],
    [698,.02,-1,688,.05,1],[688,.02,-1,698,.05,1]
  ])for(const side of [-1,1]){
    if(side<0&&(i===230||j===230))continue;
    const o={r:W.roads[i],d,dir,side};
    assert.ok(advanceBend(o,.07,W.roads,()=>0));
    assert.equal(o.r.i,j);
    assert.equal(o.dir,newDir);
    assert.equal(o.side,side*dir*newDir);
    assert.ok(Math.abs(o.d-t)<1e-9);
    const [x,z]=position(i,d,side),[X,Z]=position(j,t,o.side);
    assert.ok(Math.hypot(X-x,Z-z)<.1);
  }
});

test('the connector keeps both pavements in Clifford and clear of the vehicle lane',()=>{
  const r=W.roads[688];
  for(const side of [-1,1]){
    let last;
    for(let d=0;d<=(side<0?303:r.len);d+=.05){
      const [x,z]=position(688,d,side),[a,b,u,v]=W.at(r,d);
      assert.ok(((z-b)*u-(x-a)*v)*side>r.w/2+.5);
      if(last)assert.ok(Math.hypot(x-last[0],z-last[1])<.08);
      for(const t of [-.42,.42])assert.ok(W.inside(estate,x+t*u,z+t*v));
      last=[x,z];
    }
  }
});

test('the outside pavement turns back before the boundary in both directions',()=>{
  for(const [i,d,dir] of [[230,83.01,-1],[688,302.99,1]]){
    const o={r:W.roads[i],d,dir,side:-1};
    assert.ok(advanceBend(o,.06,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.d,o.side,o.dir],[i,d,-1,-dir]);
  }
});
