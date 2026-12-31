import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {mapPlans} from '../ride-charts.js';
import {nurseryParking,nurseryRow} from '../dqu-nursery.js';
import {nurseryEnds} from '../dqu-nursery-ends.js';
import {dquDoors} from '../dqu-doors.js';
import {dquEntrances,dquSiteIndex} from '../dqu-site.js';
import {dquWalks} from '../dqu-walks.js';
import {threeStoreyD} from '../dqu-courts.js';
import {dquBuilding} from '../dqu-elevation.js';
import {compactDquCourts} from '../dqu-street.js';

W.setData(data);
W.prepRoads();
const D=W.D,plans=dquSiteIndex(D,W),homes=[...plans.values()].filter(nurseryRow);
const estate=W.pts(data.estate[0]),district=W.pts(data.zones[13][3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
const compactRows=homes.map(v=>roofs.find(t=>t.p.join()===v.p.join()));
const near=(x,y)=>assert.ok(Math.abs(x-y)<.006,[x,y].join());

test('22 outlines stay in the estate and D区, including both map halves of every merged roof',()=>{
  const list=mapPlans(W);
  assert.deepEqual(homes.map(t=>t.estimate||t.members[0]),[1165,1166,1168,1170,1173,1174,
    1176,1178,1181,1182,1183,1185,1189,1190,1238,1239,1240,1248,'S08','S09','S10','S11']);
  assert.equal(homes.flatMap(t=>t.members).length,38);
  for(const [i,t] of homes.entries()){
    const row=compactRows[i];
    assert.ok(threeStoreyD(t)&&row.flat&&row.floors===3);
    near(row.lo,t.base);near(row.top,t.base+10.03);
    for(const j of t.members)assert.equal(map.D.floorsByRoof[list.indexOf(D.buildings[j])],3,j);
    assert.ok(!nurseryRow({...t,roadIndex:705}));
    assert.ok(!nurseryRow({...t,p:t.p.map(([x,z])=>[x+2,z])}));
    for(const [j,[x,z]] of t.p.entries()){
      const [u,v]=t.p[(j+1)%4];
      for(let k=0;k<=64;k++)inside(x+(u-x)*k/64,z+(v-z)*k/64);
    }
  }
});

test('six double fronts have a stair in each half, all 24 road-facing thresholds meet the kerb',()=>{
  const pairs=homes.filter(t=>t.fronts);
  assert.deepEqual(pairs.map(t=>t.members[0]),[1165,1166,1168,1170,1173,1174]);
  for(const t of pairs){
    const [a,b]=dquEntrances(t);
    const L=t.edges[t.frontEdge].length;
    near(Math.hypot(a.door.x-b.door.x,a.door.z-b.door.z),L/2);
    for(const p of [a,b]){
      near(p.edges[p.frontEdge].length,L/2);
      assert.equal(p.door.bay,1);
      assert.ok(p.door.run>1.36);
    }
  }
  const entries=homes.flatMap(dquEntrances);
  assert.equal(entries.length,28);
  assert.equal(entries.filter(d=>d.fallback).length,4);
  for(const dqu of entries){
    inside(dqu.door.x,dqu.door.z);
    const q=[];
    dquWalks([{dqu}],{...W,items:D.items,bays:D.bays,buf:()=>({quad:(...p)=>q.push(p.slice(0,4))})});
    if(dqu.fallback){assert.equal(q.length,0);continue}
    assert.ok(q.length,dqu.door.x);
    for(const [x,,z] of q.flat())inside(x,z);
    for(const [x,,z] of [q.at(-3)[3],q.at(-1)[2]])
      near(W.roadGap(x,z),W.roads[dqu.roadIndex].s?2.04:.13);
  }
});

test('the same gables, balconies, units and room openings appear in both profiles',()=>{
  const fits=[],compactFits=[],tops=[];
  function box(m,x,y,z,w,h,d,c,r=0){
    for(const i of [-w/2,w/2])for(const j of [-d/2,d/2])
      inside(x+i*Math.cos(r)+j*Math.sin(r),z-i*Math.sin(r)+j*Math.cos(r));
  }
  const cells={},buf=m=>cells[m]??=new W.Buf();
  for(const v of homes){
    const {base,members:[bi]}=v;
    dquBuilding(v,{...W,bi,base,lo:Math.min(...v.p.map(q=>W.ground(...q)))-.6,buf,fits});
  }
  const check=sets=>{
    for(const {P,nv} of Object.values(sets))for(let j=0;j<nv;j++)inside(P[3*j],P[3*j+2]);
  };
  check(cells);
  const compact={},buffer=m=>compact[m]??=new W.Buf();
  const e={...W,tops,box,walls:[],mats:{dquEntry:true},buf:buffer,fits:compactFits};
  compactDquCourts(e,compactRows);
  check(compact);
  assert.equal(tops.length,22);
  assert.deepEqual(compactFits,fits);
  assert.equal(cells.dquPane.nv,570*4);
  assert.equal(compact.dquPane.nv,cells.dquPane.nv);
  assert.ok(compact.cloth.nv>0&&compact.dquEntry.nv>0);
  const stale=[];
  compactDquCourts({...e,tops:stale},compactRows.map(t=>({...t,top:t.top+.1})));
  assert.equal(stale.length,0);
});

test('five gaps have clipped beds and solid walls, and the 15 parallel pairs fit inside the estate',()=>{
  const walls=[],boxes=[],cells={};
  nurseryEnds({...W,walls,box:(...args)=>boxes.push(args),buf:m=>cells[m]??=new W.Buf()});
  assert.equal(walls.length,5);assert.equal(boxes.length,10);
  for(const [x,z,X,Z] of walls){
    assert.ok(Z-z>3.5&&Z-z<4);
    inside(x,z);inside(X,Z);
    for(const [a,b,k] of D.items)if(k!==2&&b/10>=z-.4&&b/10<=Z+.4)assert.ok(Math.abs(a/10-x)>.4);
  }
  const {P,nv}=cells.hedge;
  for(let i=0;i<nv;i++){
    const x=P[3*i],z=P[3*i+2];inside(x,z);assert.ok(W.roadGap(x,z)>2.13,[x,z].join());
  }
  const cars=D.dquCourts.nursery;
  assert.equal(cars.length,15);
  for(const [x,z,k,a] of cars){
    assert.equal(k,4);assert.equal(Math.abs(a),157);
    assert.ok(D.bays.some(([u,v,s])=>u===x&&v===z&&s===157));
    for(const i of [-2.91,2.91])for(const j of [-1.76,1.76])inside(x/10+i,z/10+j);
    for(const [u,v,K] of D.items){
      if(K===4&&u===x&&v===z)continue;
      if(K===4)assert.ok(Math.abs(u-x)>=59||Math.abs(v-z)>=33);
      else assert.ok(Math.abs(u-x)>=35||Math.abs(v-z)>=19,[x,z,u,v].join());
    }
  }
  for(const changed of [{...D,estate:[]},{...D,zones:[]},{...D,roads:D.roads.with(706,null)}])
    assert.equal(nurseryParking(changed),changed);
});

test('only the west garden of 1178 carries the drying canopy, clear of the door and pavement',()=>{
  const cells={};
  for(const dqu of homes)dquDoors([{dqu}],{ground:W.ground,box:()=>{},walls:[],
    mats:{dquEntry:true},buf:k=>cells[k]??=new W.Buf()});
  const {P,nv}=cells.cloth;
  assert.equal(nv,8*4);
  const {x,z}=homes.find(t=>t.members[0]===1178).door;
  for(let i=0;i<nv;i++){
    const [u,y,v]=P.slice(i*3,i*3+3);
    inside(u,v);
    assert.ok(u<x-1.42&&u>x-9&&v>z-2.1&&v<z-1.6);
    assert.ok(y-W.ground(u,v)>1.14);
  }
});

test('clipped shoulders face the road and all five hedges wind outwards',()=>{
  const beds=[];
  nurseryEnds({...W,walls:[],box(){},buf:(m,x)=>{
    const bed=new W.Buf();
    beds.push({x,bed});
    return bed;
  }});
  assert.equal(beds.length,5);
  let triangles=0;
  for(const {x,bed:{P,N,I,ni,nv}} of beds){
    triangles+=ni/3;
    const xs=Array.from({length:nv},(_,i)=>P[i*3]);
    // On the kindergarten side the planting surrounds the tree row.
    if(x===1182.6){
      assert.ok(Math.min(...xs)<1177.9);
      assert.ok(Math.max(...xs)>1182);
    }
    let shoulders=0;
    for(let i=0;i<ni;i+=3){
      const k=I[i],a=3*k,b=3*I[i+1],c=3*I[i+2];
      const [u,v,w]=[0,1,2].map(j=>P[b+j]-P[a+j]);
      const [r,s,t]=[0,1,2].map(j=>P[c+j]-P[a+j]);
      const [nx,ny,nz]=N.subarray(4*k,4*k+3);
      assert.ok(nx*(v*t-w*s)+ny*(w*r-u*t)+nz*(u*s-v*r)>0,[x,i]);
      if(nx&&ny>0){
        assert.ok(nx*(1170-x)>0);
        shoulders++;
      }
    }
    assert.ok(shoulders>0);
  }
  assert.ok(triangles<=960);
});
