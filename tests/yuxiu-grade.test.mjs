import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {grid} from '../road-surface.js';
import {schoolDriveGrade} from '../yuxiu-grade.js';
import {makeYuxiu,yuxiuLift,yuxiuMap} from '../yuxiu.js';

W.setData(data);W.prepRoads();
const {ground,D,terr}=W;
const estate=W.pts(data.estate[0]);
const near=(x,y,e=.00002)=>assert.ok(Math.abs(x-y)<e,`${x} vs ${y}`);
const parts=[],walls=[],solids=[],materials={},patches=[],signs=[];
const items=makeYuxiu({ground,lin:W.lin,buf:k=>materials[k]??=new W.Buf(),walls,tops:[],
  solid:(...p)=>solids.push(p),box:(...p)=>parts.push(p),sign:(...p)=>signs.push(p),
  cyl(){},ball(){},speck(){},patch:(...p)=>patches.push(p),schoolGoal(){}},D.yuxiu);

test('The two patches and the full influence of the drive controls stay inside Qifu',()=>{
  const {nx}=terr,H=Float32Array.from(data.terrain.h,y=>y/20);
  const before=H.slice();
  schoolDriveGrade({nx,H},data.box);
  for(let i=0;i<H.length;i++){
    if(H[i]===before[i])continue;
    const x=data.box[0]+12*(i%nx),z=data.box[2]+12*Math.floor(i/nx);
    assert.ok(x>=-1102&&x<=-946&&z>=68&&z<=128);
    for(const u of [x-12,x+12])for(const v of [z-12,z+12])assert.ok(W.inside(estate,u,v));
  }
  for(const patch of [terr.campus,terr.forecourt]){
    const {x0,z0,nx,nz}=patch;
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      const x=x0+i*1.5,z=z0+j*1.5;
      assert.ok(W.inside(estate,x,z));
      if(!j||!i||j===nz-1||i===nx-1)near(patch.offset(x,z),0);
    }
  }
  for(let z=129.5;z<=222.5;z+=1.5)for(let x=-1114;x<=-1108;x+=1.5){
    const west=grid(-1114,z)+.014*(x+1114);
    near(ground(x,z),west+(grid(x,z)-west)*Math.max(0,(z-218)/6));
  }
  for(const item of items)assert.ok(W.inside(estate,item.x,item.z));
  for(const [,x,,z] of parts)assert.ok(W.inside(estate,x,z));
});

test('The two 1.5 metre grids meet the original triangles with exact ride heights',()=>{
  const mesh=W.terrainGeometry(terr,W.box),p=mesh.attributes.position.array,idx=mesh.index.array;
  let n=0;
  for(let t=0;t<idx.length;t+=3){
    const a=3*idx[t],b=3*idx[t+1],c=3*idx[t+2];
    const x=(p[a]+p[b]+p[c])/3,z=(p[a+2]+p[b+2]+p[c+2])/3;
    if(!(x> -1114&&x< -934&&z<224&&(z>128||z>104&&x> -946)))continue;
    const area=(p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2]);
    near(area,2.25);
    near((p[a+1]+p[b+1]+p[c+1])/3,ground(x,z));
    n++;
  }
  assert.equal(n,2*(120*64+8*16));
});

test('Level playing strips have eight baskets, four practice goals and a southern stone bank',()=>{
  for(const [x,z,X,Z] of [[-1097,164,-1013,212],[-1095,132,-1022,160]]){
    assert.equal(patches.filter(p=>p[0]===x&&p[1]===z&&p[2]===X&&p[3]===Z).length,1);
    for(let a=x;a<=X;a+=.5)for(let b=z;b<=Z;b+=.5)near(ground(a,b),26.52);
  }
  assert.equal(parts.filter(([m,x,y,z,w,h])=>m==='lobbyGlass'&&w===1.78&&h===1.04).length,8);
  assert.equal(parts.filter(([m,x,y,z,w,h])=>m==='white'&&w===2.04&&h===.058&&y>27).length,4);
  assert.ok(walls.some(([x,z,X,Z])=>x< -1097&&z>214&&X> -1013&&Z<215));
  for(let x=-1097;x<=-1013;x++)assert.ok(ground(x,216.5)-ground(x,215)>1.9);
  for(const p of yuxiuMap.beds){
    const [[x,z],,[X,Z]]=p;
    const top=ground((x+X)/2,(z+Z)/2)+.29;
    for(const [u,v]of p)assert.ok(top>ground(u,v)&&top-.68<ground(u,v));
  }
});

