import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {orchardPlan,orchardLine,orchardStairs} from '../haiqing-orchard-plan.js';
import {orchardGarden,orchardLift,orchardPaving} from '../haiqing-orchard.js';
import {fitHaiqing,approach} from '../haiqing-site.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {segmentDistance} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,r=W.roads[471],sites=D.haiqing.sites;
const zones=[W.pts(data.estate[0]),W.pts(data.zones[3][3])];
function inside(x,z){
  assert.ok(zones.every(p=>W.inside(p,x,z)),[x,z].join());
}

test('the brick garden keeps both map nodes and moves the parking onto 457',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.equal(orchardPlan(D,approach),D);
  assert.equal(orchardPlan(data,approach),data);
  const changed={...D,orchard:null};
  assert.equal(orchardPlan(changed,approach),changed);
  assert.deepEqual([r.c,r.w],[9,2.6]);
  assert.deepEqual([r.p[0],r.p.at(-1)],W.pts(data.roads[471][5]));
  assert.deepEqual(r.p,orchardLine);
  const q=map.roads[471];
  assert.deepEqual([q.c,q.w,q.p],[r.c,r.w,r.p]);
  assert.ok(Math.abs(r.len-113.641)<.001);
  const {bays,paint,narrow}=D.orchard;
  assert.deepEqual([bays.size,paint.size,narrow.size],[6,6,10]);
  assert.equal([...paint.values()].reduce((v,p)=>v+p.samplePaint,0),13);
  const inLane=([x,z])=>x<=-8045&&x>=-8810&&(z===1818||z===1930);
  assert.ok(!D.bays.some(inLane)&&!D.items.some(t=>t[2]===4&&inLane(t)));
  for(const b of bays){
    const [X,Z]=b,car=D.items.find(t=>t[0]===X&&t[1]===Z&&t[2]===4);
    assert.ok(car&&paint.has(car)&&D.bays.includes(b)&&narrow.has(b));
    assert.equal(car[3],Z===1836?471:157);
    for(const u of [-2.9,2.9])for(const v of [-1.398,1.398]){
      inside(X/10+u,Z/10+v);
      assert.equal(orchardLift(X/10+u,Z/10+v),0);
    }
  }
  const cut=W.kerbCuts(D.bays);
  for(let z=186;z<=188.8;z+=.1)assert.ok(cut(-794.1,z,W.roads[457],0));
});

test('four stair flights have intermediate landings, supported sills and flush joins to the garden',()=>{
  const entries=sites.filter(orchardStairs);
  assert.deepEqual(entries.map(s=>s.index),[24,25,26,27]);
  const steps=[];
  for(const d of entries){
    const s=fitHaiqing(d,ground),{flights,door}=entryLevels(s,ground);
    for(const p of s.p)inside(...p);
    assert.ok(Math.abs(s.reach-approach(s,data.roads).reach)<.006);
    const ns=flights.filter(t=>t[4]).map(t=>t[4]);
    steps.push(ns);
    assert.ok(flights[2][1]-flights[2][0]>=1);
    for(const [a,b,y,h,n] of flights)if(n){
      assert.ok((y-h)/n<.171&&(b-a)/n>.295);
    }
    for(const u of [-1.26,-.65,0,.65,1.26]){
      let last;
      const lip=s.reach+s.lane.slope*u+.039;
      for(let j=0;j<=600;j++){
        const v=door+(lip-door)*j/600;
        const x=s.x+s.fx*v+s.fz*u,z=s.z+s.fz*v-s.fx*u;
        const h=gardenEntryLift(x,z,sites,ground),y=h+ground(x,z);
        inside(x,z);
        assert.ok(h>.12);
        if(j)assert.ok(Math.abs(y-last)<.016);
        else assert.ok(Math.abs(y-s.base)<.0001);
        if(j===600)assert.ok(Math.abs(h-orchardLift(x,z))<.005);
        last=y;
      }
    }
  }
  assert.deepEqual(steps,[[3,3],[7,7],[7,7],[5,4]]);
});

test('both riding lines clear the gravel, post, carts and bicycles from end to end',()=>{
  const cells={},walls=[];
  const pair=(x,z,w,d,a=0)=>{
    const u=Math.cos(a),v=Math.sin(a);
    const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+(a*w*u+b*d*v)/2,z+(b*d*u-a*w*v)/2]);
    for(const [i,q] of p.entries()){
      inside(...q);
      walls.push([...q,...p[(i+1)%4]]);
    }
  };
  const env={...W,walls,mats:{yihuBond:{}},buf:k=>cells[k]??=new W.Buf(),
    V:(...p)=>new T.Vector3(...p),beam:(m,a,b)=>{inside(a.x,a.z);inside(b.x,b.z)},
    box:(m,x,y,z,w,h,d)=>{inside(x-w/2,z-d/2);inside(x+w/2,z+d/2)},
    cyl:(m,x,y,z)=>inside(x,z),solid:pair};
  orchardPaving(env);
  const beds=orchardGarden(env);
  assert.equal(walls.length,14);
  assert.ok(cells.yihuBond.nv>600&&cells.pave.nv>1300&&cells.metal.nv>2500);
  for(const {nv,P,U} of Object.values(cells)){
    assert.ok(U.subarray(0,nv*2).every(Number.isFinite));
    for(let i=0;i<3*nv;i+=3){
      inside(P[i],P[i+2]);
      assert.ok(Number.isFinite(P[i+1]));
    }
  }
  for(const p of beds)inside(p.x,p.z);
  for(let d=4;d<r.len-.08;d+=.04){
    const [x,z,u,v]=W.at(r,d);
    for(const t of [-.65,0,.65]){
      const X=x-v*t,Z=z+u*t;
      inside(X,Z);
      assert.equal(orchardLift(X,Z),.132,[d,t,X,Z].join());
      for(const [a,b,c,e] of walls)
        assert.ok(segmentDistance(X,Z,[a,b],[c,e])>.64);
    }
  }
});
