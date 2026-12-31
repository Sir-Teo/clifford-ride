import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex,seg} from '../navigation.js';
import {playFloor,playTerrace} from '../qianse-play.js';
import {chute,playSlide} from '../qianse-slide.js';
import {sunGarden,sunPlants} from '../qianse-sun.js';
import {edgeVerge} from '../qianse-edge.js';

W.setData(data);W.prepRoads();
const {nearRoad}=roadIndex(W.roads),ring=W.pts(W.D.estate[0]);
const {ground}=W,walls=[],boxes=[],blocks=[],B={},noop=()=>{};
const site={...W,walls,box:(...p)=>boxes.push(p),cyl:noop,sign:noop,beam:noop,ball:noop,
  V:(...p)=>p,buf:m=>B[m]??=new W.Buf(),solid:(x,z,w,d,angle=0)=>{
    blocks.push([x,z,w,d]);
    const c=Math.cos(angle),s=Math.sin(angle);
    const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2*c+j*d/2*s,z-i*w/2*s+j*d/2*c]);
    for(let j=0;j<4;j++)walls.push([...p[j],...p[(j+1)%4]]);
  }};
const plants=playTerrace(site);
const items=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
edgeVerge(items);sunPlants(items,ground);
items.push(...plants,...sunGarden(site));
const inside=(x,z)=>assert.ok(W.inside(ring,x,z)&&ring.every((a,i)=>
  seg(x,z,a,ring[(i+1)%ring.length])[0]>400),[x,z].join());

test('all three roofs stand inside the estate, with a seat only in the central arch',()=>{
  const caps=boxes.filter(([,x,,,w,h])=>x===117.25&&w===.112&&h===.099);
  assert.deepEqual(caps.map(q=>q[3]),[42.5,44.8,47.07]);
  assert.ok(caps[1][2]>caps[0][2]&&caps[1][2]>caps[2][2]);
  assert.equal(blocks.filter(([x,z,w])=>x===117.25&&z===44.8&&w<.6).length,1);
  assert.equal(boxes.filter(([m,x])=>m==='plain'&&x===116.13).length,3);
  for(const [x,z,X,Z] of walls)for(const p of [[x,z],[X,Z]]){
    inside(...p);
    assert.ok(nearRoad(...p).e>1);
  }
});

test('the single descending tube has a continuous return, rolled lip and a clear runout',()=>{
  let h=Infinity;
  for(let i=0;i<=900;i++){
    const [x,y,z]=chute(i/100);
    assert.ok(y<h&&y>playFloor(x,z));
    h=y;
  }
  for(let i=0;i<=2;i++){
    const [x,y,z]=chute(i),[X,Y,Z]=chute(i+6);
    assert.ok(Math.hypot(x-X,z-Z)>.99||y-Y>1.36);
  }
  const tube=new W.Buf();
  playSlide({...site,buf:()=>tube,box:noop,solid:noop});
  assert.ok(tube.nv<=2300&&tube.ni>8500&&tube.ni/3<=3600);
  // The straight reaches and each interior sample of the bend have
  // shared rings. The opening and lip each have two distinct skins.
  const section=t=>Array.from({length:tube.nv},(_,i)=>i).filter(i=>tube.U[i*2+1]===t);
  assert.equal(section(3.5).length,19);
  assert.equal(section(8.5).length,38);
  const lip=section(9).filter(i=>tube.N[4*i+2]<120);
  assert.equal(lip.length,38);
  for(const i of [0,19]){
    const h=j=>tube.P[lip[i+j]*3+1]-playFloor(125,50);
    assert.ok(h(9)>.04&&h(9)<.065);
    assert.ok(h(0)>.29&&h(0)<.32&&Math.abs(h(0)-h(18))<.001);
    for(let j=0;j<9;j++)assert.ok(h(j)>h(j+1)&&h(18-j)>h(17-j));
  }
  for(const t of [8,9]){
    let closed=0;
    for(let k=0;k<tube.ni;k+=3)
      if(tube.I.subarray(k,k+3).every(i=>tube.U[i*2+1]===t)){
        assert.ok(tube.I.subarray(k,k+3).every(i=>tube.N[4*i+2]>=120));
        closed++;
      }
    assert.equal(closed,36);
  }
  const x=[],z=[],heights=[];
  for(let i=0;i<tube.nv;i++){
    const [u,h,v]=tube.P.subarray(i*3,i*3+3);
    assert.ok(h>playFloor(u,v));
    x.push(u);z.push(v);heights.push(h);
  }
  assert.ok(Math.min(...heights)-playFloor(125,50)<.075);
  assert.ok(Math.max(...x)<126&&Math.max(...z)<50.61);
  for(let u=124.68;u<126;u+=.1)assert.equal(playFloor(u,51.2),26.794);
});

test('the five exposed edges retain their borders and the whole extended deck clears the terrain',()=>{
  for(const edge of [[120.28,32.86,120.28,41.06],[120.28,41.06,127.67,41.06],
    [127.67,41.06,127.67,51.94],[111.62,45.477,114.05655,51.94],[114.05655,51.94,127.67,51.94]])
    assert.ok(walls.some(w=>w.every((v,i)=>Math.abs(v-edge[i])<.002)),edge.join());
  for(let x=110.5;x<127.68;x+=.167)for(let z=32.86;z<52;z+=.164){
    const y=playFloor(x,z);
    if(y!=null)assert.ok(y-ground(x,z)>.025);
  }
  assert.equal(playFloor(111.9,48),undefined);
  assert.equal(playFloor(119,51.96),undefined);
  assert.equal(playFloor(127.72,48),undefined);
  assert.equal(playFloor(121,40.57),undefined);
});

test('the two green bays, steps, inside planted return and chute perimeter stay passable',()=>{
  const trunks=items.filter(t=>t.k<2&&t.x>107&&t.x<131&&t.z>24&&t.z<56);
  for(const [a,b,c,d,o] of [[110.6,44.1,115.34,44.1,.69],[113.17,28.79,113.17,44.2,.43],
    [113.61,42.5,119.41,42.5,.2],[114.8,47.07,119.61,47.07,.2],[126.76,42.09,126.76,51.12,.25],
    [116.67,51.24,126.73,51.24,.18],[114.38,45.98,115.72,50.79,.19],
    [121.1,41.94,126.57,41.94,.28]]){
    const length=Math.hypot(c-a,d-b),tx=(c-a)/length,tz=(d-b)/length;
    for(let j=0;j<=60;j++)for(const side of [-o,0,o]){
      const x=a+(c-a)*j/60-tz*side,z=b+(d-b)*j/60+tx*side;
      assert.ok(Number.isFinite(playFloor(x,z)),[x,z].join());
      assert.ok(walls.every(([u,v,U,V])=>seg(x,z,[u,v],[U,V])[0]>.39),[x,z].join());
      assert.ok(trunks.every(t=>Math.hypot(t.x-x,t.z-z)>.48),[x,z].join());
    }
  }
});
