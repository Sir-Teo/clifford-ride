import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {hedgeWalk,hedgeBlocked} from '../hedge-walk.js';
import {northDoors17,opening17,seventeenVerge,seventeenPole} from '../cuiyi-seventeen-east.js';
import {gardenCar} from '../garden-cars.js';
import {roadIndex,seg} from '../navigation.js';
import {signSites} from '../street-signs.js';
import {courtStair} from '../cuiyi-stairs.js';
import {street599,cuiyiSeventeen,compactSeventeen,seventeenLift,seventeenCut} from '../cuiyi-seventeen.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),street=W.roads[599];
function site(){
  const mesh={},shapes=[],solids=[];
  return {...W,mesh,shapes,solids,tops:[],walls:[],fits:[],mats:{},night:[],
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>shapes.push(p),cyl:(...p)=>shapes.push(p),
    solid:(...p)=>solids.push(p)};
}
const court=site(),extra=cuiyiSeventeen(court);
const walk=site(),photo=hedgeWalk(walk);
const cars=[...photo,...extra].filter(t=>t.k===4);
const buildings=site();
compactSeventeen(buildings,roofs);

test('The west court lies fully inside the first 祈福新邨 polygon and keeps both street ends',()=>{
  assert.deepEqual([street.p[0],street.p.at(-1)],W.pts(data.roads[599][5]));
  assert.ok(W.roads[580].p.some(([x,z])=>x===99.7&&z===-554.6));
  assert.equal(street.n,'绿怡十七街');
  for(let d=0;d<street.len;d+=.5)assert.ok(W.inside(estate,...W.at(street,d)));
  const unrelated=[-844,-5553,997,-5546];
  assert.equal(street599(unrelated),unrelated);
  const changed=site();
  changed.roads=W.roads.with(599,{...street,w:4});
  assert.deepEqual(cuiyiSeventeen(changed),[]);
  compactSeventeen(changed,roofs);
  assert.equal(changed.tops.length,0);
  for(const s of [court,buildings]){
    for(const m of Object.values(s.mesh))for(let i=0;i<m.nv*3;i+=3){
      assert.ok(Number.isFinite(m.P[i+1])&&W.inside(estate,m.P[i],m.P[i+2]));
    }
    for(const [,x,y,z] of [...s.shapes,...s.fits])assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
  }
});

test('Nine paired walkups share the tiled entrances, iron landings and original roof IDs',()=>{
  assert.deepEqual(buildings.tops.map(t=>t.bi),[41,42,898,900,901,902,903,905,910]);
  assert.ok(buildings.mesh.white.nv>=3*6*8);
  assert.deepEqual(buildings.tops.map(t=>t.p),[35,36,828,829,830,831,832,833,834].map(i=>roofs[i].p));
  assert.ok(buildings.mesh.tile.nv>=24&&buildings.mesh.crossRail.nv>=96);
  assert.ok(!buildings.mesh.qingyiNumber);
  for(const t of buildings.tops){
    const e=t.walkup;
    assert.ok(courtStair(t.cuiyi,e));
    assert.equal(t.cuiyi.roadIndex,599);
    for(const {x,z,k} of [...photo,...extra]){
      const lateral=Math.abs((x-e.x)*e.dx+(z-e.z)*e.dz),out=(x-e.x)*e.nx+(z-e.z)*e.nz;
      if(out<0||out>e.depth+1)continue;
      assert.ok(lateral>(k===4?3.3:1.24),[t.bi,x,z]);
    }
    for(const [x,z] of buildings.walls){
      const across=(x-e.x)*e.dx+(z-e.z)*e.dz,depth=(x-e.x)*e.nx+(z-e.z)*e.nz;
      if(depth>.01&&depth<e.depth)assert.ok(Math.abs(across)>1.4);
    }
  }
  // The compact fence must end at the existing beds in the supplied view.
  for(const [x,z] of buildings.walls)if(x>=-71.45&&x< -30)assert.ok(z< -554||z> -550.3);
});

