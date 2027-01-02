import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {gate,gateIsland} from '../gate-island.js';
import {schoolCanopy,schoolLaneX} from '../school-garage.js';
import {carriageOffset,xueyuanCars} from '../xueyuan-ride.js';
import {garageBays} from '../garage-front.js';
import {centre,garageBay,gatePlaza} from '../xueyuan-edges.js';
import {Vector3} from '../lib/three.module.min.js';

W.setData(data);W.prepRoads();
const noop=()=>{},boxes=[],solids=[],walls=[],quads=[];
const env={...W,mats:{},walls,compact:false,box:(m,x,y,z,w,h,d)=>boxes.push({m,x,y,z,w,h,d}),cyl:noop,ball:noop,beam:noop,put:noop,sign:noop,
  at:(...p)=>p,V:(...p)=>new Vector3(...p),solid:(x,z,w,d)=>solids.push([x,z,w,d]),
  buf:m=>({nv:0,v(){return this.nv++},tri:noop,quad:(...q)=>quads.push([m,...q.slice(0,5)])})};
gateIsland(env);schoolCanopy({ground:W.ground,box:env.box,walls});
const gateWalls=[...walls];
const bays=garageBays(env);

test('the booth island lies on the school side of the centre line with its bed to the south',()=>{
  for(const [x,z] of [...walls.slice(0,40)].map(w=>w.slice(0,2)))if(x>239)
    assert.ok(x>=centre(z)-.05&&x<245&&z>=gate.from&&z<=gate.to);
  const booth=boxes.find(b=>b.m==='plain'&&b.h===.886);
  assert.ok(booth.w>3.3&&booth.w<3.5&&booth.x-booth.w/2>gate.island[0]+.7&&booth.x+booth.w/2<gate.island[1]-.3);
  assert.ok(quads.filter(([m,a])=>m==='hedge'&&a[2]>-513.7).length>40);
});

test('both smoothed bus paths clear the two islands, the columns and the parked row, mirrors included',()=>{
  const low=gateWalls.filter(([x,z])=>z>-541&&z<-488);
  for(const t of xueyuanCars())low.push([t.x+.95,t.z-2.4,t.x+.95,t.z+2.4]);
  for(const [x,z,w,d] of solids)if(z<-488)for(const s of [-1,1])low.push([x+s*w/2,z-d/2,x+s*w/2,z+d/2]);
  for(const dir of [-1,1])for(const fps of [15,60])for(const speed of [1,5,12]){
    const k=1-Math.exp(-5/fps);
    let z=dir>0?-556:-470,u=2.53,gap=Infinity,worst;
    for(let p=z;p>=-556&&p<=-470;p+=dir*speed/fps){
      z+=(p-z)*k;u+=(carriageOffset(p,2.53,dir)-u)*k;
      const x=centre(z)-dir*u;
      for(const [a,b,c,e] of low){
        if(Math.max(b,e)<z-5.3||Math.min(b,e)>z+5.3)continue;
        const g=Math.min(Math.abs(a-x),Math.abs(c-x))-1.5;
        if(g<gap){gap=g;worst=[a,b,z]}
      }
    }
    assert.ok(gap>.05,[dir,fps,speed,gap,worst].join(' '));
  }
  for(const z of [-571,-545,-480,-430])for(const dir of [-1,1])assert.equal(carriageOffset(z,2.53,dir),2.53);
});

test('starting inside either end of the island moves the rider to the proper lane',()=>{
  for(const z of [-523,-518,-510,-506.5])for(const x of [240.6,242.6,244.6]){
    const south=schoolLaneX(x,z,Math.PI),north=schoolLaneX(x,z,0);
    assert.ok(south<gate.island[0]-1.2&&south>gate.kiosk+1);
    assert.ok(north>gate.island[1]+1.2&&north<247.8);
    assert.equal(schoolLaneX(south,z,Math.PI),south);
  }
});

test('bays beside the garage hold the 2017 row nose to the fence without touching beds or each other',()=>{
  const cars=bays.filter(t=>t.k===4).sort((a,b)=>a.z-b.z);
  // One of them stands alone on the bare earth north of the courts.
  assert.equal(cars.length,18);
  for(const [i,t] of cars.entries()){
    assert.ok((garageBay(t.x,t.z)||t.z===-397.4)&&t.x-2.45>centre(t.z)+4.6);
    if(i)assert.ok(t.z-cars[i-1].z>2.2);
    for(const [x,z,w,d] of solids)if(w>4)assert.ok(Math.abs(t.z-z)>d/2+.9,[t.z,z].join());
  }
  // The garage drive stays open and the lanes meet the first bed.
  assert.ok(!garageBay(247,-430)&&!gatePlaza(247,-430)&&gatePlaza(247,-510));
});
