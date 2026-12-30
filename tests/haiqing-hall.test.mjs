import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import baked from '../data/map.json' with {type:'json'};
import * as W from '../world.js';
import {catalogue} from '../explore-places.js';
import {restoreMap} from '../map-snapshot.js';
import {roadIndex} from '../navigation.js';
import {hallPaths,hallRing,hallRoof,doorPoint,hallCut} from '../haiqing-hall-plan.js';
import {haiqingHall,hallItems,hallLift} from '../haiqing-hall.js';
import {clubhouseBands} from '../haiqing-drive.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads),estate=W.pts(W.D.estate[0]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());

test('all three clubhouse names select the same curved map roof and fountain approach',()=>{
  const map=restoreMap(structuredClone(baked)),places=catalogue(map,baked.pins);
  const [club]=places.search('海晴居会所');
  for(const name of ['Watermark Clubhouse','Haiqing Clubhouse'])assert.equal(places.search(name)[0],club);
  assert.equal(club.entrance.i,455);
  assert.equal(club.floors,3);
  assert.equal(map.D.floorsByRoof[club.id],3);
  assert.deepEqual(map.footprints[club.id],hallRing);
  assert.ok(W.inside(hallRing,club.x,club.z));
  assert.ok(!W.inside(hallRing,...doorPoint(0,20)));
});

for(const compact of [true,false])test((compact?'compact':'full')+' three-storey shell closes every wall and leaves the ring road open',()=>{
  const tops=[],walls=[],signs=[],night=[],mats={},batch=new W.Buf();
  const part=(_,x,y,z,w,h,d)=>{
    inside(x,z);
    assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
  };
  const solid=(x,z,w,d,a)=>{
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
      inside(X,Z);
      assert.ok(nearRoad(X,Z).e>0);
    }
  };
  haiqingHall({...W,walls,tops,night,mats,box:part,cyl:(m,x,y,z,r,h)=>part(m,x,y,z,r,h,r),solid,buf:()=>batch,
    sign:(...s)=>signs.push(s),V:(...p)=>new T.Vector3(...p),
    beam:(_,p,q)=>assert.ok(Number.isFinite(p.distanceTo(q))&&p.distanceTo(q)>0)},compact);
  assert.deepEqual(tops,[hallRoof(W.ground)]);
  assert.equal(signs[0][0][0].replaceAll(' ',''),tops[0].name);
  assert.equal(night[0][0],mats.haiqingPorch);
  assert.equal(walls.length,hallRing.length);
  for(const [i,[x,z,X,Z]] of walls.entries()){
    assert.deepEqual([X,Z],hallRing[(i+1)%hallRing.length]);
    assert.ok(W.ground(x,z)>tops[0].lo&&nearRoad(x,z).e>4);
    for(const s of W.D.haiqing.sites)assert.ok(!W.inside(s.p,x,z));
  }
  assert.ok(batch.nv>100&&batch.P.slice(0,3*batch.nv).every(Number.isFinite));
});

test('the two parked scooters, palms and garden beds leave both wave walks and the steps clear',()=>{
  const items=hallItems();
  assert.equal(items.filter(t=>t.k===5).length,2);
  for(const t of items){
    inside(t.x,t.z);
    assert.ok(!W.inside(hallRing,t.x,t.z));
    assert.ok(nearRoad(t.x,t.z).e>.69);
    if(t.k===5)assert.equal(hallLift(t.x,t.z),.145);
    for(const [x,z,Z] of hallPaths)if(t.z>=z&&t.z<=Z)assert.ok(Math.abs(t.x-x)>1.16);
  }
  for(const [x,z,Z] of hallPaths){
    assert.equal(nearRoad(x,Z).r.i,469);
    assert.ok(Math.abs(nearRoad(x,Z).e)<.15);
    for(const u of [-1,0,1]){
      assert.ok(hallCut(x+u,Z,469)&&!hallCut(x+u,Z,455));
      for(let d=z+.01;d<Z;d+=.1)assert.equal(hallLift(x+u,d),.092);
    }
  }
});

test('the three colour bands are confined to the outer lane facing the clubhouse',()=>{
  const road=W.roads[455],batch=new W.Buf(),paint=new W.Buf();
  const cols=[[-3.8],[3.8]],stations=road.L;
  for(const [i,[x,z]] of road.p.entries()){
    const [, ,u,v]=W.at(road,stations[i]);
    for(const [d] of cols)batch.v(x-d*v,1,z+d*u,0,1,0,d,stations[i],1,1,1);
  }
  clubhouseBands({lin:W.lin,buf:()=>paint},{batch,first:0,cols,stations});
  const colours=new Set();
  for(let i=0;i<paint.nv;i++){
    const [x,y,z]=paint.P.slice(3*i,3*i+3);
    inside(x,z);
    assert.ok(x< -705&&z>154&&Math.abs(y-1.009)<1e-6);
    colours.add(paint.C[4*i]);
  }
  assert.equal(colours.size,4);
});

