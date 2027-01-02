import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {grid} from '../road-surface.js';
import {roadIndex,roadLift} from '../navigation.js';
import {lakePaving,lakeFloor} from '../lake-walk.js';
import {fanPlants,southFan,lakeForecourt} from '../lake-forecourt.js';

W.setData(data);
W.prepRoads();

test('the ring road forecourt keeps the turning space and tree gap clear',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  fanPlants(items);
  for(const {x,z,k} of items)if(k<4)assert.ok(!southFan(x,z,.58),[x,z].join());
  const mesh=new W.Buf(),solids=[],lamps=[],bikes=[],signs=[];
  const buffers={lakePave:mesh},boxes=[];
  let triangles=0;
  lakeForecourt({ground:W.ground,lin:W.lin,mats:{lakePave:{},lakeDownlight:{}},items:bikes,sign:(...args)=>signs.push(args),
    buf:(m,x)=>buffers[m==='metal'&&x>=500?'east':m]??=new W.Buf(),solid:(...q)=>solids.push(q),
    cyl(...q){triangles+=4*q[7]},
    box(...q){triangles+=12;boxes.push(q)},
    at:(...q)=>q,put(m,g,p){triangles+=g.index.count/3;lamps.push(p)}});
  for(const b of Object.values(buffers))triangles+=b.ni/3;
  assert.ok(triangles+2*signs.length<=1710,String(triangles));
  assert.equal(signs.length,1);
  const [,u,H,v,a,w1,h1]=signs[0];
  const plate=boxes.find(b=>b[1]===u&&b[4]===w1);
  assert.ok(plate&&v>plate[3]+plate[6]/2&&a===0);
  assert.ok(Math.abs(H-h1/2-plate[2])<.001);
  assert.ok(solids.some(([x,z])=>x===u&&z===plate[3]));
  assert.ok(!southFan(u,v,1));
  for(const t of items)if(t.k<2)assert.ok(Math.hypot(t.x-u,t.z-v)>1);
  // Pale bands, raised lettering and domed fixture. The plate clears
  // both the original tree and the narrowest part of the paving.
  assert.equal(boxes.filter(b=>b[7]==='#ecdfc7').length,3);
  const [,X,Y,Z,w,h,d]=boxes.find(b=>b[7]==='#1f3567');
  assert.equal(southFan(X+w/2,Z,.1),false);
  for(const t of items)if(t.k===0)assert.ok(Math.hypot(t.x-X,t.z-Z)>1);
  const {P,nv}=buffers.metal;
  let face=0;
  for(let i=0;i<3*nv;i+=3)if(P[i+2]>Z+d/2){
    assert.ok(Math.abs(P[i]-X)<w/2&&P[i+1]>Y&&P[i+1]<Y+h);
    face++;
  }
  assert.equal(face,32);
  // The dark lip overhangs the stem by 7 cm. Only its underside faces down.
  const shell=buffers.east,x=510.68,z=860.29;
  assert.ok(solids.some(([u,v,w,d])=>u===x&&v===z&&w===.44&&d===.44));
  assert.ok(shell.P[1]<lakeFloor(x,z,W.ground,18.31));
  assert.ok(shell.nv<=73&&shell.ni/3<=88);
  let underside=0;
  for(let i=0;i<shell.ni;i+=3){
    const [a,b,c]=shell.I.subarray(i,i+3);
    const delta=j=>[0,1,2].map(k=>shell.P[j*3+k]-shell.P[a*3+k]);
    const [u,v,s]=delta(b),[U,V,S]=delta(c);
    const [nx,ny,nz]=shell.N.subarray(a*4,a*4+3);
    assert.ok((v*S-s*V)*nx+(s*U-u*S)*ny+(u*V-v*U)*nz>0);
    if(ny<0){
      const r=[a,b,c].map(j=>Math.hypot(shell.P[j*3]-x,shell.P[j*3+2]-z));
      assert.ok(Math.abs(Math.max(...r)-Math.min(...r)-.07)<.0001);
      underside++;
    }
  }
  assert.equal(underside,16);
  assert.equal(lamps.length,3);
  assert.equal(bikes.length,3);
  for(const {x,z} of bikes)solids.push([x,z,.95,1.9]);
  function clear(x,z){
    assert.ok(lakePaving(x,z));
    for(const [u,v,w,d] of solids)assert.ok(Math.abs(u-x)>w/2+.6||Math.abs(v-z)>d/2+.6);
  }
  for(let z=846;z<=865;z+=.1)for(const x of [501.3,502.1,503])clear(x,z);
  for(let x=493;x<510;x+=.1)clear(x,862);
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.subarray(i*3,i*3+3);
    if(y<W.ground(x,z))continue;
    assert.ok(Math.abs(y-lakeFloor(x,z,W.ground,18.31))<.012,[x,y,z].join());
  }
  // Check the interior of every new triangle, including the ground
  // gradient change two metres into the bricks.
  for(let i=0;i<mesh.ni;i+=3){
    const [a,b,c]=mesh.I.subarray(i,i+3);
    if(mesh.N[a*4+1]!==127)continue;
    const [x,y,z]=[0,1,2].map(k=>(mesh.P[a*3+k]+mesh.P[b*3+k]+mesh.P[c*3+k])/3);
    if(z<852)assert.ok(Math.abs(y-lakeFloor(x,z,W.ground,18.31))<.012,[x,y,z]);
  }
  // Eight new street panels close the edge, offset by five uprights
  // removed at the pier faces. Check every kerb normal and both seams.
  assert.equal(mesh.nv,9*11+8*8+8*4);
  assert.equal(mesh.ni,(8*10+8)*6);
  const front=new Set();
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.subarray(i*3,i*3+3);
    if(Math.abs(z-865.1)<.0001&&mesh.N[i*4+1]===127)front.add(x+','+y);
  }
  assert.equal(front.size,9);
  let faces=0;
  for(let i=0;i<mesh.ni;i+=6){
    const [a,b,c]=mesh.I.subarray(i,i+3);
    if(mesh.N[4*a+1])continue;
    const [x,y,z]=mesh.P.subarray(a*3,a*3+3),[X,Y,Z]=mesh.P.subarray(b*3,b*3+3);
    const [nx,,nz]=mesh.N.subarray(4*a,4*a+3);
    const u=(x+X)/2,v=(z+Z)/2;
    assert.ok(southFan(u-.0001*nx,v-.0001*nz)&&!southFan(u+.0001*nx,v+.0001*nz));
    assert.ok((Z-z)*nx-(X-x)*nz>0&&mesh.P[c*3+1]<Y);
    if(nz===127){
      assert.ok(front.has(x+','+y)&&front.has(X+','+Y));
      faces++;
    }
  }
  assert.equal(faces,8);
  assert.ok(!lakePaving(502,838));
  assert.equal(W.roads[623].p[0][0],501.3);
});

