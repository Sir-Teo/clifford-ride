import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {diewuSite} from '../diewu-site.js';
import {walkupPlan} from '../diewu-elevation.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {kangyiVerge} from '../kangyi-verge.js';
import {thirdHome,thirdThreshold,kangyiOpening} from '../kangyi-third.js';
import {compactKangyi,atKangyiDoor} from '../kangyi-compact.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,pts,ground,roadGap,inside}=W;
const estate=pts(D.estate[0]),district=pts(D.zones[7][3]);
const within=(x,z)=>assert.ok(inside(estate,x,z)&&inside(district,x,z),[x,z].join());
const ids=[961,962,998,991,997,994,995,996,965];
const homes=ids.map(id=>{
  const b=D.buildings[id],diewu=diewuSite(b),p=pts(b[4]);
  const roof=roofs.find(t=>p.join()===t.p.join()||p.toReversed().join()===t.p.join());
  return {...roof,diewu,id};
});
const blocked=planDiewuDoors(homes,{ground,roadGap,items:D.items});
const mesh={},compact=[],env={...W,walls:compact,tops:[],fits:[],boxes:[],
  box(...v){this.boxes.push(v)},buf:m=>mesh[m]??=new W.Buf()};
env.box=env.box.bind(env);
compactKangyi(env,homes);

test('The three recessed gates replace doors on outer balcony stacks',()=>{
  assert.deepEqual(D.buildings.flatMap(b=>diewuSite(b)?.third??[]).sort((a,b)=>a-b),ids.toSorted());
  for(const {p,id,diewu,walkup:e,top,lo} of homes){
    p.forEach(q=>within(...q));
    assert.equal(thirdHome(490,p),id);
    assert.equal(thirdHome(489,p),undefined);
    assert.equal(thirdHome(490,p.toReversed()),undefined);
    assert.ok(Math.abs(top-lo-19.6)<.02);
    const plans=walkupPlan(p,diewu,e),slot=[961,962,965].includes(id);
    assert.equal(!!e.inset,slot);
    assert.equal(plans.filter(w=>w.utility).length,Number(id===997||id===994));
    assert.equal(plans.filter(w=>w.kangyiCentre).length,Number([998,995,996].includes(id)));
    if(!slot)continue;
    assert.ok(thirdThreshold(p,e.edge));
    assert.equal(e.edge,23);
    assert.ok(e.width>2.19&&e.width<2.31&&e.depth>6.2);
    assert.deepEqual(plans[1].cells,['balcony','bay']);
    assert.deepEqual(plans[21].cells,['bay','balcony']);
    for(const i of [0,22])assert.deepEqual(plans[i].cells,['solid']);
    for(const [,x,,z] of env.fits)
      if(z>p[1][1]&&z<e.z)assert.ok(Math.abs(e.x-x)>1.14);
  }
});

test('All nine openings line up with the southern kerb and keep continuous paths',()=>{
  const road=W.roads[490],cut=W.kerbCuts([]);
  for(const {walkup:e,id} of homes){
    const {x,z,nx,nz,dx,dz,depth}=e;
    const X=x+depth*nx,Z=z+depth*nz;
    for(const u of [-1.18,0,1.18]){
      const a=X+u*dx,b=Z+u*dz;
      assert.ok(kangyiOpening(a,b)&&cut(a,b,road,.15),id);
      assert.ok(!kangyiOpening(a,b-4.9));
    }
    assert.ok(roadGap(X,Z)>.16&&roadGap(X,Z)<.21);
    for(let j=.15;j<=depth;j+=.11){
      const a=x+nx*j,b=z+nz*j;
      for(const u of [-.96,.96])within(a+dx*u,b+dz*u);
      for(const [u,v,A,B] of compact){
        if(Math.abs(u-x)>21)continue;
        if(Math.abs((u-x)*nx+(v-z)*nz)<.01&&Math.abs((A-x)*nx+(B-z)*nz)<.01)continue;
        assert.ok(seg(a,b,[u,v],[A,B])[0]>1.075,[id,j,u,v,A,B].join());
      }
    }
    for(const [X,Z,k] of D.items){
      if(Math.abs(X/10-x)>4||Math.abs(Z/10-z)>9)continue;
      const t={x:X/10,z:Z/10,k};
      assert.equal(blocked(t),atKangyiDoor(t));
      if(!blocked(t))assert.ok(seg(t.x,t.z,[x,z],[x+depth*nx,z+depth*nz])[0]>1.56);
    }
  }
});

test('The same 75 garden and side rails keep off the road in both profiles',()=>{
  assert.equal(env.tops.length,9);
  const walls=[];
  for(const {p,diewu,walkup:e} of homes){
    const centre=walkupPlan(p,diewu,e)[e.edge].kangyiCentre;
    kangyiVerge(e,{...env,buf:()=>new W.Buf(),walls,items:D.items,blocked,
      indoors:(x,z)=>homes.some(t=>inside(t.p,x,z)),front:centre?null:p});
  }
  assert.equal(walls.length,75);
  assert.equal(compact.length,176+75);
  for(const w of walls){
    assert.ok(compact.some(q=>q.join()===w.join()));
    const [a,b,u,v]=w;
    for(let j=0;j<=24;j++){
      const x=a+(u-a)*j/24,z=b+(v-b)*j/24;
      within(x,z);
      assert.ok(roadGap(x,z)>1.11);
    }
  }
  for(const b of Object.values(mesh)){
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      within(x,z);
      assert.ok(Number.isFinite(y)&&roadGap(x,z)>.15);
    }
    assert.ok(b.I.subarray(0,b.ni).every(k=>k<b.nv));
  }
  assert.ok(Object.values(mesh).reduce((n,b)=>n+b.nv,0)<65500);
});

test('the south inlets clear the garden cut on 康怡三街',()=>{
  const road=W.roads[490],shut=W.kerbCuts(W.D.bays),east=[];
  W.streetDrains(road,shut,(_,point,d,side)=>{
    if(side<0||d<220)return;
    east.push(d);
    for(const u of [-.425,.425]){
      const [x,,z]=point(u,.1);
      assert.ok(!shut(x,z,road,.9));
    }
  });
  assert.deepEqual(east,[226.5,265.5]);
});
