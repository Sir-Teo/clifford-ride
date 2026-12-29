import {roadCell} from '../road-surface.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {courtPlan,courtLift,courtTower} from '../fuyi-court.js';
import {courtFurniture} from '../fuyi-mast.js';
import {courtRoads,courtStripes} from '../fuyi-crossings.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {roadIndex,seg,blocksTravelLane,parkedAvoidance,spatialHash} from '../navigation.js';
import {laneTarget} from '../junction-path.js';
import {zebraCrossings} from '../tactile.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{cars,line}=D.fuyiCourt;
const {roadH}=roadIndex(roads),estate=W.pts(data.estate[0]);
const marks=zebraCrossings(roads),cross=[];
for(const [r,ds] of marks)for(const d of ds)cross.push([...W.at(r,d).slice(0,2),r.w/2]);
const inside=(x,z)=>assert.ok(x>=-545&&x<=-433&&z>=95&&(z<=420||x>=-524&&z<=546||x>=-506&&x<=-459&&z<=751||x>=-489&&x<=-477&&z<=801)&&W.inside(estate,x,z),[x,z].join());

test('the mast, entrance, approach, plants and full parking footprint stay inside the estate',()=>{
  for(const x of [-545,-433])for(const z of [95,420]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>381);
  }
  for(const x of [-506,-459])for(const z of [374,623]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>283);
  }
  for(const x of [-506,-459])for(const z of [615,677]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>229);
  }
  for(const x of [-506,-459])for(const z of [675,751]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>155);
  }
  for(const x of [-489,-477])for(const z of [751,801]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>105);
  }
  assert.equal(courtPlan(D),D);
  assert.equal(courtPlan(data),data);
  assert.ok(courtRoads(roads));
  const previous=new Set(cars);
  for(const t of D.items){
    if(t[0]/10< -514||t[0]/10> -460||t[1]/10<97||t[1]/10>748.3)continue;
    if(t[1]>5430&&(t[0]< -4890||t[0]> -4680)&&!previous.has(t))continue;
    const [x,z,k]=t;
    for(const a of [-1,1])inside(x/10+a*3,z/10+a*(k<=2?2:1));
    previous.delete(t);
    if(k<3){
      assert.ok(!courtLift(x/10,z/10));
      assert.ok(seg(x/10,z/10,...roads[461].p.slice(0,2))[0]>3.8);
    }
  }
  assert.equal(previous.size,0);
  assert.ok(!D.items.some(([x,z,k])=>k===4&&x===-5080&&z===1199));
  const walls=[],signs=[],batch=new W.Buf();
  courtFurniture({...W,walls,buf:()=>batch,box:(k,x,y,z,w,h,d)=>{
    for(const i of [-1,1])for(const j of [-1,1])inside(x+i*w/2,z+j*d/2);
  },cyl(){},sign:t=>signs.push(t),solid:(x,z,w,d)=>walls.push([x-w/2,z,x+w/2,z],[x,z-d/2,x,z+d/2])});
  assert.deepEqual(signs,['','','','','','','','','','P']);
  assert.ok(batch.nv>1200);
  for(let i=0;i<batch.nv;i++)inside(batch.P[3*i],batch.P[3*i+2]);
  assert.ok(walls.some(([x,z])=>Math.hypot(x-courtTower[0],z-courtTower[1])<3.2));
  for(const [id,a,b] of [[224,35,742],[649,970,1681],[461,0,14]])
    for(let d=a;d<=b;d+=.25){
      const [x,z]=W.at(roads[id],d);
      for(const w of walls)assert.ok(seg(x,z,w.slice(0,2),w.slice(2))[0]>4);
    }
});

test('the last two bays north of the exit mast can reverse past the hedge',()=>{
  const hedge=[],solids=[],batch=new W.Buf();
  courtFurniture({...W,walls:[],buf:()=>batch,cyl(){},sign(){},
    box:(m,x,y,z,w,h,d)=>{if(m==='hedge'&&w===4.73&&z>374&&z<377)hedge.push([x,z,w,d])},
    solid:(...rect)=>solids.push(rect)});
  assert.equal(hedge.length,1);
  const [x,z,w,d]=hedge[0];
  assert.ok(z-d/2>374.78&&Math.abs(z+d/2-376.34)<1e-6);
  assert.ok(solids.some(rect=>rect.every((v,i)=>v===hedge[0][i])));
  const pair=cars.filter(([X,Z])=>Z===3735&&Math.abs(X+4841)<30);
  assert.deepEqual(pair.map(t=>[t[0],t[3],D.qiBays.paint.get(t).parkModel]),[[-4869,157,1],[-4814,-157,2]]);
  for(const [X,Z,,angle] of pair)for(let i=-42;i<=13;i++){
    const a=X/10+i*.2*Math.sin(angle/100),b=Z/10+i*.2*Math.cos(angle/100);
    const gap=Math.hypot(Math.max(0,Math.abs(a-x)-w/2),Math.max(0,Math.abs(b-z)-d/2));
    assert.ok(gap>1.07,[a,b,gap].join());
  }
});