test('All seventeen cars clear both ride lines at a 69 cm offset through the bend and angled bays',()=>{
  assert.equal(cars.length,17);
  const poles=[...extra,...photo].filter(t=>t.k<2);
  for(const [X,Z,k] of W.D.items){
    const x=X/10,z=Z/10;
    if(x>=-84&&x<=94&&k<2&&z> -566&&z< -548&&!hedgeBlocked({x,z,k}))poles.push({x,z});
  }
  for(const side of [-1,1])for(let d=0;d<street.len;d+=.05){
    const [a,b,u,v]=W.at(street,d),x=a-v*side*.69,z=b+u*side*.69;
    for(const car of cars){
      const c=Math.cos(car.s),s=Math.sin(car.s),dx=x-car.x,dz=z-car.z;
      assert.ok(Math.abs(dx*c-dz*s)>1.21||Math.abs(dx*s+dz*c)>2.62,[side,d,car.x]);
    }
    for(const tree of poles)assert.ok(Math.hypot(x-tree.x,z-tree.z)>.83,[side,d,tree.x]);
  }
});

test('Both wheel tracks of each angled car land on concrete and the bins leave the path open',()=>{
  const angled=extra.filter(t=>t.x<0&&t.k===4);
  assert.equal(angled.length,3);
  for(const car of angled){
    const c=Math.cos(car.s),s=Math.sin(car.s);
    for(const a of [-.82,.82])for(const l of [-1.4,1.4])
      assert.equal(seventeenLift(car.x+c*a+s*l,car.z-s*a+c*l),.119);
    assert.ok(seventeenCut(car.x,-556.1,599)&&!seventeenCut(car.x,-560.7,599));
  }
  for(const [x,z,w] of court.solids){
    if(x<0)assert.ok(x+w*.5< -3.96);
    assert.ok(W.roadGap(x,z)>.42);
  }
  assert.equal(seventeenLift(-45.5,-551.8),.154);
  assert.equal(seventeenLift(-46.2,-559.2),.14);
});

test('three east entrances in each direction leave the original street-side and checkpoint openings free',()=>{
  const north=northDoors17(site(),roofs);
  assert.deepEqual(north.map(t=>t.walkup.x).sort((a,b)=>a-b).map(x=>+x.toFixed(2)),[13.3,45.4,77.85]);
  assert.equal(seventeenVerge(W.D),W.D);
  const r=W.roads[599],other={...data,roads:data.roads.with(599,[7,4.6,0,0,r.n,[0,1,2,3]])};
  assert.equal(seventeenVerge(other),other);
  const fronts=buildings.tops.filter(t=>t.walkup.x>0);
  assert.deepEqual(fronts.map(t=>t.bi),[900,901,903]);
  for(const {walkup:e} of [...fronts,...north]){
    assert.ok(e.depth>=2.77);
    for(let u=1.38;u<=e.depth+.25;u+=.11){
      const z=e.z+e.nz*u;
      assert.ok(W.inside(estate,e.x,z)&&opening17(e.x,z));
      for(const [X,Z,k] of W.D.items)if(k<2)assert.ok(Math.hypot(e.x-X/10,z-Z/10)>1.7);
      for(const [x,,w,d,a=0] of court.solids){
        const reach=(w*Math.abs(Math.cos(a))+d*Math.abs(Math.sin(a)))/2;
        assert.ok(Math.abs(x-e.x)>reach+1.1);
      }
    }
  }
  for(let j=1;j<r.p.length;j++){
    const p=r.p[j-1],q=r.p[j];
    for(let k=0;k<estate.length;k++)assert.ok(seg(...estate[k],p,q)[0]>320);
  }
  for(const [d,x,z] of [[85.5,.9866,-556.938],[173.11,87.6627,-554.639]]){
    const [u,v]=W.at(r,d);
    assert.ok(Math.hypot(x-u,z-v)<.042);
  }
});

