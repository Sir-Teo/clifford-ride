import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {freightPoint,freightLift} from '../freight-gate.js';
import {logisticsSite,logisticsShell,logisticsTop,logisticsShed} from '../logistics-shed.js';

W.setData(data);
W.prepRoads();
const [x,z,a,b]=W.at(W.roads[1064],0);
const local=(X,Z)=>[(X-x)*a+(Z-z)*b,(Z-z)*a-(X-x)*b];
const t=roofs[1781];
const near=(v,w,tol=.015)=>assert.ok(Math.abs(v-w)<tol,v+' vs '+w);

test('C keeps source and scene IDs, both stairs, a recessed corner and the side lane',()=>{
  const site=logisticsSite(data);
  assert.equal(logisticsSite(site),site);
  assert.equal(site.buildings.length,data.buildings.length);
  assert.equal(site.buildings[5357],site.logistics);
  assert.equal(site.buildings[5358],data.buildings[5358]);
  assert.deepEqual(roofs.filter(r=>logisticsShell(r,W.D)),[t]);
  assert.deepEqual(t.p,W.pts(site.logistics[4]).reverse());
  assert.equal(t.floors,3);
  const h=logisticsTop(t,W.D,W.ground);
  near(t.lo,h.lo);near(t.top,h.top);
  const moved=structuredClone(t);
  moved.p[1][1]+=.1;
  assert.equal(logisticsTop(moved,W.D,W.ground),undefined);
  const d={...data,buildings:data.buildings.slice()};
  d.buildings[5357]=structuredClone(d.buildings[5357]);
  d.buildings[5357][4][0]++;
  assert.equal(logisticsSite(d),d);
  const plan=t.p.map(p=>local(...p));
  assert.ok(plan.every(([s,v])=>s>=1.93&&s<38.07&&v< -8.93&&v> -71.07));
  assert.ok(plan.some(([s,v])=>s<2.1&&v< -35.9));
  assert.ok(plan.some(([s,v])=>s>18.9&&s<19.1&&v> -9.1));
});

test('only the displaced row of parked cars is removed',()=>{
  const items=new Set(logisticsSite(data).items),removed=data.items.filter(q=>!items.has(q));
  assert.equal(removed.length,11);
  for(const [X,Z,k] of removed){
    const [s,v]=local(X/10,Z/10);
    assert.ok(k===4&&s>4.7&&s<5.3&&v< -20&&v> -67);
  }
});

for(const compact of [true,false])test('curved office, twin stair footings and two paved shutters in '+(compact?'compact':'full'),()=>{
  const boxes=[],signs=[],batches={};
  const roof=compact?t:{...t,...logisticsTop(t,W.D,W.ground)};
  logisticsShed({...W,tops:[roof],buf:m=>batches[m]??=new W.Buf(),
    box:(...p)=>boxes.push(p),sign:(...p)=>signs.push(p)},compact);
  assert.deepEqual(signs.map(p=>p[0]),['C栋']);
  assert.ok(batches.plain.nv>100);
  for(const [,X,y,Z,w,h,d,,angle,,roll=0] of boxes){
    assert.ok([X,y,Z,w,h,d,angle].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0);
    assert.ok(y+h/2+(h*Math.cos(roll)+w*Math.abs(Math.sin(roll)))/2<=roof.top+.005);
    const [s,v]=local(X,Z);
    if(y<roof.lo+2.3){
      const half=Math.abs(-b*Math.cos(angle)-a*Math.sin(angle))*w/2+
        Math.abs(-b*Math.sin(angle)+a*Math.cos(angle))*d/2;
      // Window sills overhang the masonry by 137 mm.
      assert.ok(v+half<(h<.1?-8.85:-8.92),'wall projects toward the freight portal');
    }
    if(w>1.9&&w<2.3&&h>.32&&d===.34)assert.ok(y<W.ground(X,Z),'floating tread at '+[s,v]);
  }
  const steps=boxes.filter(b=>b[6]===.34);
  assert.equal(steps.length,10);
  const glass=batches.warehouseGlass;
  assert.ok(glass.nv>=4*25);
  const doors=[];
  for(let i=0;i<glass.nv;i+=4){
    const [X,y,Z]=[0,1,2].map(j=>(glass.P[3*i+j]+glass.P[3*i+j+3])/2);
    // Roller slats occupy the middle-right panel of the glazing texture.
    if(glass.U[i*2]>.5)doors.push([...local(X,Z),y-roof.lo]);
  }
  assert.equal(doors.length,2);
  for(const [i,[s,v,h]] of doors.entries()){
    near(h,i?2.69:2.59);
    near(s,i?19:13.5,.06);near(v,i?-13.5:-18,.06);
    for(let j=.06;j<6;j+=.15)assert.equal(freightLift(...freightPoint(i?s-j:s,i?v:v+j)),.115);
  }
});
