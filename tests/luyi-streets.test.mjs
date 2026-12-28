import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {luyiSiteIndex} from '../luyi-site.js';
import {compactLuyi} from '../luyi-compact.js';
import {tenthCourt,tenthLane} from '../luyi-courts.js';
import {firstPlant,firstStreet,tenth,tenthLine,tenthAxis,tenthShoulder,tenthLift} from '../luyi-streets.js';
import {streetCars} from '../garden-lane.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),here=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());
const plans=[...luyiSiteIndex(data,W).values()];

test('绿怡一街 runs between all 24 porches in both modes, inside the estate',()=>{
  for(const id of [585,593,628]){
    const r=W.roads[id];
    for(let s=0;s<=r.len;s+=.5){
      const [x,z,tx,tz]=W.at(r,s);
      for(const side of [-1,1])here(x-tz*r.w/2*side,z+tx*r.w/2*side);
    }
  }
  const line=data.roads[585][5];
  assert.deepEqual(firstStreet(line.slice(0,2)),line.slice(0,2));
  const first=rows=>rows.filter(q=>q.roadIndex===585).sort((a,b)=>a.cx-b.cx);
  const row=first(plans);
  assert.equal(row.length,24);
  assert.deepEqual(first([...compactLuyi(roofs,W).houses.values()]),row);
  for(const {door,edges} of row){
    assert.equal(edges[door.edge].kind,'front');
    assert.ok(door.walk&&door.run>1.3);
    here(door.x,door.z);
  }
  assert.ok(W.roadGap(-59.3,56.4)>4.9);
  const moved=[];
  for(const [X,Z,k] of data.items){
    const t=firstPlant({x:X/10,z:Z/10,k});
    if(t.z===Z/10)continue;
    here(t.x,t.z);
    assert.ok(W.roadGap(t.x,t.z)>.6);
    moved.push(k);
  }
  assert.equal(moved.filter(k=>k===0).length,28);
  assert.equal(moved.filter(k=>k===2).length,81);
});

test('十街 parking strip supports the outside tyres and avoids every archway',()=>{
  const gates=plans.map(q=>tenthCourt(q,W.ground)).filter(g=>g&&!g.partner).sort((a,b)=>a.x-b.x);
  const cells={},boxes=[];
  tenthShoulder({...W,buf:m=>cells[m]??=new W.Buf(),box:(...q)=>boxes.push(q),cyl:()=>{}},gates);
  const shut=W.kerbCuts([]),r=W.roads[593];
  assert.equal(cells.kerb.ni,36);
  assert.equal(cells.lane.ni,24*(tenth.right-tenth.left)*2);
  assert.deepEqual(tenthLine(data.roads[593][5]),tenth.line);
  assert.equal(tenthLine(tenth.line),tenth.line);
  assert.deepEqual([r.p[0],r.p.at(-1)],W.pts(data.roads[593][5].with(-2,1005)));
  for(let d=0;d<=r.len;d+=.2){
    const [x,z,tx,tz]=W.at(r,d);
    assert.ok(Math.abs(tenthAxis(x)-z)<1e-6);
    for(const side of [-1,1])here(x+tz*2.3*side,z-tx*2.3*side);
  }
  for(const [,x,,z,w,,d] of boxes)for(const c of gates){
    if(Math.abs(c.z-z)>1.25+d/2)continue;
    assert.ok(Math.abs(x-c.x)-w*.5>.79,[x,c.x].join());
  }
  for(const {k,x,z,s} of tenthLane()){
    if(k!==4)continue;
    assert.ok(shut(x,tenthAxis(x)+2.38,r,-.05));
    for(const u of [-1.59,1.59])for(const v of [-.87,.87]){
      const X=x+u*Math.sin(s)+v*Math.cos(s),Z=z+u*Math.cos(s)-v*Math.sin(s);
      here(X,Z);
      if(Z-tenthAxis(X)>2.29)assert.equal(tenthLift(X,Z),W.roadY(7),[x,X,Z].join());
      else assert.ok(W.roadGap(X,Z)<0);
      const i=16*Math.floor((X-tenth.left)*2);
      assert.ok(Z>cells.lane.P[3*i+2]-.36&&Z<cells.lane.P[3*(i+13)+2]);
    }
    assert.ok(z-tenthAxis(x)-2.6*Math.abs(Math.cos(s))-1.2*Math.abs(Math.sin(s))>1.08);
  }
  for(const x of [-120,86])assert.equal(tenthLift(x,tenthAxis(x)+2.68),0);
  assert.equal(tenthLift(0,tenthAxis(0)-2.68),0);
});

test('十八街 preserves both foreground SUVs while the two farther cars clear the westbound line',()=>{
  const [[a,b],[c,d]]=W.roads[628].p,axis=x=>b+(d-b)*(x-a)/(c-a);
  for(const [i,offset] of [[0,1.029],[1,1.178],[2,.885],[5,.884]]){
    const {x,z,s}=streetCars[i];
    here(x,z);
    assert.ok(Math.abs(z-axis(x)+2.75-offset)<1e-9);
    if(i<2)continue;
    for(const l of [-2.6,2.6]){
      const u=axis(x+l*Math.sin(s))-(z+l*Math.cos(s));
      assert.ok(u>1.2+.65&&u<2.75-.85);
    }
  }
});
