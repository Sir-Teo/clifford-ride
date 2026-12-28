import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg} from '../navigation.js';
import {parkWalk,parkRoute,parkCentre,parkPlants} from '../park-walk.js';
import {rabbit,tortoise} from '../park-animals.js';
import {qianseGrove} from '../qianse-grove.js';
import {gardenSteps} from '../qianse-crossings.js';
import {edgeVerge} from '../qianse-edge.js';
import {playCourt,onShadePad,outlet,onOutlet} from '../qianse-playcourt.js';

W.setData(data);W.prepRoads();
const garden=W.pts(data.areas[135][1]),estate=W.pts(data.estate[0]);
const cells={},walls=[],solids=[],boxes=[],posts=[],mats={plain:{clone:()=>({})}};
playCourt({...W,mats,walls,solid:(...r)=>solids.push(r),box:(...r)=>boxes.push(r),
  cyl:(...r)=>posts.push(r),buf:m=>cells[m]??=new W.Buf()});
const clearance=(x,z)=>Math.min(...walls.map(([u,v,a,b])=>seg(x,z,[u,v],[a,b])[0]),
  ...solids.map(([a,b,w,h,r=0])=>{
    const u=(x-a)*Math.cos(r)-(z-b)*Math.sin(r),v=(x-a)*Math.sin(r)+(z-b)*Math.cos(r);
    return Math.hypot(Math.max(0,Math.abs(u)-w/2),Math.max(0,Math.abs(v)-h/2));
  }));
const vertices=b=>Array.from({length:b.nv},(_,i)=>Array.from(b.P.subarray(3*i,3*i+3)));

