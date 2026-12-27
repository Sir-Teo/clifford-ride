import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {acrossKangyiEntry,kangyiLook,kangyiSpeed,kangyiStreet,kangyiView} from '../kangyi-ride.js';
import {kangyiCanopy,kangyiLanding} from '../kangyi-canopy.js';
import {diewuSite} from '../diewu-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {clearance} from '../qinglu-canopy.js';

W.setData(data);
W.prepRoads();
const road=W.roads[kangyiStreet.road];

test('the eastbound ride crosses the centred doors and ends with a forward view',()=>{
  const {start,trim}=kangyiStreet,length=road.len-start-trim;
  assert.equal(road.n,'康怡三街');
  assert.ok(length>154&&length<155);
  const [x,z]=W.at(road,start),[X,Z]=W.at(road,road.len-trim);
  assert.ok(x<-330&&X> -176&&z<649&&Z>647);
  const dt=1/30;
  let last=kangyiView(0,length);
  assert.equal(Math.abs(last.pan),0);
  for(let s=0;s<length;s+=dt*kangyiSpeed){
    const pose=kangyiView(s,length-s);
    assert.ok(pose.pan<=0&&pose.pan> -1.24);
    assert.ok(Math.abs(pose.pan-last.pan)/dt<.4);
    assert.ok(Math.abs(pose.tilt-last.tilt)/dt<.16);
    last=pose;
  }
  assert.equal(Math.abs(last.pan),0);
  assert.ok(kangyiView(97,length-97).pan< -1.15);
  assert.ok(kangyiView(63,length-63).tilt>.55);
});

test('the lower camera sees the entrance and the top parapet from across the street',()=>{
  const {x,z,d,p,yaw,focus,fov,clearance}=kangyiLook('#kangyifront');
  const run=d*Math.cos(p),X=x+Math.sin(yaw)*run,Z=z+Math.cos(yaw)*run;
  const base=W.ground(x,z),eye=Math.max(base+focus+Math.sin(p)*d,W.ground(X,Z)+clearance);
  assert.ok(W.roadGap(X,Z)>2&&Z<z);
  const axis=Math.atan2(base+focus-eye,run);
  for(const y of [base,base+20.5])
    assert.ok(Math.abs(Math.atan2(y-eye,run)-axis)<fov*Math.PI/360);
  const roof=kangyiLook('#kangyiroofs');
  assert.ok(roof.focus+roof.d*Math.sin(roof.p)>40);
  assert.equal(kangyiLook('#kornville'),undefined);
});

test('new trunks and the scooter turnout leave the road, apartments and entrances clear',()=>{
  const tops=data.buildings.map(b=>{
    const p=W.pts(b[4]),diewu=diewuSite(b);
    if(!diewu)return {p};
    if(p.reduce((sum,[x,z],k)=>{
      const [X,Z]=p[(k+1)%p.length];
      return sum+x*Z-X*z;
    },0)>0)p.reverse();
    return {p,diewu,lo:Math.max(...p.map(([x,z])=>W.ground(x,z)))+.25};
  });
  const blocked=planDiewuDoors(tops,{...W,items:data.items});
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(i=>!blocked(i));
  const models=kangyiCanopy({...W,tops},items);
  const trees=models.filter(t=>t.k===0);
  assert.ok(trees.length>=20&&trees.length<60);
  assert.equal(models.filter(t=>t.k===5&&t.z<800).length,2);
  assert.equal(models.filter(t=>t.k===5&&t.z>830).length,11);
  const blocks=tops.filter(t=>t.diewu?.side==='south');
  for(const t of models){
    const {x,z,k}=t;
    assert.ok(W.roadGap(x,z)>.75);
    for(const {p,walkup:e} of blocks){
      assert.ok(clearance(p,x,z)>(k===0?3.54:k===5?.63:.39),JSON.stringify([t,clearance(p,x,z)]));
      const u=x-e.x,v=z-e.z,d=u*e.nx+v*e.nz;
      assert.ok(d<0||d>e.depth+.6||Math.abs(u*e.dx+v*e.dz)>1.43);
    }
  }
  const stone=new W.Buf();
  kangyiLanding({...W,buf:()=>stone});
  assert.equal(stone.ni,4*3*6);
  for(let i=0;i<stone.nv;i++){
    const [x,y,z]=stone.P.subarray(3*i,3*i+3);
    assert.ok(Math.abs(y-W.ground(x,z)-.096)<.001);
    assert.ok(W.roadGap(x,z)>0);
  }
});

test('the angled parking rows leave all three exits onto 祈福大道 open',()=>{
  const cars=data.items.filter(t=>t[2]===4)
    .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const rejected=cars.filter(t=>acrossKangyiEntry(t,W.roads));
  assert.equal(rejected.length,7);
  for(const i of [485,490,494]){
    const r=W.roads[i];
    assert.ok(r.p.at(-1)[0]> -154);
    for(let d=r.len-16;d<r.len-4;d+=.2){
      const [x,z,u,v]=W.at(r,d);
      for(const side of [-1,0,1]){
        const lane=side*(r.w/2-.6),X=x-v*lane,Z=z+u*lane;
        for(const t of cars){
          if(t.x< -170||t.x> -154||Math.abs(t.z-Z)>5||rejected.includes(t))continue;
          const dx=X-t.x,dz=Z-t.z,s=Math.sin(t.s),c=Math.cos(t.s);
          assert.ok(Math.abs(s*dx+c*dz)>=2.6||Math.abs(c*dx-s*dz)>=1.2);
        }
      }
    }
  }
  assert.ok(rejected.some(t=>t.x===-159.4&&t.z===645.9));
  assert.ok(rejected.some(t=>t.x===-159.4&&t.z===648.8));
  assert.ok(!acrossKangyiEntry({x:-159.4,z:648.8,s:0,k:0},W.roads));
  assert.ok(!acrossKangyiEntry({x:-159.4,z:661,s:0,k:4},W.roads));
});
