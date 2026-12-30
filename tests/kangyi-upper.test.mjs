import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {compactKangyi} from '../kangyi-compact.js';
import {kangyiParking} from '../kangyi-parking.js';
import {kangyiVerge} from '../kangyi-verge.js';
import {diewuSite,kangyiGardenId} from '../diewu-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {walkupPlan} from '../diewu-elevation.js';
import {upperOpening,upperFront,upperVerge} from '../kangyi-upper.js';
import {roadIndex,seg} from '../navigation.js';
import {signSites} from '../street-signs.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap,pts,inside}=W;
const area=[pts(D.estate[0]),pts(D.zones[7][3])];
function within(x,z){
  for(const p of area)if(!inside(p,x,z))assert.fail([x,z].join());
}
const rows=[
  [253,1032,1033,1031,1030],
  [487,1036,1035,1034,1043,1044,1046,1045,1042],
  [488,969,976,977,979,978,975,971,972,973,974,970,981,982,983,980,984],
  [496,1029,1028,1027,1026,1025,1024],
  [497,968,967]
];
const furnished=rows.flatMap(([lane,...ids])=>ids.map(bi=>{
  const b=D.buildings[bi],diewu=diewuSite(b),p=pts(b[4]);
  const a=p.join(),r=p.toReversed().join();
  return {...roofs.find(t=>t.p.join()===a||t.p.join()===r),bi,lane,diewu};
}));
const mesh={},boxes=[],env={...W,tops:[],walls:[],items:D.items,
  box:(...q)=>boxes.push(q),buf:m=>mesh[m]??=new W.Buf()};
const blocked=planDiewuDoors(furnished,env);
compactKangyi(env,furnished);

test('Both modes use all 36 fitted addresses, including 12 recessed steps and three east returns',()=>{
  assert.equal(env.tops.length,36);
  const inset=[],ends=[],walls=[],paired=[];
  for(const {p,diewu:d,bi,lane,walkup:e} of furnished){
    assert.equal(kangyiGardenId(d),bi);
    assert.equal(d.roadIndex,lane);
    assert.equal(upperFront(lane,p).bi,bi);
    assert.equal(upperFront(lane,p.toReversed()),undefined);
    assert.deepEqual(e.hits,[]);
    assert.equal(e.bay,d.upper.bay);
    const plan=walkupPlan(p,d,e),front=plan[e.edge];
    if(e.inset){
      inset.push(bi);
      assert.ok(e.width>2.19&&e.width<2.31&&e.depth>6.3);
      assert.ok(Math.abs(p[(e.edge+2)%24][1]-e.z)>3.8);
    }
    if(front.kangyiCentre)paired.push(bi);
    const count=plan.filter(t=>t.endBay||t.pocket).length;
    if(count)ends.push([bi,count]);
    kangyiVerge(e,{...env,walls,front:front.kangyiCentre?null:p,blocked,
      buf:()=>new W.Buf(),indoors:(x,z)=>furnished.some(t=>inside(t.p,x,z))});
  }
  assert.deepEqual(paired,[1033,1031,1035,1045,978,974,983,968]);
  assert.deepEqual(ends,[[1033,2],[1031,2],[1042,5],[975,5],[984,5]]);
  assert.equal(inset.length,12);
  assert.equal(walls.length+furnished.reduce((s,t)=>s+t.p.length,0),env.walls.length);
  for(const q of walls)assert.ok(env.walls.some(w=>q.join()===w.join()));
});

