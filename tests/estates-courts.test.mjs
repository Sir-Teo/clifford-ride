import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {estatesCourtPlan,makeEstatesCourts,courtMap,courtBlocked,courtLift} from '../estates-courts.js';

W.setData(data);
W.prepRoads();
const ids=[5771,5782,5784],site=estatesCourtPlan(data);
const parts=[],tops=[],walls=[],mesh={};
const plants=makeEstatesCourts({ground:W.ground,lin:W.lin,box:(...a)=>parts.push(a),
  buf:k=>mesh[k]??=new W.Buf(),walls,tops},site);
const near=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);

test('all three source records have to match and are preserved',()=>{
  assert.equal(tops.length,3);
  assert.deepEqual(site.plan.map(b=>b[1]),[4,4,5]);
  for(const [i,k] of ids.entries()){
    const b=data.buildings[k],next=site.plan[i],t=tops[i];
    assert.equal(site.old[i],b);
    assert.notDeepEqual(next[4],b[4]);
    assert.deepEqual(next.slice(0,4),b.slice(0,4));
    assert.equal(next[5],b[5]);
    assert.ok(next[4].every(Number.isInteger));
    assert.deepEqual(t.p,W.pts(next[4]));
    assert.ok(t.estatesSchool&&t.floors===b[1]&&t.top>t.lo+3.6*t.floors);
    const buildings=data.buildings.slice();
    buildings[k]=structuredClone(b);
    buildings[k][4][7]++;
    assert.equal(estatesCourtPlan({buildings}),null);
  }
  assert.equal(estatesCourtPlan({}),null);
});

test('paired bows and opposite stair returns leave both colour courts and two southern wells open',()=>{
  const area=t=>t.p.reduce((v,[x,z],i,p)=>{
    const [X,Z]=p[(i+1)%p.length];
    assert.ok(courtBlocked({x,z})&&W.roadGap(x,z)>8);
    assert.ok(tops.every(a=>a===t||!W.inside(a.p,x,z)));
    return v+(z*X-x*Z)/2;
  },0);
  const sizes=tops.map(area);
  near(sizes[0],sizes[1]);assert.ok(sizes[0]>1040&&sizes[2]>1600);
  for(const [j,x,z,side] of [[0,-732.5,-40.5,1],[1,-646.5,-42,-1]]){
    const p=tops[j].p;
    assert.ok(W.inside(p,x+8*side,z));
    assert.equal(courtLift(x+8*side,z,W.ground),0);
    assert.ok(!W.inside(p,x-8*side,z));
    assert.ok(W.inside(p,x+side*20.7,z));
    assert.ok(!W.inside(p,x+side*20.7,z+8));
  }
  assert.equal(courtMap.courts.length,4);
  for(const [i,[x,z]] of [[-732.5,-40.5],[-646.5,-42],[-710,40],[-668.8,40]].entries()){
    assert.ok(W.inside(courtMap.courts[i],x,z));
    assert.ok(tops.every(t=>!W.inside(t.p,x,z)));
    near(courtLift(x,z,W.ground)+W.ground(x,z),tops[Math.min(i,2)].lo);
  }
});

test('paving and four clear passages meet the exterior walk without a kerb',()=>{
  assert.equal(courtMap.decks.length,5);
  for(const [i,p] of courtMap.decks.entries()){
    const [[a,b],,[c,d]]=p,x=(a+c)/2;
    for(const [u,v] of p)assert.ok(courtLift(u,v,W.ground)>.081);
    near(courtLift(x,i?d:b,W.ground),.099);
    if(!i)continue;
    const entry=tops[Math.min(i-1,2)];
    const slab=parts.find(q=>q[1]===x&&q[4]===4&&q[5]>8);
    assert.ok(slab&&slab[2]-entry.lo>=3.3);
    for(let z=b-1;z<d;z+=.2){
      assert.ok(courtLift(x,z,W.ground)>.08);
      assert.ok(!W.inside(entry.p,x,z));
      for(const [X,Z,U,V] of walls){
        const dx=U-X,dz=V-Z;
        const t=Math.max(0,Math.min(1,((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz)));
        assert.ok(Math.hypot(X+dx*t-x,Z+dz*t-z)>1.9);
      }
    }
  }
  for(const [x,z] of [[-688,-40],[-689,-7],[-692,23],[-612,-41],[-711,64]]){
    assert.equal(courtLift(x,z,W.ground),0);
    assert.equal(courtBlocked({x,z}),false);
  }
});

test('court planting, paired reveals and glazing stay inside the designated envelopes',()=>{
  assert.equal(courtMap.beds.length,8);
  assert.equal(plants.filter(t=>t.k===0).length,4);
  for(const t of plants){
    assert.ok(courtBlocked(t)&&t.lift>0);
    assert.ok(courtMap.beds.some(p=>W.inside(p,t.x,t.z)));
    assert.ok(tops.every(s=>!W.inside(s.p,t.x,t.z)));
  }
  assert.ok(mesh.dquPane.nv>2300);
  for(const [,x,y,z,w,h,d] of parts){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&d>0&&h>0);
    assert.ok(y+h<=tops[z<0?0:2].top+.001);
    assert.ok(courtBlocked({x,z}),[x,z].join());
  }
  for(const b of Object.values(mesh)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
});
