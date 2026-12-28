import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {diewuSite} from '../diewu-site.js';
import {walkupPlan} from '../diewu-elevation.js';
import {planDiewuDoors,diewuDoors} from '../diewu-doors.js';
import {compactKangyi} from '../kangyi-compact.js';
import {kangyiCanopy} from '../kangyi-canopy.js';
import {kangyiVerge} from '../kangyi-verge.js';
import {northCourt,gardenStair,northOpening,northVerge} from '../kangyi-north.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,pts,ground,roadGap,inside}=W;
const district=pts(D.zones[7][3]),estate=pts(D.estate[0]);
const within=(x,z)=>assert.ok(inside(estate,x,z)&&inside(district,x,z),[x,z].join());
const ids=[992,963,964,990,986,987,985,988,989];
const homes=ids.map(id=>{
  const b=D.buildings[id],diewu=diewuSite(b),p=pts(b[4]);
  const roof=roofs.find(t=>p.join()===t.p.join()||p.toReversed().join()===t.p.join());
  return {...roof,diewu,id};
});
const blocked=planDiewuDoors(homes,{ground,roadGap,items:D.items});
const mesh={},compact=[],boxes=[],env={...W,walls:compact,tops:[],fits:[],
  box:(...a)=>boxes.push(a),buf:m=>mesh[m]??=new W.Buf()};
compactKangyi(env,homes);

test('Only three paired wings use the 3.9 m inset facing the garden',()=>{
  assert.equal(D.northVerge,true);
  assert.deepEqual(D.buildings.flatMap(b=>diewuSite(b)?.northRow??[]).sort((a,b)=>a-b),ids.toSorted());
  assert.equal(env.tops.length,9);
  const cut=W.kerbCuts([]);
  for(const {p,diewu:d,walkup:e,id,lo,top} of homes){
    assert.ok(p.every(q=>inside(estate,...q)&&inside(district,...q))&&Math.abs(top-lo-19.6)<.02);
    assert.equal(northCourt(489,p),id);
    assert.equal(northCourt(490,p),undefined);
    assert.equal(northCourt(489,p.toReversed()),undefined);
    const garden=[992,988,989].includes(id),road=W.roads[d.roadIndex];
    assert.equal(!!gardenStair(id,p),garden);
    assert.equal(road.i,garden?490:489);
    assert.ok(garden?e.nz===1&&e.depth>19.9&&e.depth<21.3:e.nz<-.99&&e.depth<3.4);
    assert.equal(e.hits.length,0);
    const plan=walkupPlan(p,d,e);
    assert.equal(plan.filter(t=>t.sideDoor!==-1).length,1);
    if(garden){
      assert.ok(e.inset&&e.width>2.19&&e.width<2.31);
      assert.deepEqual(plan[(e.edge+22)%24].cells,['bay','balcony']);
      assert.deepEqual(plan[(e.edge+2)%24].cells,['balcony','bay']);
      for(const k of [1,23])assert.deepEqual(plan[(e.edge+k)%24].cells,['solid']);
    }
    const {x,z,nx,nz,dx,dz,depth}=e;
    for(const u of [-1.17,0,1.17]){
      const X=x+nx*depth+u*dx,Z=z+nz*depth+u*dz;
      const gap=seg(X,Z,...road.p)[0]-road.w/2;
      assert.ok(gap>.15&&gap<.21,gap);
      assert.ok(cut(X,Z,road,.16)&&northOpening(road.i,X,Z));
      assert.ok(!northOpening(road.i,X,Z+road.w*nz));
    }
  }
});

test('The same garden rails and eastern boundary leave all nine paths clear',()=>{
  const walls=[],buf=()=>new W.Buf();
  for(const {p,diewu:d,walkup:e} of homes){
    const centre=walkupPlan(p,d,e)[e.edge].kangyiCentre;
    kangyiVerge(e,{...env,buf,walls,items:D.items,blocked,front:centre?null:p,
      indoors:(x,z)=>homes.some(t=>inside(t.p,x,z))});
  }
  diewuDoors(homes,{ground,walls,buf,box(){}});
  assert.equal(walls.length,77);
  assert.equal(compact.length,253);
  for(const w of walls){
    assert.ok(compact.some(q=>q.join()===w.join()));
    const [a,b,X,Z]=w;
    for(let j=0;j<=20;j++){
      const x=a+(X-a)*j/20,z=b+(Z-b)*j/20;
      within(x,z);
      assert.ok(roadGap(x,z)>1.11);
    }
  }
  for(const {walkup:e,id} of homes){
    const {x,z,nx,nz,depth}=e;
    const X=x+depth*nx,Z=z+depth*nz;
    for(let j=.1;j<=depth;j+=.1){
      const u=x+nx*j,v=z+nz*j;
      for(const h of [-.95,.95])within(u+e.dx*h,v+e.dz*h);
      for(const [a,b,c,d] of compact){
        if(Math.abs(a-x)>22)continue;
        if(Math.abs((a-x)*nx+(b-z)*nz)<.01&&Math.abs((c-x)*nx+(d-z)*nz)<.01)continue;
        assert.ok(seg(u,v,[a,b],[c,d])[0]>1.075,[id,j,a,b,c,d].join());
      }
    }
    for(const [a,b] of D.items){
      if(Math.abs(a/10-x)<4&&b>6000&&b<6510)assert.ok(seg(a/10,b/10,[x,z],[X,Z])[0]>1.65);
    }
    for(const {x:a,z:b} of kangyiCanopy({...W,tops:homes},[]))
      assert.ok(seg(a,b,[x,z],[X,Z])[0]>1.63);
  }
});

test('A changed plant inventory cancels the entire eight-instance move',()=>{
  const before={...data,kangyiEnds:true};
  const missing={...before,items:data.items.filter(([x,z])=>x!==-1807||z!==6439)};
  assert.equal(northVerge(missing),missing);
  const after=northVerge(before);
  assert.equal(northVerge(after),after);
  assert.equal(after.items.length,before.items.length);
  const moved=after.items.filter((t,i)=>t!==before.items[i]);
  assert.equal(moved.filter(t=>t[2]===0).length,2);
  assert.equal(moved.filter(t=>t[2]===2).length,6);
  for(const [X,Z,k] of moved){
    const x=X/10,z=Z/10;
    assert.ok(!homes.some(t=>inside(t.p,x,z))&&roadGap(x,z)>1.7);
    for(const [u,v] of after.items)if(X!==u||Z!==v)assert.ok(Math.hypot(X-u,Z-v)>13);
    for(let j=0;j<8;j++)within(x+Math.sin(j*Math.PI/4)*(k?.5:2),z+Math.cos(j*Math.PI/4)*(k?.5:2));
  }
});

test('Eastern recess, piers, clipped hedge and all mesh vertices stay inside both rings',()=>{
  const {p,diewu,walkup}=homes.at(-1);
  assert.deepEqual(walkupPlan(p,diewu,walkup).flatMap(w=>w.pocket||[]),[4,6,7,8,10]);
  for(const [,x,y,z,w,h,d,,a=0] of boxes){
    assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z+v*Math.cos(a)-u*Math.sin(a);
      within(X,Z);
      assert.ok(roadGap(X,Z)>.28);
    }
  }
  for(const b of Object.values(mesh)){
    for(let k=0;k<b.nv;k++){
      const [x,y,z]=b.P.subarray(k*3,k*3+3);
      within(x,z);
      assert.ok(Number.isFinite(y)&&roadGap(x,z)>.15);
    }
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  assert.ok(Object.values(mesh).reduce((n,b)=>n+b.nv,0)<58000);
});
