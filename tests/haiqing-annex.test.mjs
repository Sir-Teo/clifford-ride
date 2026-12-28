import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {haiqingAnnex} from '../haiqing-annex.js';
import {midX,north,south,annexRoof,annexRing,annexLift,annexPlan,annexPath} from '../haiqing-annex-plan.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,estate=W.pts(D.estate[0]),zone=W.pts(D.zones[3][3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
const cells={},boxes=[],fittings=[],env={...W,walls:[],tops:[],canopyLamps:[],
  buf:m=>cells[m]??=new W.Buf(),box:(...args)=>boxes.push(args),
  cyl:(m,x,y,z)=>fittings.push([x,y,z]),V:(...args)=>args,
  beam:(m,a,b)=>fittings.push(a,b)};
const plants=haiqingAnnex(env);

test('the separate two-floor roof by 海晴居 51 matches the map and a changed plan takes precedence',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.ok(D.haiqingAnnex);
  assert.deepEqual(env.tops,[annexRoof(ground)]);
  const i=map.footprints.findIndex(p=>p[0][0]===annexRing[0][0]&&p[0][1]===north);
  assert.deepEqual(map.footprints[i],annexRing);
  assert.equal(map.D.floorsByRoof[i],2);
  const absent={...D,haiqingAnnex:false};
  const ring=annexRing.flat().map(x=>Math.round(x*10));
  const existing={...absent,buildings:[...D.buildings,[2,0,'',0,ring]]};
  assert.equal(annexPlan(existing),existing);
  assert.equal(annexPlan(D),D);
  assert.ok(!annexPlan({...absent,estate:[[1,2,3,4]]}).haiqingAnnex);
  assert.ok(!annexPlan({...absent,zones:[]}).haiqingAnnex);
  assert.deepEqual(haiqingAnnex({D:absent}),[]);
  for(const [x,z] of annexRing){
    assert.ok(ground(x,z)>env.tops[0].lo&&ground(x,z)+6<env.tops[0].top);
    assert.ok(W.roadGap(x,z)>2.6);
  }
});

test('casements, glass blocks, roof, two porches, lamp and beds fit the interior and existing batches',()=>{
  assert.equal(cells.tile.nv,16);
  assert.equal(cells.foyer.nv,260);
  assert.equal(cells.metal.nv,980);
  assert.equal(env.canopyLamps.length,5);
  assert.equal(env.walls.length,9);
  assert.equal(plants.length,29);
  let vertices=0;
  for(const {P,nv,U,I,ni} of Object.values(cells)){
    vertices+=nv;
    assert.ok(P.subarray(0,3*nv).every(Number.isFinite));
    assert.ok(U.subarray(0,2*nv).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++)inside(P[3*i],P[3*i+2]);
  }
  assert.ok(vertices<1800&&boxes.length<350);
  for(const [,x,,z,w,h,d,,a=0] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      inside(x+i*w*Math.cos(a)+j*d*Math.sin(a),z+j*d*Math.cos(a)-i*w*Math.sin(a));
  }
  for(const [x,y,z] of fittings){inside(x,z);assert.ok(Number.isFinite(y))}
  for(const {x,z} of plants)inside(x,z);
});

test('both paths cut the matching kerb and keep the approach clear of walls, trees and the two parked rows',()=>{
  const cut=W.kerbCuts(D.bays);
  assert.ok(cut(-793.5,293.56,W.roads[457],0)&&cut(midX,274.89,W.roads[473],0));
  assert.equal(annexLift(midX,290),0);
  assert.equal(annexLift(-795,292.49),0);
  assert.equal(annexLift(-795,294.62),0);
  const near=D.items.filter(([x,z])=>x>=-8090&&x<=-7910&&z>=2710&&z<=3010);
  function check(x,z,h){
    inside(x,z);
    assert.equal(annexLift(x,z),h);
    for(const wall of env.walls)assert.ok(segmentDistance(x,z,wall.slice(0,2),wall.slice(2))>.52);
    for(const [X,Z,k,s] of near){
      if(k===4){
        const dx=x-X/10,dz=z-Z/10,a=s/100;
        assert.ok(Math.abs(dx*Math.sin(a)+dz*Math.cos(a))>2.94||
          Math.abs(dx*Math.cos(a)-dz*Math.sin(a))>1.59);
      }else assert.ok(Math.hypot(X/10-x,Z/10-z)>(k===2?s/100+.32:.6));
    }
  }
  for(const d of [-.35,0,.35]){
    for(let z=274.83;z<north-.6;z+=.06)check(midX+d,z,.161);
    for(let i=1;i<annexPath.length;i++){
      const [a,l,r]=annexPath[i-1],[b,L,R]=annexPath[i];
      for(let t=0;t<1;t+=.04)check(a+t*(b-a),((l+r)*(1-t)+(L+R)*t)/2+d,.152);
    }
    for(let z=south+.61;z<295.36;z+=.05)check(midX+d,z,.152);
  }
});
