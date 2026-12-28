import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {upperPlan,upperLine,upperAxis} from '../haiqing-upper-plan.js';
import {upperGarden,upperLift,upperPaving} from '../haiqing-upper.js';
import {haiqingBlocked,approach} from '../haiqing-site.js';
import {midX,annexLift} from '../haiqing-annex-plan.js';
import {obstructedParking} from '../parking-clearance.js';
import {blocksTravelLane,roadIndex,segmentDistance} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,r=W.roads[473],sites=D.haiqing.sites;
const zones=[W.pts(data.estate[0]),W.pts(data.zones[3][3])];
function inside(x,z){
  assert.ok(x> -895&&x< -779&&z>258&&z<284&&zones.every(p=>W.inside(p,x,z)),[x,z].join());
}
test('walk 473 keeps both nodes, the three stair toes and the white annex porch',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.equal(upperPlan(D,approach),D);
  assert.equal(upperPlan(data,approach),data);
  const changed={...D,haiqingUpper:null,roads:data.roads};
  assert.equal(upperPlan(changed,approach),changed);
  assert.deepEqual([r.c,r.w],[9,2.6]);
  assert.deepEqual([r.p[0],r.p.at(-1)],W.pts(data.roads[473][5]));
  assert.deepEqual(r.p,upperLine);
  const q=map.roads[473];
  assert.deepEqual([q.c,q.w,q.p],[r.c,r.w,r.p]);
  assert.ok(Math.abs(r.len-98.358)<.001);
  const stairs=sites.filter(s=>s.lane.i===473);
  assert.deepEqual(stairs.map(s=>s.index),[49,50,51]);
  for(const s of stairs){
    assert.equal(s.lane.c,9);
    const former=approach(s,data.roads);
    assert.ok(Math.abs(s.reach-former.reach)<.006);
    for(const u of [-1.27,0,1.27]){
      const v=s.reach+u*s.lane.slope+.039;
      const x=s.x+u*s.fz+v*s.fx,z=s.z-u*s.fx+v*s.fz;
      inside(x,z);
      assert.equal(upperLift(x,z),.132);
    }
  }
  for(const x of [midX-.64,midX,midX+.64]){
    assert.equal(upperLift(x,274.83),.132);
    assert.equal(annexLift(x,274.83),.161);
  }
  const cut=W.kerbCuts(D.bays);
  for(let z=270.6;z<=273.2;z+=.1)assert.ok(cut(-793.6,z,W.roads[457],0));
  assert.equal(upperLift(-794,270.2),0);
  assert.equal(upperLift(-800,270),0);
});

test('the four occupied spaces face 457 with no unsupported row along 473',()=>{
  const {bays,paint}=D.haiqingUpper;
  assert.equal(bays.size,4);
  assert.equal(paint.size,4);
  assert.equal([...paint.values()].reduce((v,p)=>v+p.samplePaint,0),5);
  const onWalk=([x,z])=>x<=-8010&&x>=-8790&&z>=2690&&z<=2705;
  assert.equal(data.items.filter(t=>t[2]===4&&onWalk(t)).length,11);
  assert.ok(!D.bays.some(onWalk)&&!D.items.some(t=>t[2]===4&&onWalk(t)));
  const blocked=obstructedParking(D.items),{roadH}=roadIndex(W.roads);
  const plants=D.items.filter(([x,z,k])=>k<4&&x>=-8020&&x<=-7910&&z>=2600&&z<2830);
  for(const b of bays){
    const [X,Z,A]=b,x=X/10,z=Z/10,s=A/100;
    const car=D.items.find(t=>t[0]===X&&t[1]===Z&&t[2]===4);
    assert.ok(car&&paint.has(car)&&car[3]===A&&A===157);
    assert.ok(D.bays.includes(b)&&!blocked(X,Z)&&!haiqingBlocked({x,z,k:4,s}));
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
      inside(x+u,z+v);
      assert.ok(W.roadGap(x+u,z+v)>.16);
    }
    for(const [a,b,k,m] of plants){
      const d=Math.hypot(Math.max(0,Math.abs(a-X)-29),Math.max(0,Math.abs(b-Z)-14));
      assert.ok(d>(k===2?m/10:2.7),[X,Z,a,b,d,m].join());
    }
  }
});

for(const compact of [true,false])test('brickwork, crossing, bin and cone keep both riding lines clear in '+(compact?'compact':'full'),()=>{
  const cells={},walls=[];
  const env={...W,walls,mats:{yihuBond:{}},buf:k=>cells[k]??=new W.Buf(),
    V:(...p)=>new T.Vector3(...p),beam:(m,a,b)=>{inside(a.x,a.z);inside(b.x,b.z)},
    box:(m,x,y,z,w,h,d)=>{inside(x-w/2,z-d/2);inside(x+w/2,z+d/2)},cyl:(m,x,y,z)=>inside(x,z)};
  upperPaving(env);
  const beds=upperGarden(env,compact);
  for(const b of beds)inside(b.x,b.z);
  assert.equal(walls.length,20);
  assert.ok(cells.yihuBond.nv>510&&cells.pave.nv>1100);
  for(const {nv,P,U} of Object.values(cells)){
    assert.ok(U.subarray(0,nv*2).every(Number.isFinite));
    for(let i=0;i<3*nv;i+=3){
      const [x,y,z]=P.slice(i,i+3);
      inside(x,z);
      assert.ok(Math.abs(y-ground(x,z))<.14);
    }
  }
  for(let d=4;d<r.len-.08;d+=.04){
    const [x,z,u,v]=W.at(r,d);
    for(const t of [-.65,0,.65]){
      const X=x-v*t,Z=z+u*t;
      inside(X,Z);
      assert.equal(upperLift(X,Z),.132);
      assert.ok(Math.abs(upperAxis(X)-Z)<.72);
      for(const [a,b,c,e] of walls)
        assert.ok(segmentDistance(X,Z,[a,b],[c,e])>.61,[X,Z,a,b,c,e].join());
    }
  }
});
