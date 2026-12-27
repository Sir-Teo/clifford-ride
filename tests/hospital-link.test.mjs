import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {underLink,linkLift,hospitalLane} from '../hospital-link.js';
import {hospitalConnection} from '../hospital-avenue.js';
import {hospitalBlocked,courtLift} from '../hospital-courts.js';
import {MeshStandardMaterial,Texture} from '../lib/three.module.min.js';
W.setData(data);W.prepRoads();
const r=W.roads[612];
const towers=[919,921].map(i=>{
  const [st,floors,,name,ring,,{height,podium}]=W.D.buildings[i];
  const p=W.pts(ring),lo=Math.max(...p.map(t=>W.ground(...t)))+.25;
  return {p,lo,top:lo+height,st,name,floors,podium};
});
const pen=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]||(()=>{})});

for(const compact of [true,false])test('raised hospital passage stays open over 612 in '+(compact?'compact':'full'),()=>{
  const buffers={},signs=[],solids=[],night=[];
  const mats={clinicTransom:new MeshStandardMaterial()};
  let triangles=0,clear=Infinity;
  function point(x,y,z){
    assert.ok([x,y,z].every(Number.isFinite));
    if(z< -706&&z> -718&&Math.abs(x+301.8)<2.72)
      clear=Math.min(clear,y-W.ground(x,z)-W.roadY(r.c));
  }
  const env={...W,compact,mats,night,tops:towers,cv:()=>[{},pen],tx:()=>new Texture(),
    buf:m=>buffers[m]??=new W.Buf(),
    box(m,x,y,z,w,h,d,c,a=0){
      assert.ok(w>0&&h>0&&d>0);
      triangles+=12;
      for(const X of [-w/2,0,w/2])for(const Z of [-d/2,0,d/2])point(x+X*Math.cos(a)+Z*Math.sin(a),y,z+Z*Math.cos(a)-X*Math.sin(a));
    },
    sign(t,x,y,z,a,w,h,o){signs.push([t,x,z]);o.draw?.(pen,100,100)},
    cyl(m,x,y,z){point(x,y,z);triangles+=24},
    ball(m,x,y,z){point(x,y,z);triangles+=144},
    solid(...s){solids.push(s)}
  };
  hospitalConnection(env,towers[0]);
  for(const b of Object.values(buffers)){
    triangles+=b.ni/3;
    for(let i=0;i<b.nv;i++)point(...b.P.subarray(i*3,i*3+3));
  }
  assert.equal(buffers.hosp.nv/4,6*2*(25-6));
  assert.ok(buffers.clinicLink.nv>200);
  assert.ok(triangles<18000,String(triangles));
  assert.ok(clear>4.6&&clear<5.55,String(clear));
  assert.ok(signs.length===3&&signs[0][0].startsWith('P'));
  assert.ok(mats.clinicLink!==mats.clinicTransom&&night.some(([m,g])=>m===mats.clinicLink&&g>0));
  for(const [x,z,w,d] of solids){
    for(const a of [-w/2,0,w/2])for(const b of [-d/2,0,d/2])
      assert.ok(W.roadGap(x+a,z+b)>.65,JSON.stringify([x,z,w,d]));
  }
});

test('no current parking pad occupies the undercroft and lane level stays intact',()=>{
  const suppressed=W.D.bays.filter(([x,z])=>underLink(x/10,z/10));
  assert.deepEqual(suppressed.map(b=>b[1]),[-7217,-7163,-7109,-7054]);
  for(const [x,z] of suppressed)assert.ok(hospitalBlocked({x:x/10,z:z/10,k:4}));
  for(let d=48;d<72;d+=.5){
    const [x,z]=W.at(r,d);
    assert.equal(linkLift(x,z),0);
    assert.equal(courtLift(x,z),0);
    if(d>53&&d<61){
      assert.equal(linkLift(x-3.41,z),.18);
      assert.equal(linkLift(x+3.4,z),.154);
    }
  }
});

test('soft shadow stays on the matched ribbon and both drains follow the grade',()=>{
  const batch=new W.Buf(),kerb=new W.Buf(),stations=[],cols=[[-2.75],[2.75]];
  const h=W.roadY(r.c);
  for(let d=36;d<=78;d+=3){
    stations.push(d);
    const [x,z,dx,dz]=W.at(r,d);
    for(const [v] of cols)batch.v(x-v*dz,0,z+v*dx,0,1,0,0,0,1,1,1);
  }
  const before=batch.C.slice();
  hospitalLane({...W,buf:()=>kerb},r,{batch,first:0,stations,cols},h);
  const drain=new Set();
  for(let i=0;i<batch.nv;i++){
    const z=batch.P[i*3+2],k=i*4;
    if(z> -716&&z< -710)assert.ok(batch.C[k]<before[k]*.61);
    if(z< -720||z> -705)assert.equal(batch.C[k],before[k]);
    assert.equal(batch.C[k+3],before[k+3]);
  }
  for(let i=0;i<kerb.nv;i++){
    const [x,y,z]=kerb.P.subarray(i*3,i*3+3);
    if(Math.abs(x+301.8)>2)continue;
    assert.ok(Math.abs(y-W.ground(x,z)-h)<.063);
    if(Math.abs(x+301.8)>.22){
      const d=Math.round((z+718.08)/11.45);
      assert.ok(Math.abs(z+718.08-11.45*d)<.22);
      drain.add(d);
    };
  }
  assert.equal(drain.size,2);
});