test('daytime conversation and crossing stay on the south apron, away from the scooters',async()=>{
  const {estateWalkers}=await import('../estate-life.js');
  const {positionOnPath}=await import('../campus-life.js');
  const group=estateWalkers(W.D,c=>c);
  const pair=group.filter(o=>o.path.area==='fanTalk');
  const paths=group.filter(o=>o.path.area==='fanWalk');
  assert.equal(pair.length,2);
  assert.equal(paths.length,1);
  assert(pair.every(o=>o.chat&&o.path.day&&!o.path.speed));
  const [a,b]=pair.map(o=>o.path);
  assert(b.x-a.x>.9&&Math.sin(a.h)>.9&&Math.sin(b.h)<-.9);
  for(const {x,z} of [a,b])assert(southFan(x,z,-.4)&&495.6-x>1.1);
  const p=paths[0].path;
  assert(p.day&&p.speed>0);
  for(let t=0;t<2*p.half/p.speed;t+=.04){
    const {x,z,h}=positionOnPath(p,t,{});
    for(const d of [-p.dodge,0,p.dodge]){
      const u=x+d*Math.cos(h),v=z-d*Math.sin(h);
      assert(southFan(u,v,-.35));
      assert(v>859.52+1.55&&u<510.68-1);
      for(const q of [a,b])assert(Math.hypot(u-q.x,v-q.z)>1);
    }
  }
});

test('the grass meets the landward coping without covering path 713 or moving the shoreline',()=>{
  const {fanBank}=W.terr,{roadH}=roadIndex(W.roads);
  const turf=(x,z)=>grid(x,z)+fanBank.offset(x,z);
  const height=(x,z)=>lakePaving(x,z)?lakeFloor(x,z,W.ground,18.31)
    :W.ground(x,z)+roadLift(roadH,x,z,W.roadY);
  assert.equal(fanBank.indices/3,140);
  const [,a,b]=W.roads[713].p;
  for(let i=0;i<=240;i++){
    const x=494+i/20,z=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
    for(let j=-20;j<=24;j++){
      const v=z+j*.05;
      assert.ok(turf(x,v)<W.ground(x,v)+.09,[x,v]);
    }
    for(const v of [812,818,820,826,830,836])assert.equal(turf(x,v),grid(x,v));
  }
  // The far end stays unpaved. Sample both sides of the clear tree gap
  // at a full sprint step, including the two material changes.
  for(const x of [500.8,501.3,502.1,502.9,503.4]){
    for(let i=0;i<1500;i++){
      const z=822+i*.02;
      if(z>823.5&&z<845.9){
        assert.ok(!lakePaving(x,z));
        assert.ok(Math.abs(turf(x,z)-height(x,z))<.003);
      }
      assert.ok(Math.abs(height(x,z)-height(x,z+.27))<.045,[x,z]);
    }
  }
});
