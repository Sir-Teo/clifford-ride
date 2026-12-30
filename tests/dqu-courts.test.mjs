import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {archCourt,dquCourts,dquApron} from '../dqu-courts.js';
import {dquStreet} from '../dqu-street.js';
import {dquSiteIndex} from '../dqu-site.js';
import {dquBuilding} from '../dqu-elevation.js';
import {dquWalks} from '../dqu-walks.js';
import {obstructedParking} from '../parking-clearance.js';
import {roadIndex} from '../navigation.js';
import {mapPlans} from '../ride-charts.js';

W.setData(raw);
W.prepRoads();
const homes=[...dquSiteIndex(W.D,W).values()].filter(t=>archCourt(t)&&t.door.x<940);
const estate=W.pts(raw.estate[0]);
const {cars,parallel}=W.D.dquCourts;
const {nearRoad}=roadIndex(W.roads);
const bounds=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());

test('福华十七街 and 十八街 stay inside the estate on both verges',()=>{
  for(const id of [258,709]){
    const r=W.roads[id];
    assert.equal(r.w,5.5);
    for(let d=0;d<=r.len+.25;d+=.25){
      const [x,z,u,v]=W.at(r,Math.min(r.len,d));
      for(const k of [-2.75,0,2.75])bounds(x-k*v,z+k*u);
    }
  }
  assert.equal(dquCourts(W.D),W.D);
  const changed={...W.D,dquCourts:null};
  assert.equal(dquCourts(changed),changed);
});

test('twenty three-storey sections have two arches, a matching roof and a clear path to the kerb',()=>{
  assert.deepEqual(homes.map(t=>t.members[0]),[1374,1376,1378,1380,1382,1391,1396,1399,1402,1403,
    1455,1456,1457,1458,1459,1460,1461,1462,1463,1464]);
  const plans=mapPlans(W);
  for(const dqu of homes){
    const {base,p,door,members:[bi]}=dqu,t=roofs.find(t=>t.p.join()===p.join());
    assert.ok(t.flat&&t.floors===3&&Math.abs(t.top-base-10.03)<.006);
    assert.equal(map.D.floorsByRoof[plans.indexOf(W.D.buildings[bi])],3);
    const cells={},fits=[],buf=m=>cells[m]??=new W.Buf();
    dquBuilding(dqu,{...W,bi,base,lo:base-1.25,buf,fits});
    let curves=0;
    for(const [name,{P,nv}] of Object.entries(cells))for(let j=0;j<nv;j++){
      const [x,y,z]=P.subarray(3*j,3*j+3);
      bounds(x,z);
      assert.ok(y<base+10.031);
      if(name==='foyer'&&j%4===0&&Math.abs(y-base-4.841)<.001){
        const u=(x-door.x)*door.dx+(z-door.z)*door.dz;
        const v=(x-door.x)*door.nx+(z-door.z)*door.nz;
        assert.ok(Math.abs(v-.81)<.001&&Math.abs(Math.abs(u)-2.986)<1.58);
        curves++;
      }
    }
    assert.equal(curves,36);
    let quads=0;
    dquWalks([{dqu}],{...W,items:W.D.items,bays:W.D.bays,buf:()=>({quad(){quads++}})});
    assert.ok(quads>0);
  }
});

test('fifteen angled and eighteen parallel cars clear trunks, approaches and the nominal riding line',()=>{
  const props=[],walls=[],pads=[];
  dquStreet({...W,walls,box:(...a)=>props.push(a),cyl:(...a)=>props.push(a),sign:(...a)=>props.push(a),
    buf:m=>({nv:0,v(x,y,z){bounds(x,z)},tri(){},quad(...points){
      const q=points.slice(0,4);
      for(const [x,,z] of q)bounds(x,z);
      if(m==='lane')pads.push(q.map(([x,,z])=>[x,z]));
    }})});
  for(const [,x,,z] of props)bounds(x,z);
  for(const [x,z] of walls)assert.ok(W.roadGap(x,z)>.06);
  const bike=walls.find(([x,z,X,Z])=>Math.abs((x+X)/2-887.42)<.01&&Math.abs((z+Z)/2-39.87)<.01);
  assert.ok(bike&&Math.min(bike[0],bike[2])>887&&Math.min(bike[1],bike[3])>39);
  assert.equal(cars.length,15);
  assert.equal(parallel.length,18);
  const hit=obstructedParking(W.D.items);
  for(const row of [...cars,...parallel]){
    const [X,Z,,a]=row,x=X/10,z=Z/10,c=Math.cos(a/100),s=Math.sin(a/100);
    assert.ok(W.D.items.includes(row)&&!hit(X,Z));
    const i=z<0?258:709;
    assert.ok(dquApron(x,z,i));
    for(const u of [-1.2,1.2])for(const v of [-2.6,2.6]){
      const px=x+u*c+v*s,pz=z-u*s+v*c;
      bounds(px,pz);
      assert.ok(nearRoad(px,pz,r=>r.i===i).d>.74);
    }
    for(const u of [-.87,.87])for(const v of [-1.44,1.44]){
      const px=x+u*c+v*s,pz=z-u*s+v*c;
      if(nearRoad(px,pz,r=>r.i===i).d<2.72)continue;
      assert.ok(pads.some(p=>W.inside(p,px,pz)),'unsupported wheel '+[x,z,px,pz]);
    }
  }
});