test('both rows and kerbside pockets clear the bus lane without parking avoidance',()=>{
  const blocked=obstructedParking(D.items),things=spatialHash(8);
  assert.equal(line.length,74);
  assert.equal(cars.length,277);
  for(const t of cars){
    const [X,Z,,a]=t,x=X/10,z=Z/10,s=a/100;
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,s));
    assert.ok(cross.every(([u,v,r])=>Math.hypot(x-u,z-v)>r+4.6));
    assert.ok(D.qiBays.paint.has(t));
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=x+i*2.55*Math.sin(s)+j*1.05*Math.cos(s),v=z+i*2.55*Math.cos(s)-j*1.05*Math.sin(s);
      inside(u,v);
      for(const [p,q,r] of roadH.get(u,v))if(r.c<8)assert.ok(seg(u,v,p,q)[0]>2.35);
    }
    things.put(x-3,z-3,x+3,z+3,{x,z,s,k:4});
  }
  const dodge=parkedAvoidance(things,x=>x);
  for(const [id,a,b] of [[224,35,742],[649,970,1681]]){
    for(let d=a;d<=b;d+=.125){
      const [X,Z,u,v,x,z]=laneTarget({r:roads[id],d,dir:1,plan:{}});
      assert.deepEqual(dodge(X,Z,u,v,x,z,2.4),[X,Z]);
    }
  }
});

test('the two halves align while the gate drive has only the westbound arrow at its mouth',()=>{
  const stale=roads.with(461,{...roads[461],p:[[0,0]]});
  assert.ok(!courtRoads(stale));
  assert.ok(!marks.has(roads[461]));
  for(const [i,d] of courtStripes){
    assert.ok(marks.get(roads[i]).includes(d));
    assert.ok(Math.abs(W.at(roads[i],d)[1]-103.9)<.002);
    assert.ok(!zebraCrossings(stale).get(roads[i])?.includes(d));
  }
  const all=speedHumps(roads,roadH,cross),lift=humpField(all);
  const t=all.find(t=>t.r.i===224&&t.d===727.5);
  assert.ok(t.centred&&t.table&&t.count===12);
  for(const v of [-3.82,0,3.82]){
    assert.equal(lift(...t.point(0,v)),.05);
    assert.equal(lift(...t.point(8.202,v)),0);
  }
  assert.ok(!speedHumps(roads,roadH,[[t.x,t.z,4.7]]).some(s=>s.r===t.r&&s.d===t.d));
});

for(const compact of [true,false])test('all wheel samples land on paved triangles in '+(compact?'compact':'full'),()=>{
  const X=[],Z=[],scene=new T.Scene();
  for(const [x,z,,s] of cars)for(const u of [-.94,.94])for(const v of [-1.65,1.65]){
    X.push(.1*x+u*Math.cos(s/100)+v*Math.sin(s/100));
    Z.push(.1*z-u*Math.sin(s/100)+v*Math.cos(s/100));
  }
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries()){
    // The compact carriageway is a single 9.4 m span. The terrain
    // under it changes slope under the south row. Reconstruct the
    // triangle under each of these tyres to check actual contact.
    const x=X[i],z=Z[i],height=courtLift(x,z);
    if(!height&&z>205){
      const r=roads[x< -484.5?649:224],u=x< -484.5?z+873.04:839.6-z;
      const [a,b,tx,tz]=W.at(r,3*Math.floor(u/3)+1.5);
      const point=(d,v)=>[a+d*tx-v*tz,b+d*tz+v*tx];
      const cell=roadCell(point,r.w,W.ground,compact);
      const d=(x-a)*tx+(z-b)*tz,v=(z-b)*tx-(x-a)*tz;
      assert.ok(Math.abs(d)<=1.5&&Math.abs(v)<r.w/2,[x,z,v,d,u].join());
      assert.ok(Math.abs(y-cell(d,v,.15)[1])<.001,[x,z,y,cell(d,v,.15)[1]].join());
      continue;
    }
    const h=height||.15;
    assert.ok(Math.abs(y-W.ground(X[i],Z[i])-h)<.022,[i,X[i],Z[i],h,y-W.ground(X[i],Z[i])].join());
  }
});

test('the school-side mast has two coloured pairs, the south notice and west leg plates',()=>{
  const [x,z]=courtTower, boxes=[], b=new W.Buf(), solids=[];
  courtFurniture({...W,walls:[],buf:()=>b,sign(){},cyl(){},
    box:(...a)=>{if(Math.abs(a[3]-z)<4)boxes.push(a)},
    solid:(...a)=>{if(Math.abs(a[1]-z)<4)solids.push(a)}});
  const signs=boxes.filter(a=>a[6]===.012);
  assert.deepEqual(signs.map(a=>[Math.sign(a[1]-x),Math.sign(a[3]-z),a[7]]),
    [[-1,-1,'#b6922f'],[1,-1,'#982e32'],[-1,1,'#34538c'],[1,1,'#2e6759']]);
  assert.ok(boxes.some(a=>a[7]==='#bab8aa'&&a[1]===x&&a[3]>z));
  assert.equal(boxes.filter(a=>a[7]==='#e4e4d6'&&a[1]<x).length,2);
  assert.deepEqual(solids,[[x,z,5.79,6.46]]);
});