test('Each side of the walks reaches its kerb without a tree, car, wall, sign or grate in the way',()=>{
  const cut=W.kerbCuts(D.bays),{roadH}=roadIndex(W.roads);
  for(const {bi,lane,walkup:e} of furnished){
    const r=W.roads[lane],a=[e.x,e.z],b=[e.x+e.nx*e.depth,e.z+e.nz*e.depth];
    for(const [s,d] of [[-.94,e.ends[0]],[.94,e.ends[1]]]){
      const x=e.x+s*e.dx+d*e.nx,z=e.z+s*e.dz+d*e.nz;
      assert.ok(cut(x,z,r,0)&&upperOpening(lane,x,z));
      const gap=Math.min(...r.p.slice(1).map((q,j)=>seg(x,z,r.p[j],q)[0]))-r.w/2;
      assert.ok(gap>.18&&gap<.21,[bi,gap].join());
    }
    const local=env.walls.filter(([x,z])=>Math.abs(e.x-x)<40&&Math.abs(e.z-z)<30);
    for(let j=1;j<=48;j++){
      const t=e.depth*j/48,x=e.x+e.nx*t,z=e.z+e.nz*t;
      for(const s of [-.94,0,.94])within(x+s*e.dx,z+s*e.dz);
      for(const [u,v,U,V] of local)assert.ok(seg(x,z,[u,v],[U,V])[0]>Math.min(t-.001,e.inset?.95:1.32),[bi,u,v].join());
    }
    for(const [X,Z,k] of D.items)if(Math.abs(X/10-e.x)<31&&Math.abs(Z/10-e.z)<31)
      assert.ok(seg(X/10,Z/10,a,b)[0]>(k===4?3.5:1.65),[bi,X,Z,k].join());
    for(const pole of signSites([r],roadH))assert.ok(seg(pole.x,pole.z,a,b)[0]>1.54,bi);
    W.streetDrains(r,cut,(_,p)=>{
      for(const u of [-.425,.425]){
        const [x,,z]=p(u,.315);
        assert.ok(seg(x,z,a,b)[0]>1.48,bi);
      }
    });
  }
  const stations=[];
  W.streetDrains(W.roads[488],cut,(_,p,d,side)=>{if(side>0)stations.push(d)});
  assert.deepEqual(stations,[28.5,67.5,106.5,178.5,217.5,262.5]);
});

test('Opposite entrances on Sixth remain distinct and their lane starts stay clear in both directions',()=>{
  const starts=[],r=W.roads[496];
  for(const {lane,walkup:e,bi} of furnished)if(lane===496){
    const [x,z]=[e.x+e.nx*(e.depth+2.94),e.z+e.nz*(e.depth+2.94)];
    assert.ok(seg(x,z,...r.p)[0]<.09,bi);
    const s=z-.85*Math.sign(e.nz);
    within(x,s);
    assert.ok(starts.every(([u,v])=>Math.hypot(u-x,v-s)>1.66));
    for(const [X,Z,k] of D.items)if(Math.abs(X/10-x)<8&&Math.abs(Z/10-s)<8)
      assert.ok(Math.hypot(X/10-x,Z/10-s)>(k===4?4.1:1.9));
    starts.push([x,s]);
  }
  assert.equal(starts.length,6);
});

test('All movements, paving, planting and facades stay inside the estate and the residential boundary',()=>{
  const parked=kangyiParking(data,new Set()),after=upperVerge(parked);
  assert.equal(D.upperVerge,true);
  assert.equal(after.upperVerge,true);
  assert.equal(upperVerge(after),after);
  assert.equal(parked.items.length,after.items.length);
  const changed={...parked,roads:parked.roads.with(496,parked.roads[495])};
  assert.equal(upperVerge(changed),changed);
  const moved=after.items.filter((t,i)=>t!==parked.items[i]);
  assert.equal(moved.length,38);
  assert.equal(moved.filter(t=>t[2]<2).length,12);
  for(const [X,Z,k] of moved){
    const x=X/10,z=Z/10;
    assert.ok(k<3&&roadGap(x,z)>.7);
    for(let i=0;i<12;i++){
      const r=k<2?2.25:.56;
      within(x+r*Math.cos(i*Math.PI/6),z+r*Math.sin(i*Math.PI/6));
    }
    for(const [u,v,h] of after.items)if(X!==u||Z!==v)assert.ok(Math.hypot(X-u,Z-v)>(k<2&&h<2?38:8.9));
  }
  for(const [X,Z,A] of D.kangyiBays){
    const c=Math.cos(A/100),s=Math.sin(A/100);
    for(const u of [-2.9,2.9])for(const v of [-1.75,1.75])within(X/10+u*s+v*c,Z/10+u*c-v*s);
  }
  for(const [a,b,c,d] of env.walls)for(let i=0;i<=12;i++)within(a+(c-a)*i/12,b+(d-b)*i/12);
  for(const [,x,y,z,w,h,d,,a=0] of boxes){
    assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
    for(const s of [-.5,.5])for(const t of [-.5,.5])
      within(x+w*s*Math.cos(a)+d*t*Math.sin(a),z-w*s*Math.sin(a)+d*t*Math.cos(a));
  }
  let triangles=0;
  for(const {P,I,nv,ni} of Object.values(mesh)){
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let j=0;j<nv;j++){
      const x=P[3*j],z=P[3*j+2];
      within(x,z);
      if(!Number.isFinite(P[3*j+1])||roadGap(x,z)<.15)assert.fail([x,z].join());
    }
    triangles+=ni/3;
  }
  assert.ok(triangles<135000);
});
