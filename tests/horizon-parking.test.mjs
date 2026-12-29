import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {driveStep} from '../player-drive.js';
import {speedHumps} from '../speed-humps.js';
import {obstructedParking} from '../parking-clearance.js';
import {westPoint,westStation,westGaps,parkPoint,parkStation,parkCut,parkLift,parkClears,parkSurface,parkGaps,southParking} from '../horizon-parking.js';
import {placeWestFinds} from '../finds.js';
import {horizonLift} from '../horizon-west.js';
import {northPoint,northStation,parkingGround} from '../horizon-north.js';
import {verge,vergePoint} from '../horizon-pergola-plan.js';
import {eastPoint,eastStation} from '../horizon-east-bays.js';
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

test('the surveyed west shoulder fits both boundaries and follows road 241 at every bend',()=>{
  const roads=raw.roads.slice();
  roads[241]=structuredClone(roads[241]);
  roads[241][5][18]+=1;
  const changed={...D,tianhuPark:null,roads};
  assert.equal(southParking(changed),changed);
  for(let s=75.5;s<=218;s+=.25){
    const [x,z]=W.at(r,s),[u,v]=westPoint(s,0);
    assert.ok(Math.hypot(u-x,v-z)<1e-6);
    for(const t of [-5.89,-2.3,2.3,5.89]){
      const p=westPoint(s,t);
      inside(...p);
      if(Math.abs(t)<3){
        const [S,T]=westStation(...p);
        assert.ok(Math.hypot(S-s,T-t)<.001,[s,t,S,T].join());
        assert.ok(!parkCut(...p,240));
      }
    }
    assert.equal(parkLift(x,z),0);
  }
});

const allRows=[...D.tianhuPark.cars,...D.tianhuPark.westCars,...D.tianhuPark.northCars,...D.tianhuPark.eastCars,D.tianhuPark.gardenCar];
test('all 71 parallel cars, including their mirrors, fit the shoulder with the kerb removed',()=>{
  const {cars,paint,westCars,northCars,eastCars}=D.tianhuPark,blocked=obstructedParking(D.items),cut=W.kerbCuts([]);
  assert.equal(cars.length,12);
  assert.equal(westCars.length,22);
  assert.equal(northCars.length,19);
  assert.equal(eastCars.length,17);
  assert.equal(paint.size,71);
  for(const car of allRows){
    const [x,z,k,a]=car;
    assert.ok(k===4&&D.items.includes(car)&&paint.has(car));
    assert.ok(!blocked(x,z)&&!blocksTravelLane(x/10,z/10,roadH,a/100));
    const [point,station]=car===D.tianhuPark.gardenCar?[vergePoint,(x,z)=>verge.frame.station(x,z,0,6)]:
      cars.includes(car)?[parkPoint,parkStation]:
      westCars.includes(car)?[westPoint,westStation]:
      eastCars.includes(car)?[eastPoint,eastStation]:[northPoint,northStation];
    const [s]=station(x/10,z/10);
    assert.ok(cut(...point(s,2.32),r,.1));
    corners(x/10,z/10,2.262,5.06,a/100,(x,z)=>{
      inside(x,z);
      assert.ok(W.roadGap(x,z)>.22);
      assert.equal(parkLift(x,z),.139);
      assert.ok(parkClears({x,z,k:0}));
      for(const row of allRows){
        if(row===car)continue;
        const [X,Z,,a]=row,u=x-X/10,v=z-Z/10,c=Math.cos(a/100),s=Math.sin(a/100);
        assert.ok(Math.abs(u*c-v*s)>1.12||Math.abs(u*s+v*c)>2.52,[X,Z,x,z].join());
      }
    });
  }
});

test('the silver saloon between 2座 and 3座 can reverse and turn out onto 241',()=>{
  const rows=D.tianhuPark.westCars,slot=rows.findIndex(([x,z])=>x===12538&&z===3275);
  assert.ok(slot>0);
  const [x,z,,a]=rows[slot],car={x:x/10,z:z/10,h:Math.PI-a/100,v:0,steer:0};
  for(let d=156;d<177;d+=.1)assert.equal(parkLift(...westPoint(d,3.8)),.139);
  // Use the sedan rear axle and test the bumper probes against both
  // parked neighbours throughout the actual turn, including braking.
  function clear(x,z,h){
    for(const o of [-1.54,0,1.54]){
      const X=x+Math.sin(h)*o,Z=z-Math.cos(h)*o;
      for(const i of [slot-1,slot+1]){
        const [u,v,,a]=rows[i],dx=X-u/10,dz=Z-v/10,c=Math.cos(a/100),s=Math.sin(a/100);
        const radius=o?.91:1.07;
        assert.ok(Math.abs(dx*s+dz*c)>=2.4+radius||Math.abs(dx*c-dz*s)>=.94+radius,[i,X,Z].join());
      }
    }
    return true;
  }
  for(const [n,gas,steer,brake] of [[4,0,0,1],[11,-1,0,0],[7,0,-1,1],[23,1,-1,0],[21,0,1,0],[10,0,0,1]]){
    for(let i=0;i<n;i++)driveStep(car,.05,{gas,steer,brake,wet:0},clear,1.41075638);
  }
  const [station,t]=westStation(car.x,car.z);
  assert.equal(car.v,0);
  assert.ok(Math.abs(station-173.05)<.02&&t>.3&&t<.5);
});