test('Steps, landing and parked scooters leave both school walks open',()=>{
  const stairs=parts.filter(([m,x])=>m==='pave'&&x===-1018);
  assert.equal(stairs.length,7);
  for(const [,x,y,z,w,h,d] of stairs)for(let a=x-w/2;a<=x+w/2;a+=.25)for(const b of [z-d/2+.001,z,z+d/2-.001]){
    near(ground(a,b)+yuxiuLift(a,b),y+h);
    assert.ok(yuxiuLift(a,b)>.02);
    assert.ok(!solids.some(([i,j,W,D])=>Math.abs(a-i)<W/2&&Math.abs(b-j)<D/2));
  }
  const scooters=items.filter(t=>t.k===5);
  assert.equal(scooters.length,18);
  assert.ok(signs.some(([,x,,z,,w])=>Math.abs(x+994.99)<.001&&z>121&&w===.77));
  for(const t of scooters){
    assert.equal(yuxiuLift(t.x,t.z),.105);
    assert.ok(t.z>122&&t.z<123&&t.x> -995);
    for(const q of scooters)if(q!==t)assert.ok(Math.hypot(q.x-t.x,q.z-t.z)>1.22);
  }
  for(let x=-1009.5;x<=-1006;x+=.25)for(let z=114.95;z<=119;z+=.05)assert.equal(yuxiuLift(x,z),.105);
});

test('Both approaches, south portal and hall walk climb smoothly',()=>{
  const route=(p,limit)=>{
    for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],[X,Z]=p[i],d=Math.hypot(X-x,Z-z),n=Math.ceil(d*10);
      let h=ground(x,z);
      for(let j=1;j<=n;j++){
        const u=x+(X-x)*j/n,v=z+(Z-z)*j/n,y=ground(u,v);
        assert.ok(Math.abs(y-h)*n/d<limit,`${u},${v}`);
        h=y;
      }
    }
  };
  route([[-1111,103],[-1102,105],[-1011,121],[-1005,119],[-942,119]],.03);
  route([[-1011,121],[-1012.4,136],[-1011,178],[-1007,182],[-968,182],[-968,158]],.071);
  for(const x of [-976,-974,-972,-970])route([[x,182],[x,222]],.125);
  assert.ok(ground(-1011,121)-ground(-1111,103)>1.1);
  assert.ok(ground(-1011,121)-ground(-1111,103)<1.5);
});

test('East lane contact marks follow both tyres, including reversed scooters',()=>{
  const [x,z,X,Z,,draw]=patches.find(([a,b])=>a===-1005&&b===112);
  const marks=[],stack=[];
  let frame=[0,0,1,0],shade=false;
  const pen=new Proxy({
    save(){stack.push(frame.slice())},restore(){frame=stack.pop()},
    translate(dx,dz){const [x,z,c,s]=frame;frame=[x+c*dx-s*dz,z+s*dx+c*dz,c,s]},
    rotate(a){frame[2]=Math.cos(a);frame[3]=Math.sin(a)},
    createRadialGradient(){shade=true;return {addColorStop(){}}},
    fillRect(){if(shade)marks.push([x+frame[0],z+frame[1]])}
  },{get:(t,k)=>t[k]??(()=>{})});
  draw(pen,X-x,Z-z);
  const bikes=items.filter(t=>t.k===5);
  assert.equal(marks.length,3*bikes.length);
  for(const b of bikes)for(const d of [0,.662,-.57]){
    const [u,v]=marks.shift();
    near(u,b.x+d*Math.sin(b.s));
    near(v,b.z+d*Math.cos(b.s));
  }
});
