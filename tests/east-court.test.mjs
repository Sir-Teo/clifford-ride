import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {eastCourtModel,makeEastCourt,eastCourtLift,eastCourtBlocked,eastCourtMap} from '../east-court.js';

W.setData(data);
W.prepRoads();
const mesh={},tops=[],walls=[],solids=[],parts=[],goals=[];
const plants=makeEastCourt({...W,walls,tops,buf:m=>mesh[m]??=new W.Buf(),box:(...q)=>parts.push(q),
  cyl(){},sign(){},solid:(...q)=>solids.push(q),schoolGoal:(...q)=>goals.push(q)});
test('the uphill court is additive, unnamed and guarded against a future survey',()=>{
  const d=eastCourtModel(data),plan=d.eastCourt.plan;
  assert.equal(eastCourtModel(d),d);
  assert.equal(d.buildings,data.buildings);
  assert.equal(plan.length,1);
  assert.deepEqual(plan[0].slice(0,4),[5,3,1,'']);
  assert.equal(d.pois,data.pois);
  assert.deepEqual(W.D.eastCourt.plan,plan);
  for(const raw of [{...data,roads:[]},{...data,estate:[]},{...data,areas:[]},
    {...data,buildings:[...data.buildings,...plan]}])assert.equal(eastCourtModel(raw),raw);
  assert.deepEqual(makeEastCourt({D:{}}),[]);
  assert.equal(tops.length,1);
  assert.ok(tops[0].eastCourt&&tops[0].name===''&&tops[0].floors===3);
  assert.deepEqual(tops[0].p,W.pts(plan[0][4]));
  assert.equal(eastCourtMap.pools.length,0);
});

test('the upper terrace stays inside the estate, clear of the road and lower garden',()=>{
  const estate=W.pts(data.estate[0]);
  for(const p of [...eastCourtMap.decks,...eastCourtMap.beds,...eastCourtMap.courts,tops[0].p]){
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(X-x,Z-z));
      for(let k=0;k<=n;k++){
        const a=x+(X-x)*k/n,b=z+(Z-z)*k/n;
        assert.ok(W.inside(estate,a,b)&&eastCourtBlocked({x:a,z:b})&&W.roadGap(a,b)>.3,[a,b].join());
        const lift=eastCourtLift(a,b,W.ground);
        assert.equal(lift,.12);
        if(b>=644)assert.ok(Math.abs(W.ground(a,b)+lift-tops[0].lo)<.001);
      }
    }
  }
  for(const [x,z] of [[728,711],[780,640],[649,810],[874,694]]){
    assert.equal(eastCourtLift(x,z,W.ground),0);
    assert.equal(eastCourtBlocked({x,z}),false);
  }
});

test('doors under the blue canopy, pitch and planted beds have usable clearances',()=>{
  assert.equal(goals.length,2);
  const p=tops[0].p,pitch=eastCourtMap.courts[0];
  assert.deepEqual(goals.map(g=>g[3]),[-1,1]);
  for(const [x,y,z] of goals)assert.ok(W.inside(pitch,x,z)&&Math.abs(y-tops[0].lo)<.03);
  for(const [x,z,w,d] of solids){
    assert.ok(!W.inside(p,x,z)&&!W.inside(pitch,x,z));
    assert.ok(x+w/2<781||x-w/2>784||z-d/2>=660,[x,z,w,d].join());
  }
  for(const t of plants.filter(t=>t.k<3)){
    assert.ok(!W.inside(p,t.x,t.z)&&!W.inside(pitch,t.x,t.z));
    assert.ok(eastCourtMap.beds.some(b=>W.inside(b,t.x,t.z)));
  }
  for(let x=780;x<=854;x+=.5)if(x>811&&x<841){
    assert.ok(!W.inside(p,x,689));
    assert.equal(eastCourtLift(x,689,W.ground),.12);
  }
});

test('the stepped envelope, galleries and roof frames emit finite indexed geometry',()=>{
  assert.ok(mesh.dquPane.nv>500&&mesh.rail.nv>12);
  for(const [,x,y,z,w,h,d] of parts)assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
  assert.ok(walls.length>=tops[0].p.length&&walls.every(w=>w.length===4&&w.every(Number.isFinite)));
  for(const b of Object.values(mesh)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
});
