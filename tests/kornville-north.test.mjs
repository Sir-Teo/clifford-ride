import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {gardenPoint,fitKangyi} from '../kangyi-site.js';
import {kangyiHouse} from '../kangyi-house.js';
import {northGarden} from '../kornville-north.js';
import {northRail} from '../kangyi-stone.js';
import {roadIndex,seg} from '../navigation.js';
import {humpField,speedHumps} from '../speed-humps.js';
import {zebraCrossings} from '../tactile.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{roadH,nearRoad}=roadIndex(roads);
const parcel=W.pts(data.estate[0]);
const inside=(x,z)=>assert.ok(x>=-579&&x<=-496&&z>=435&&z<=500&&W.inside(parcel,x,z),[x,z].join());

test('the northern rail meets the existing corner and clears the two drives, footway and tree trunks',()=>{
  for(const x of [-579,-496])for(const z of [435,500]){
    inside(x,z);
    for(const [i,p] of parcel.entries())assert.ok(seg(x,z,p,parcel[(i+1)%parcel.length])[0]>389);
  }
  const solids=[],blocks=[],batches={};
  northGarden({...W,buf:k=>batches[k]??=new W.Buf(),
    solid:(...p)=>solids.push(p),box:(...p)=>blocks.push(p),
    cyl:(m,x,y,z,r,h)=>blocks.push([m,x,y,z,r*2,h,r*2])});
  const feet=solids.splice(14);
  assert.deepEqual(feet,[[-513.73,475.39,.11,.11],[-500.56,493.71,.29,.29]]);
  for(const [x,z] of feet)assert.ok(nearRoad(x,z).e>.55);
  assert.equal(solids.length,14);
  for(const [,x,y,z,w,h,d,c,t=0] of blocks)
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])inside(x+a*Math.cos(t)+b*Math.sin(t),z+b*Math.cos(t)-a*Math.sin(t));
  for(const b of Object.values(batches))for(let i=0;i<b.nv;i++)inside(b.P[i*3],b.P[i*3+2]);
  let end=[-500.91,northRail];
  for(const [x,z,w,d,t] of solids){
    const at=u=>[x+u*Math.cos(t),z-u*Math.sin(t)];
    const a=at(-w/2),b=at(w/2);
    assert.ok(Math.hypot(a[0]-end[0],a[1]-end[1])<.001);
    for(let j=-20;j<=20;j++){
      const [X,Z]=at(j*w/40);
      assert.ok(nearRoad(X,Z).e>d/2+.35,[X,Z].join());
    }
    for(const [X,Z,k] of D.items)if(k<=1)
      assert.ok(seg(X/10,Z/10,a,b)[0]>d/2+.39,[X,Z].join());
    end=b;
  }
  assert.ok(Math.abs(end[1]-436.442)<.001);
});

for(const compact of [false,true])test('D and E end balconies and the rear patio in '+(compact?'compact':'full'),()=>{
  for(const i of [96,97,110,111]){
    const s=fitKangyi(D.kangyi.sites[i],W.ground),boxes=[],faces=[],panes=[];
    const {width,depth,base,fz}=s;
    kangyiHouse({...W,block:(...p)=>boxes.push(p),quad:(...p)=>faces.push(p),
      windowBay:(...p)=>panes.push(p),ball(){},point:(...p)=>p},s,compact);
    const awning=faces.filter(([m])=>m==='tile');
    if(i===96||i===110){assert.equal(awning.length,0);continue;}
    assert.equal(awning.length,3);
    assert.ok(panes.some(([u,y,v,w,h,n,c,d])=>u*fz===width/2&&d===2*fz&&n===2&&y<1));
    assert.ok(boxes.some(([u,y,v,w])=>u*fz>width/2&&y>2.9&&w>.8));
    const canopy=faces.filter(([,p])=>p.some(([,y,v])=>v< -depth/2-2&&y>2));
    assert.equal(canopy.length,i===111?16:0);
    for(const [,P] of [...awning,...canopy])for(const [u,y,v] of P){
      const [x,z]=gardenPoint(s,u,v);
      inside(x,z);
      assert.ok(nearRoad(x,z).e>5);
      assert.ok(base+y-W.ground(x,z)>2.4);
    }
  }
});

test('four pairs of yellow teeth stay on 1101 and only the painted width lifts each wheel',()=>{
  const marks=[];
  for(const [r,ds] of zebraCrossings(roads))for(const d of ds)marks.push([...W.at(r,d).slice(0,2),r.w/2]);
  const station=(r,c=marks)=>speedHumps(r,roadH,c).filter(t=>t.r.i===1101);
  const all=station(roads),lift=humpField(all);
  assert.equal(all.length,1);
  const [t]=all;
  assert.ok(t.centred&&t.table&&t.count===4&&t.d===127.5&&Math.abs(t.x+520.6)<.01);
  for(const v of [-1.44,-.69,0,.69,1.44]){
    const p=t.point(0,v);
    inside(...p);
    assert.ok(nearRoad(...p).e<-.6);
    assert.equal(lift(...p),.05);
    for(const u of [-.95,.95])assert.equal(lift(...t.point(u,v)),0);
  }
  for(const v of [-1.45,1.45])assert.equal(lift(...t.point(0,v)),0);
  assert.equal(station(roads,[[t.x,t.z,2.05]]).length,0);
  assert.equal(station(roads.with(1101,{...t.r,p:t.r.p.with(-1,[-513,478.2])})).length,0);
});