for(const compact of [true,false])test('clubhouse upper glazing, posters and rails in '+(compact?'compact':'full'),()=>{
  const panels={},supports=[],rails=[];
  const base=hallRoof(W.ground).lo+1.54;
  let triangles=0;
  const blades=[];
  haiqingHall({...W,buf:m=>panels[m]??=new W.Buf(),walls:[],tops:[],mats:{},night:[],
    V:(...p)=>new T.Vector3(...p),solid(){},sign(){},beam(){triangles+=12},
    cyl:(m,x,y,z,r,h,c,n=14)=>{triangles+=n*4},
    box:(m,x,y,z,w,h,d)=>{
      triangles+=12;
      if(w===3.62&&h===.072)blades.push({x,z,y:y-base,d});
      if(w===.124&&h===.112)rails.push([x,y,z]);
      if(w===.095&&h===.3)supports.push([x,y,z]);
    }
  },compact);
  assert.equal(blades.length,18);
  for(const y of [3.99,7.32]){
    for(let k=1;k<=3;k++){
      const band=blades.filter(b=>Math.abs(b.y+.036-y-2.34*k/4)<.001);
      assert.equal(band.length,3);
      for(const {x,z,d} of band){
        const inner=Math.hypot(x+730,z-181.9)-d/2;
        assert.ok(inner<=18.3815&&inner>18.32);
      }
    }
    const {P,nv}=panels.metal,posts=[];
    for(let j=0;j<nv;j+=4){
      const [x,Y,z,,top]=P.subarray(3*j,3*j+5);
      if(Math.abs(Y-base-y)>.001||Math.abs(top-Y-2.34)>.001)continue;
      const [X,Z]=doorPoint(0,18.391);
      if(Math.abs(x-X-z+Z)<.001)posts.push((x-X+z-Z)*Math.SQRT1_2+.028);
    }
    assert.equal(posts.length,4);
    posts.forEach((u,i)=>assert.ok(Math.abs(u-3.94*(i/3-.5))<.001));
  }
  assert.equal(rails.length,4);
  assert.equal(supports.length,8);
  for(const [x,y,z] of rails){
    const posts=supports.filter(([X,Y,Z])=>Math.abs(Math.hypot(x-X,z-Z)-.688)<.001&&Y+.3>y&&Y<y);
    assert.equal(posts.length,2);
  }
  const {P,nv}=panels.plain;
  for(const s of [-1,1]){
    const [x,z]=doorPoint(s*2.46,21.246);
    const top=[];
    for(let i=0;i<nv*3;i+=3){
      const u=P[i]-x,v=P[i+2]-z;
      if(Math.abs((u+v)*Math.SQRT1_2)>.47||Math.abs((u-v)*Math.SQRT1_2-.016)>.001)continue;
      top.push(P[i+1]-base);
    }
    assert.equal(top.length,s<0?0:4);
  }
  triangles+=Object.values(panels).reduce((sum,b)=>sum+b.ni/3,0);
  assert.ok(triangles<=(compact?6920:7240));
});

test('tread centres carry the walker to the landing and stop at the closed doors',()=>{
  const barriers=[];
  const b=new W.Buf();
  haiqingHall({...W,walls:[],tops:[],night:[],mats:{},buf:()=>b,
    V:(...p)=>new T.Vector3(...p),box(){},beam(){},sign(){},cyl(){},
    solid:(x,z,w,d,a)=>barriers.push((X,Z)=>
      Math.abs((X-x)*Math.cos(a)-(Z-z)*Math.sin(a))<w/2&&
      Math.abs((X-x)*Math.sin(a)+(Z-z)*Math.cos(a))<d/2)},false);
  const top=hallRoof(W.ground).lo+1.55;
  for(const u of [-1.42,0,1.42]){
    let last;
    for(let j=0;j<4;j++){
      const p=doorPoint(u,20.55-.325*(j+.5));
      const h=W.ground(...p)+hallLift(...p,W.ground);
      assert.ok(Math.abs(h-(top-.155*(3-j)))<1e-6);
      assert.ok(!barriers.some(hit=>hit(...p)));
      if(last)assert.ok(Math.abs(h-last-.155)<1e-6);
      last=h;
    }
    assert.ok(!barriers.some(hit=>hit(...doorPoint(u,19.12))));
    assert.ok(barriers.some(hit=>hit(...doorPoint(u,18.46))));
  }
});
