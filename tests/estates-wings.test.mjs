import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {estatesWingPlan,wingBlocked,wingLift,wingMap,makeEstatesWings} from '../estates-wings.js';

W.setData(data);
W.prepRoads();
const wing=estatesWingPlan(data),mesh={},parts=[],walls=[],tops=[];
const plants=makeEstatesWings({ground:W.ground,lin:W.lin,buf:m=>mesh[m]??=new W.Buf(),
  box:(...a)=>parts.push(a),cyl(){},walls,tops},wing);

test('the three hall replacements are guarded and the four new footprints remain unnamed',()=>{
  assert.deepEqual(wing.old,[5765,5780,5781].map(i=>data.buildings[i]));
  assert.equal(wing.plan.length,7);
  assert.equal(estatesWingPlan({}),null);
  assert.equal(estatesWingPlan({...data,roads:[]}),null);
  for(const i of [5765,5780,5781]){
    const buildings=data.buildings.slice(),b=buildings[i].slice();
    b[4]=b[4].slice();b[4][0]++;
    buildings[i]=b;
    assert.equal(estatesWingPlan({...data,buildings}),null);
  }
  assert.deepEqual(tops.map(t=>t.floors),[2,3,4,2,4,4,4]);
  for(const [i,t] of tops.entries()){
    assert.deepEqual(t.p,W.pts(wing.plan[i][4]));
    assert.equal(wing.plan[i][3],'');
    assert.ok(t.estatesSchool&&t.st===7&&t.top>t.lo+3.6*t.floors);
    assert.ok(t.p.every(([x,z])=>W.ground(x,z)<t.lo));
  }
});
test('courtyard voids remain open at grade, path connections clear and terrain lift continuous',()=>{
  for(const [x,z,X,Z] of [[-785,-39,-763,-39],[-780,-12,-780,3],[-780,42,-780,60],
    [-780,-67,-763,-67],[-660,-94.5,-655,-94.5],[-751.5,-82,-751.5,-75],[-608,-75,-608,-74]]){
    for(let j=1;j<100;j++){
      const u=x+(X-x)*j/100,v=z+(Z-z)*j/100;
      assert.equal(wingLift(u,v,W.ground),.12);
      assert.ok(tops.every(t=>!W.inside(t.p,u,v)),[u,v].join());
    }
  }
  for(const [x,z] of [[-799,0],[-780,15],[-751,12],[-594,-88]])assert.equal(wingLift(x,z,W.ground),0);
});
test('campus strip stays clear of road 243 and the east track',()=>{
  for(const p of [...wingMap.decks,...wingMap.beds,...tops.map(t=>t.p)]){
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(X-x,Z-z)/.5);
      for(let j=0;j<=n;j++){
        const a=x+(X-x)*j/n,b=z+(Z-z)*j/n;
        assert.ok(wingBlocked({x:a,z:b})&&W.roadGap(a,b)>2.7&&a< -599,[a,b].join());
      }
    }
  }
  for(const t of plants){
    assert.ok(wingBlocked(t));
    assert.ok(tops.every(s=>!W.inside(s.p,t.x,t.z)));
  }
  assert.ok(walls.every(a=>a.length===4&&a.every(Number.isFinite)));
  assert.ok(mesh.dquPane.nv>1000);
  assert.ok(parts.some(a=>a[7]==='#547e90'));
  for(const [,x,y,z,w,h,d] of parts)assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
  for(const b of Object.values(mesh)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
});
