import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {medianGap} from '../fuyi-open.js';
import {roadCell} from '../road-surface.js';
import {courtLift,courtCut} from '../fuyi-court.js';
import {roadIndex,seg} from '../navigation.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {laneMarks} from '../road-markings.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{roadH}=roadIndex(roads),estate=W.pts(data.estate[0]);
const cars=D.fuyiCourt.cars.filter(t=>t[1]>6750);
const inside=(x,z)=>assert.ok(x>=-506&&x<=-459&&z>=669&&z<=751&&W.inside(estate,x,z),[x,z].join());
const posts=[],batch=new W.Buf(),beams=[];
medianGap({...W,solid:(...t)=>posts.push(t),buf:()=>batch,V:(...p)=>p,
  beam:(k,a,b)=>beams.push(a,b),
  box:(k,x,y,z,w,h,d)=>{
    const r=Math.hypot(w,d)/2;
    inside(x-r,z-r);
    inside(x+r,z+r);
  },cyl:(k,x,y,z,r,h,c,n,w=r)=>inside(x+Math.max(r,w),z+Math.max(r,w))});

test('the twin arm, two rail feet and striped posts flank the clear opening south of Third Street',()=>{
  for(const [x,,z] of beams)inside(x,z);
  for(let i=0;i<batch.nv;i++)inside(batch.P[i*3],batch.P[i*3+2]);
  assert.equal(posts.filter(t=>t[2]===.322).length,10);
  assert.equal(posts.filter(t=>t[2]===1.587).length,2);
  assert.equal(posts.filter(t=>t[2]===.15).length,8);
  assert.ok(posts.some(([x,z])=>x===-483.13&&z===722.52));
  for(const [x,z,w,d,a=0] of posts){
    const dx=Math.abs(w*Math.cos(a))/2+Math.abs(d*Math.sin(a))/2;
    const dz=Math.abs(w*Math.sin(a))/2+Math.abs(d*Math.cos(a))/2;
    assert.ok(z+dz<725||z-dz>730.5||x+dx< -497);
    for(const [p,q,r] of roadH.get(x,z))if(r.c<8)
      assert.ok(seg(x,z,p,q)[0]>r.w/2+Math.hypot(w,d)/2);
    for(const [X,Z,,yaw] of cars){
      const east=Math.abs(yaw)===157;
      assert.ok(Math.abs(X/10-x)>dx+(east?2.55:1.07)||Math.abs(Z/10-z)>dz+(east?1.07:2.55),[x,z,X,Z].join());
    }
  }
  assert.equal(cars.length,30);
  const paints=cars.map(t=>D.qiBays.paint.get(t));
  assert.equal(paints.filter(t=>t.samplePaint).length,11);
  assert.equal(paints.filter(t=>t.silverCover).length,1);
  assert.ok(paints.some(t=>t.parkModel===6&&t.c[0]>.9&&t.c[1]>.7));
  assert.equal(cars.filter(t=>Math.abs(t[3])===157).length,21);
  assert.ok(!D.items.some(([x,z,k])=>z>7248&&z<7305&&x> -4960&&x< -4705));
});

test('the two opposite tables have continuous wheel response and no overpaint, including the eastern drain',()=>{
  const rows=speedHumps(roads,roadH,[]),lift=humpField(rows);
  const stale=roads.with(492,{...roads[492],p:[[0,0]]});
  for(const [i,d,z] of [[649,1588.5,715.46],[224,97.5,742.1]]){
    const r=roads[i],s=rows.find(t=>t.r===r&&t.d===d);
    assert.ok(s.table&&s.centred&&s.count===12&&Math.abs(s.z-z)<.01);
    assert.ok(!speedHumps(stale,roadH,[]).some(t=>t.r===r&&t.d===d));
    assert.ok(!laneMarks(r).some(([a,b])=>a<d+1&&b>d-1));
    for(const v of [-3.81,-1.09,0,1.09,3.81]){
      assert.equal(lift(...s.point(0,v)),.05);
      for(const u of [-1,1]){
        assert.ok(lift(...s.point(.45*u,v))>0);
        assert.equal(lift(...s.point(1.01*u,v)),0);
      }
    }
    for(const [X,Z] of cars)assert.ok(Math.abs(Z/10-z)>2.04||Math.abs(X/10-s.x)>6.65);
  }
  const sides=[];
  W.streetDrains(roads[224],()=>false,(_,p,d,side)=>{
    if(d!==97.5)return;
    sides.push(side);
    for(const u of [-.425,.425])for(const v of [.04,.59]){
      const [x,,z]=p(u,v);assert.equal(lift(x,z),0);
    }
  });
  assert.deepEqual(sides,[-1,1]);
});

for(const compact of [true,false])test('the full turn and outer row across the east kerb stay flush in '+(compact?'compact':'full'),()=>{
  const X=[],Z=[],scene=new T.Scene();
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  for(let z=725.3;z<=730.2;z+=.21)for(let x=-492.85;x< -474;x+=.17){
    X.push(x);Z.push(z);
  }
  for(let z=675.2;z<747.93;z+=.18)for(const [id,d,s] of [[649,z+873.04,1],[224,839.6-z,-1]]){
    const [x]=W.at(roads[id],d);
    for(const v of [4.68,4.71,4.75,4.84,5.03,5.51]){
      const a=x+s*v;
      assert.ok(courtCut(roads[id],a,z));
      if(v>4.7)assert.equal(courtLift(a,z),.148);
      X.push(a);Z.push(z);
    }
  }
  const y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,Y] of y.entries()){
    const x=X[i],z=Z[i],h=Y-W.ground(x,z);
    if(compact&&(x< -487.1||x> -479.48)){
      // Compact spans the whole road in one cell. Compare against
      // that plane, allowing for the two raised manhole covers.
      const west=x< -487.1,r=roads[west?649:224],d=west?873.04+z:839.6-z;
      const [a,b,u,v]=W.at(r,3*Math.floor(d/3)+1.5);
      const cell=roadCell((s,o)=>[a+s*u-o*v,b+s*v+o*u],r.w,W.ground,true);
      const q=(x-a)*u+(z-b)*v,j=(z-b)*u-(x-a)*v;
      assert.ok(Math.abs(Y-cell(q,j,.15)[1])<.014,[x,z,h].join());
    }else assert.ok(Math.abs(h-.148)<.025,[x,z,h].join());
    if(z===Z[i-1]&&Math.abs(x-X[i-1])<.20)assert.ok(Math.abs(Y-y[i-1])<.024);
  }
});
