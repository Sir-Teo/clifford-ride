import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {boardFurniture} from '../fuyi-board.js';
import {boardRoads,boardStripes} from '../fuyi-crossings.js';
import {courtPlan,courtLift,courtPaving,courtCut} from '../fuyi-court.js';
import {roadIndex,seg} from '../navigation.js';
import {zebraCrossings,warningStrip} from '../tactile.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {laneMarks} from '../road-markings.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,estate=W.pts(data.estate[0]);
const marks=zebraCrossings(roads),cross=[];
for(const [r,ds] of marks)for(const d of ds)cross.push([...W.at(r,d).slice(0,2),r.w/2]);
const {roadH}=roadIndex(roads);

test('the four shelter feet, hydrant and both sign faces remain inside the residential junction',()=>{
  function inside(x,z){
    assert.ok(x>=-524&&x<=-434&&z>=398&&z<=546&&W.inside(estate,x,z),[x,z].join());
  }
  for(const x of [-524,-434])for(const z of [398,546]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>360);
  }
  const posts=[],words=[],path=[];
  const g=new Proxy({fillText:t=>words.push(t),lineTo:(u,v)=>path.push([u,v])},{get:(g,k)=>g[k]??(()=>{})});
  boardFurniture({...W,solid:(...p)=>posts.push(p),box:(k,x,y,z,w,h,d)=>{
    for(const s of [-1,1])for(const t of [-1,1])inside(x+s*w/2,z+t*d/2);
  },cyl:(k,x,y,z,r)=>inside(x+r,z+r),sign:(_,x,y,z,ry,w,h,opt)=>{
    inside(x,z);
    opt.draw(g,1,1);
    assert.equal(ry,x< -490?Math.PI/2:0);
  },buf:()=>({quad(a,b,c,d){for(const [x,,z] of [a,b,c,d])inside(x,z);}})});
  assert.deepEqual(words,['康怡雅园','5号站']);
  assert.equal(path[0][0],Math.min(...path.map(p=>p[0])));
  assert.equal(posts.length,11);
  const feet=posts.filter(([x,z])=>x> -469&&z>500);
  assert.equal(feet.length,4);
  assert.ok(feet.every(([x,z])=>courtLift(x,z)>=.258));
  for(const [x,z,w,d] of posts){
    assert.ok(Math.abs(z-527.8)>1.6+d/2);
    for(const [p,q,r] of roadH.get(x,z))if(r.c<8)
      assert.ok(seg(x,z,p,q)[0]>r.w/2+Math.hypot(w,d)/2);
    for(const [X,Z,,a] of D.fuyiCourt.cars){
      const u=X/10-x,v=Z/10-z,c=Math.cos(a/100),s=Math.sin(a/100);
      assert.ok(Math.abs(u*c-v*s)>1.05+w/2||Math.abs(u*s+v*c)>2.55+d/2);
    }
  }
  const south=D.fuyiCourt.cars.filter(t=>t[1]>4052&&t[1]<5430);
  assert.equal(south.length,61);
  assert.equal(D.fuyiCourt.line.filter(t=>t[1]>4052&&t[1]<5430).length,15);
  const obsolete={...D,fuyiCourt:null,roads:D.roads.with(476,[7,5.5,0,1,'',[0,0]])};
  assert.equal(courtPlan(obsolete),obsolete);
});

test('pair of zebra halves links the median south of 477 and both yellow tables register wheel contact',()=>{
  assert.ok(boardRoads(roads));
  const old=roads.with(477,{...roads[477],p:[[0,0]]});
  assert.ok(!boardRoads(old));
  const obsolete=zebraCrossings(old),stripes=[];
  for(const [i,d] of boardStripes){
    const r=roads[i];
    assert.ok(marks.get(r).includes(d));
    assert.ok(!obsolete.get(r)?.includes(d));
    assert.ok(Math.abs(W.at(r,d)[1]-527.8)<.002);
    for(const s of [-1,1])assert.equal(warningStrip(r,d,s,()=>false,()=>false),undefined);
    assert.ok(!laneMarks(r,marks.get(r)).some(([a,b])=>a<d+1.6&&b>d-1.6));
  }
  courtPaving({...W,buf:k=>({quad(a,b,c,d){
    if(k==='plain'&&Math.abs(a[2]-529.4)<.001)stripes.push([a,b,c,d]);
  }})},roads[649]);
  assert.equal(stripes.length,7);
  const all=speedHumps(roads,roadH,cross),lift=humpField(all);
  for(const [i,d,z] of [[649,1351.5,478.46],[224,304.5,535.1]]){
    const t=all.find(t=>t.r.i===i&&t.d===d);
    assert.ok(t.table&&t.centred&&t.count===12&&Math.abs(t.z-z)<.01);
    for(const v of [-3.8,-1.9,0,1.9,3.8]){
      assert.equal(lift(...t.point(0,v)),.05);
      assert.equal(lift(...t.point(2,v)),0);
    }
    assert.ok(!laneMarks(t.r,marks.get(t.r)).some(([a,b])=>a<d+1&&b>d-1));
    assert.ok(!speedHumps(roads,roadH,[[t.x,t.z,4.7]]).some(s=>s.r===t.r&&s.d===d));
    assert.ok(!speedHumps(old,roadH,cross).some(s=>s.r===t.r&&s.d===d));
  }
});

for(const compact of [true,false])test('both short one-way crossings have continuous surfaces in '+(compact?'compact':'full'),()=>{
  const scene=new T.Scene(),X=[],Z=[];
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  for(const [i,z] of [[476,498.35],[477,523.2]]){
    assert.equal(roads[i].one,1);
    for(let j=0;j<=96;j++)for(let q=-9;q<=9;q++){
      const x=-498+.25*j;
      if(x> -496.6)assert.ok(courtCut(roads[i],x,z));
      X.push(x);Z.push(z+q*.25);
    }
  }
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries()){
    const h=y-W.ground(X[i],Z[i]);
    assert.ok(h>.095&&h<.19,[X[i],Z[i],h].join());
  }
});
