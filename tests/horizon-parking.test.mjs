import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {speedHumps} from '../speed-humps.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkPoint,parkStation,parkCut,parkLift,parkClears,parkSurface,parkGaps,southParking} from '../horizon-parking.js';
import {parkVerge,chains} from '../horizon-verge.js';

W.setData(raw);
W.prepRoads();
const {D,roads}=W,{roadH}=roadIndex(roads),r=roads[241];
const estate=W.pts(D.estate[0]),tianhu=W.pts(D.zones[14][3]);
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(tianhu,x,z),[x,z].join());
}
function corners(x,z,w,l,a,test){
  const c=Math.cos(a),s=Math.sin(a);
  for(const u of [-w/2,w/2])for(const v of [-l/2,l/2])test(x+u*c+v*s,z-u*s+v*c);
}

test('the Tianhu parking row fits the original bend and both boundaries inside the south gate',()=>{
  assert.equal(southParking(D),D);
  const roads=raw.roads.slice();
  roads[241]=structuredClone(roads[241]);
  roads[241][5][39]+=1;
  const changed={...D,tianhuPark:null,roads};
  assert.equal(southParking(changed),changed);
  for(let s=235;s<=359;s+=.25){
    const [x,z]=W.at(r,s),[u,v]=parkPoint(s,0);
    assert.ok(Math.hypot(u-x,v-z)<1e-6);
    for(const t of [-5.91,-2.3,2.3,5.91]){
      const p=parkPoint(s,t);
      inside(...p);
      if(Math.abs(t)<3){
        const [S,T]=parkStation(...p);
        assert.ok(Math.hypot(S-s,T-t)<.001,[s,t,S,T].join());
        assert.ok(!parkCut(...p,240));
      }
    }
    assert.equal(parkLift(x,z),0);
  }
  const hump=speedHumps(W.roads,roadH,[]).find(h=>h.r===r&&h.d===358.5);
  assert.equal(hump.count,18);
  assert.ok(Math.hypot(hump.x-1377.93,hump.z-447.35)<.002);
});

test('all twelve parallel cars, including their mirrors, fit the shoulder with the kerb removed',()=>{
  const {cars,paint}=D.tianhuPark,blocked=obstructedParking(D.items),cut=W.kerbCuts([]);
  assert.equal(cars.length,12);
  assert.equal(paint.size,12);
  for(const car of cars){
    const [x,z,k,a]=car;
    assert.ok(k===4&&D.items.includes(car)&&paint.has(car));
    assert.ok(!blocked(x,z)&&!blocksTravelLane(x/10,z/10,roadH,a/100));
    const [s]=parkStation(x/10,z/10);
    assert.ok(cut(...parkPoint(s,2.32),r,.1));
    corners(x/10,z/10,2.262,5.06,a/100,(x,z)=>{
      inside(x,z);
      assert.ok(W.roadGap(x,z)>.22);
      assert.equal(parkLift(x,z),.139);
      assert.ok(parkClears({x,z,k:0}));
    });
  }
});

test('the lowered walk reaches all three lobbies and eight garden paths without a chain across an opening',()=>{
  const south=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)}).filter(t=>t.lobby.south);
  const matched=new Set();
  assert.equal(south.length,3);
  for(const {lobby:e} of south){
    const paths=e.paths.filter(t=>t.edge[0]!==t.edge.at(-1)).map(({a,b,edge})=>[[a,edge[0]],[b,edge.at(-1)]]);
    for(const path of [e.outline,...paths]){
      for(const [u,d] of [path[0],path.at(-1)]){
        const x=e.x+e.dx*u-e.dz*d,z=e.z+e.dz*u+e.dx*d;
        inside(x,z);
        const [s]=parkStation(x,z),gap=parkGaps.find(([a,b])=>s>a+.08&&s<b-.08);
        assert.ok(gap,[e.name,s].join());
        matched.add(gap);
        assert.ok(parkCut(x,z,241));
        assert.ok(Math.abs(parkLift(x,z)-.10)<.005);
      }
    }
  }
  assert.equal(matched.size,11);
  for(const [a,b] of parkGaps){
    assert.ok(chains.every(([u,v])=>v<a-.39||u>b+.39));
    for(let s=a+.001;s<b;s+=.125)assert.ok(parkLift(...parkPoint(s,-2.26))<.14);
  }
});

test('the paved triangles, cart, lanterns and garden edge stay off the riding lane and within Tianhu',()=>{
  let quads=0,obstacles=0;
  function clear(x,z){
    inside(x,z);
    assert.ok(W.roadGap(x,z)>.19);
    for(const [X,Z,,a] of D.tianhuPark.cars){
      const u=x-X/10,v=z-Z/10,c=Math.cos(a/100),s=Math.sin(a/100);
      assert.ok(Math.abs(u*c-v*s)>1.12||Math.abs(u*s+v*c)>2.52,[X,Z,x,z].join());
    }
  }
  const buf=m=>({quad(a,b,c,d,n){
    ++quads;
    for(const [x,y,z] of [a,b,c,d]){
      inside(x,z);
      assert.ok(Number.isFinite(y)&&n.every(Number.isFinite));
    }
    if(m==='lane'){
      const [x,y,z]=a.map((v,i)=>(v+b[i]+c[i]+d[i])/4);
      assert.ok(Math.abs(y-W.ground(x,z)-parkLift(x,z))<.025);
    }
  }});
  parkSurface({buf,ground:W.ground});
  const items=parkVerge({...W,buf,lin:c=>c,V:(...q)=>new T.Vector3(...q),
    box(m,x,y,z,w,h,l,c,a=0){corners(x,z,w,l,a,inside)},
    cyl(m,x,y,z,r){corners(x,z,2*r,2*r,0,inside)},
    beam(m,a,b){inside(a.x,a.z);inside(b.x,b.z)},
    solid(x,z,w,l,a=0){
      ++obstacles;
      corners(x,z,w,l,a,clear);
    }
  });
  assert.equal(obstacles,23);
  assert.equal(items.filter(t=>t.k===5).length,2);
  assert.ok(items.filter(t=>t.k===2).length>80);
  for(const {x,z,k,s} of items){
    inside(x,z);
    if(k===5)corners(x,z,.8,1.9,s,clear);
  }
  assert.ok(quads>1000&&quads<1900,quads);
});