test('the four west kerb openings stay aligned with towers 1 to 3, including the side stair',()=>{
  const west=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
    .filter(t=>['1座','2座','3座'].includes(t.lobby.name)&&t.lobby.x>1240);
  const matched=new Set();
  assert.equal(west.length,3);
  for(const {lobby:e} of west)for(const path of [e.outline,e.stair].filter(Boolean)){
    for(const [u,d] of path){
      const x=e.x+e.dx*u-e.dz*d,z=e.z+e.dz*u+e.dx*d;
      inside(x,z);
      const [s]=westStation(x,z),gap=westGaps.find(([a,b])=>s>a+.08&&s<b-.08);
      assert.ok(gap,[e.name,s].join());
      matched.add(gap);
      assert.ok(parkCut(x,z,241));
      assert.ok(Math.abs(parkLift(x,z)-.10)<.005);
    }
  }
  assert.equal(matched.size,4);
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
  const bed=parkingGround(W.ground);
  let south=0,west=0,north=0,east=0,obstacles=0;
  function clear(x,z){
    inside(x,z);
    assert.ok(W.roadGap(x,z)>.19);
    for(const [X,Z,,a] of allRows){
      const u=x-X/10,v=z-Z/10,c=Math.cos(a/100),s=Math.sin(a/100);
      assert.ok(Math.abs(u*c-v*s)>1.12||Math.abs(u*s+v*c)>2.52,[X,Z,x,z].join());
    }
  }
  const buf=m=>({quad(a,b,c,d,n){
    if(a[2]<330&&a[0]>1324)north++;else if(a[0]>1400)east++;else if(a[2]<385)west++;else south++;
    for(const [x,y,z] of [a,b,c,d]){
      inside(x,z);
      assert.ok(Number.isFinite(y)&&n.every(Number.isFinite));
    }
    if(m==='lane'||m==='pave'){
      const [x,y,z]=a.map((v,i)=>(v+b[i]+c[i]+d[i])/4);
      assert.ok(Math.abs(y-bed(x,z)-parkLift(x,z))<.025);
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
  assert.equal(obstacles,23+36+2+5+4+2+23);
  assert.equal(items.filter(t=>t.k===5).length,2);
  assert.ok(items.filter(t=>t.k===2).length>215);
  for(const {x,z,k,s} of items){
    inside(x,z);
    if(k===5)corners(x,z,.8,1.9,s,clear);
  }
  assert.ok(south>1000&&south<2300,String(south));
  assert.ok(north>2100&&north<3000,north);
  // Includes both raised edges and the rounded returns at 8座/9座.
  assert.equal(east,2712);
  assert.ok(west>2000&&west<3600,west);
});

test('the dog at 3座 and drying trays at 2座 stay on the grass and keep their IDs',()=>{
  const west=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
    .filter(t=>['2座','3座'].includes(t.lobby.name)&&t.lobby.x>1240);
  const dog={k:'dog',id:'a',x:1258.3254,z:347.5025,m:new T.Object3D()};
  const tray={k:'peel',id:'b',x:1261.54155,z:304.89882,m:new T.Object3D()};
  const near={k:'other',x:dog.x,z:dog.z};
  const props=[dog,tray,{...near}];
  assert.ok(parkLift(dog.x,dog.z)>.18);
  placeWestFinds(props,W.ground);
  assert.deepEqual([dog.id,tray.id],['a','b']);
  assert.deepEqual(props[2],near);
  for(const p of [dog,tray]){
    const [w,d]=p===dog?[.22,.51]:[.834,.421];
    for(const u of [-w,w])for(const v of [-d,d]){
      const {x,y,z}=p.m.localToWorld(new T.Vector3(u,0,v));
      inside(x,z);
      assert.ok(!parkLift(x,z));
      assert.ok(!west.some(({lobby:e})=>horizonLift(e,x,z)));
      assert.ok(Math.abs(y-W.ground(x,z))<.016);
    }
  }
});