test('the photographed pickup, eight cars and scooters fit the angled bays and leave the garden gaps open',()=>{
  const east=extra.filter(t=>t.x>0);
  assert.equal(east.filter(t=>t.k===4).length,9);
  assert.equal(east.filter(t=>t.k===5).length,4);
  const frames=east.filter(t=>!t.vehicle).map(({x,z,s,k})=>({x,z,c:Math.cos(s),s:Math.sin(s),w:k===4?1.2:.42,l:k===4?2.6:.88,k}));
  const truck=east.find(t=>t.vehicle==='coveredPickup');
  assert.ok(truck);
  assert.ok(!court.solids.some(([x,z])=>x===truck.x&&z===truck.z));
  const {x,z,s:a}=truck,w=1.86,d=4.05;
  const mesh=gardenCar(truck.vehicle);
  assert.ok(mesh.children.length<=10);
  assert.ok(mesh.children.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)<=864);
  assert.deepEqual(truck.axles,{front:1.231,rear:-1.26,half:.726});
  frames.push({x,z,w:w/2,l:d/2,s:Math.sin(a),c:Math.cos(a)});
  for(const t of frames){
    const {x,z,c,s,w,l,k}=t;
    for(const m of [-1,1])for(const n of [-1,1]){
      const X=x+m*w*c+n*l*s,Z=z-m*w*s+n*l*c;
      assert.ok(W.inside(estate,X,Z)&&Z> -558);
      for(let j=1;j<street.p.length;j++)
        assert.ok(seg(X,Z,street.p[j-1],street.p[j])[0]>1.21);
      for(const g of [14,30.15,46.05,62.17,78.5])assert.ok(Math.abs(X-g)>1.23,[X,g].join());
      const v=m*(k===4?.91:k===5?.03:.726),u=n*(k===4?1.59:k===5?.68:1.26);
      const tx=x+v*c+u*s,tz=z-v*s+u*c;
      assert.ok(seventeenLift(tx,tz)===.13||W.roadGap(tx,tz)<.005,[tx,tz].join());
    }
    for(const b of frames){
      if(t===b)break;
      const reach=(q,u,v)=>q.w*Math.abs(u*q.c-v*q.s)+q.l*Math.abs(u*q.s+v*q.c);
      assert.ok([[s,c],[c,-s],[b.s,b.c],[b.c,-b.s]].some(([u,v])=>
        Math.abs((b.x-x)*u+(b.z-z)*v)>reach(t,u,v)+reach(b,u,v)),[x,b.x].join());
    }
  }
});

test('the new 17 enamel hangs on one iron post on the inner side of the guard island',()=>{
  const {roadH}=roadIndex(W.roads),draw=[];
  const names=signSites([street],roadH).filter(s=>s.x>0);
  assert.equal(names.length,1);
  assert.ok(names[0].meadows);
  assert.deepEqual([names[0].x,names[0].z],seventeenPole);
  for(const compact of [false,true]){
    const m=site();
    m.sign=(t,x,y,z,a,w,h,opt)=>draw.push({x,y,z,a,w,h,opt});
    assert.deepEqual(cuiyiSeventeen(m,compact),extra);
    assert.equal(m.solids.filter(([x,z])=>x===seventeenPole[0]&&z===seventeenPole[1]).length,1);
    for(const [x,z] of m.solids)if(x>0)assert.ok(W.inside(estate,x,z)&&z> -564);
  }
  assert.equal(draw.length,2);
  for(const {x,z,w,h,opt} of draw){
    assert.ok(W.roadGap(x,z)>.65&&z> -564);
    const words=[],g=new Proxy({fillText:t=>words.push(t)},{get:(a,k)=>a[k]??(()=>{})});
    opt.draw(g,w*opt.pixelsPerMetre,h*opt.pixelsPerMetre);
    assert.deepEqual(words,['绿怡','17','MEADOWS','STREET','街']);
  }
});

test('The seven porch and garden grates stay separate from the four kerb inlets on 绿怡十七街',()=>{
  const grates=[];
  function inlet(_,p){
    const [x,,z]=p(0,.315);
    assert.ok(W.inside(estate,x,z));
    for(const [u,v] of grates)assert.ok(Math.hypot(u-x,v-z)>1.1);
    grates.push([x,z]);
  }
  cuiyiSeventeen({...site(),drawDrain:inlet});
  assert.equal(grates.length,7);
  W.streetDrains(street,W.kerbCuts([]),inlet);
  assert.equal(grates.length,11);
});