test('the entire play court is inside the garden and clear of the main walk',()=>{
  for(const [x,z] of [[106,-515],[130,-515],[106,-452],[130,-452]]){
    assert.ok(W.inside(estate,x,z)&&W.inside(garden,x,z));
    assert.ok(estate.every((p,i)=>seg(x,z,p,estate[(i+1)%estate.length])[0]>410));
  }
  const check=(x,z)=>assert.ok(x>106&&x<130&&z> -515&&z< -452&&W.inside(garden,x,z));
  for(const b of Object.values(cells)){
    assert.ok(b.nv>0&&b.ni>0&&b.P.every(Number.isFinite)&&b.U.every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    for(const [x,,z] of vertices(b))check(x,z);
  }
  for(const [,x,,z,w,,d] of boxes)for(const s of [-1,1])check(x+s*w/2,z+s*d/2);
  for(const [,x,,z,r] of posts)for(const s of [-1,1])check(x+s*r,z+s*r);
  for(const [x,z] of parkRoute)assert.ok(clearance(x,z)>2.6);
  assert.equal(mats.parkBole.map.image.data.byteLength,65536);
  assert.ok(mats.parkBole.map.image.data.some((c,i)=>i%4===2&&c<135));
});

test('reverse views locate the shell, its open chute and the two spotted roofs',()=>{
  const [X,Z]=parkCentre,x=X-tortoise.u,z=Z+tortoise.d;
  // Least-squares crossing of the nine corrected panorama bearings, independent
  // of the three earlier road-axis fits. Ears are much less well constrained.
  assert.ok(Math.hypot(x-111.12,z+496.62)<1);
  assert.ok(X-rabbit.u>x&&Z+rabbit.d>z);
  const a=Math.sin(tortoise.turn),b=Math.cos(tortoise.turn);
  const steel=vertices(cells.metal).filter(([x,,z])=>z< -490);
  const track=steel.filter(([u,,v])=>Math.abs((u-x)*b-(v-z)*a)<.39).map(([u,y,v])=>[
    (u-x)*a+(v-z)*b,y-W.ground(u,v)]).sort((m,n)=>m[0]-n[0]);
  assert.ok(track.length>80&&track[0][1]>2.12&&track.at(-1)[1]<.42);
  assert.ok(track.at(-1)[0]>3.51);
  for(let i=1;i<track.length;i++)if(track[i][0]-track[i-1][0]>.1)
    assert.ok(track[i][1]<track[i-1][1]);
  for(let d=1.54;d<=3.52;d+=.1)for(const side of [-1,1])
    assert.ok(clearance(x+d*a+side*.61*b,z+d*b-side*.61*a)<.01);
  for(const [x,z] of [[122.27,-512.56],[110.27,-485.24]]){
    const cap=vertices(cells.white).filter(([u,,v])=>Math.hypot(x-u,z-v)<1.68);
    assert.equal(cap.length,481+11*15);
    assert.ok(cap.every(([u,h,v])=>h-W.ground(u,v)>2.05));
    for(let j=0;j<64;j++){
      const u=x+2.197*Math.cos(j*Math.PI/32),v=z+2.197*Math.sin(j*Math.PI/32);
      assert.ok(onShadePad(u,v));
      assert.equal(gardenSteps(u,v,W.ground),W.ground(u,v)+.116);
    }
  }
  assert.ok(posts.some(([,x,,z])=>x===110.27&&z===-485.24));
  assert.equal(boxes.filter(([,x,,z,,h])=>x<110.27&&Math.abs(z+485.24)<1&&h===.387).length,16);
});

test('paired dishes have a deep bowl, rim and opposite faces, and the trunk has four square reveals',()=>{
  const metal=vertices(cells.metal);
  for(const [x,z,s] of [[112.56,-468.57,1],[122.92,-476.43,-1]]){
    const dish=metal.filter(([u,,v])=>Math.hypot(x-u,z-v)<.86);
    const depth=dish.map(([u,,v])=>((u-x)*10.36-(v-z)*7.86)*s/Math.hypot(10.36,7.86));
    assert.ok(Math.min(...depth)<-.34&&Math.abs(Math.max(...depth))<.001);
    assert.ok(dish.length>700&&Math.abs(Math.max(...dish.map(([,h])=>h))-Math.min(...dish.map(([,h])=>h))-1.526)<.001);
    assert.ok(solids.some(([u,v,w,,a])=>Math.hypot(x-u,z-v)<.13&&w>1.64&&Math.sin(a)*s>.79));
  }
  const reveals=metal.filter(([x,,z])=>z> -463&&x<110);
  assert.equal(reveals.length,4*(11+5)*4);
  assert.ok(reveals.every(([x,h,z])=>h-W.ground(x,z)>2.11&&h-W.ground(x,z)<3.07));
  const perimeter=walls.filter(([,z])=>z> -465);
  assert.equal(perimeter.length,72);
  for(const [i,[x,z,u,v]] of perimeter.entries()){
    const [a,b]=perimeter[(i+1)%72];
    assert.ok(Math.hypot(u-a,v-b)<.00001);
    assert.ok(Math.hypot(x-111.63,z+459.58)>3.82);
  }
});

test('the chute runout and benches remain free of trunks and the grating ends at the pad',()=>{
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(
    t=>t.x>=105&&t.x<=132&&t.z> -520&&t.z< -450);
  qianseGrove(items);parkPlants(items);edgeVerge(items);
  for(const {x,z,k} of items)if(k<2){
    assert.ok(clearance(x,z)>.72,[x,z].join());
    assert.ok(Math.hypot(x-108.32,z+493.86)>1.42);
    assert.ok(!onShadePad(x,z,.4));
  }
  const scene={};
  parkWalk({...W,mats:null,walls:[],buf:k=>scene[k]??=new W.Buf()});
  const pad=vertices(scene.walkPlaster).filter(([x,y,z])=>onOutlet(x,z)&&Math.abs(y-W.ground(x,z)-.129)<.001);
  assert.ok(pad.length>70&&pad.some(([x,,z])=>x<108.69&&z> -493.9));
  for(const key of ['walkIron','qianseLeaves'])for(const [x,y,z] of vertices(scene[key]))
    if(y-W.ground(x,z)<.28)assert.ok(!onShadePad(x,z,-.14)&&!onOutlet(x,z,-.14),[key,x,z].join());
});
