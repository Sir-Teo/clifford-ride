import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {funingLift,funingLip,funingItems,funingCut,funingVerge} from '../funing-verge.js';
import {rideStart} from '../ride-starts.js';
import {eastViews,landmarkLook,landmarkViews} from '../photo-views.js';

W.setData(data);
W.prepRoads();

test('the northbound street and kindergarten steps clear all parked vehicles and tree trunks',()=>{
  const items=funingItems();
  assert.equal(items.filter(t=>t.k===5).length,4);
  assert.equal(items.filter(t=>t.k===4).length,9);
  for(const t of items){
    assert.ok([t.x,t.z,t.s].every(Number.isFinite));
    if(t.k===2)continue;
    if(t.x>1161.9&&t.x<1167&&t.z>180&&t.z<195.5)assert.fail('blocked stairs');
    if(t.x>1180&&t.k===4){
      for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
        const x=t.x+u*Math.sin(t.s)+v*Math.cos(t.s),z=t.z+u*Math.cos(t.s)-v*Math.sin(t.s);
        assert.ok(funingCut(x,z));
        assert.equal(funingLift(x,z),.158);
      }
    }
    const width=t.k===4?2.6*Math.abs(Math.sin(t.s))+1.2*Math.abs(Math.cos(t.s)):1.1;
    if(t.z>=170&&t.z<=221)assert.ok(Math.abs(t.x-1171.16)>width+1.3);
  }
  for(let z=184.2;z<=192.5;z+=.2)assert.equal(funingLift(1163,z),.251);
});

test('both asphalt extensions follow the hill and the old street plate keeps the English name',()=>{
  const b=new W.Buf(),kerb=new W.Buf(),ends=new W.Buf(),trim=new W.Buf(),noop=()=>{},letters=[];
  const pen=new Proxy({fillText(t){letters.push(t)}},{get:(o,k)=>o[k]??noop});
  funingVerge({buf:m=>m==='pave'?kerb:m==='plain'?ends:m==='metal'?trim:b,ground:W.ground,lin:W.lin,box:noop,solid:noop,cyl:noop,patch:noop,
    sign:(text,x,y,z,ry,w,h,opt)=>opt.draw(pen,312,128)});
  assert.ok(letters.join('').includes('福宁路SERENITY ROAD'));
  const covers=(20*3+13)*4;
  assert.equal(trim.nv,covers+2*(32+14*4));
  for(let i=0;i<covers;i++){
    const [x,y,z]=trim.P.subarray(i*3,i*3+3);
    const skin=i<240?.004:i<244?.01:.016;
    assert.ok(funingCut(x,z)&&Math.abs(y-W.ground(x,z)-funingLift(x,z)-skin)<.001);
  }
  // Each rim stays just above the lane on both sides of its crossfall.
  for(const [k,[u,v]] of [[1182.7,208.15],[1184.05,208.25]].entries()){
    for(let j=0;j<88;j++){
      const p=3*(covers+k*88+j),[x,y,z]=trim.P.subarray(p,p+3);
      const radius=Math.hypot(x-u,z-v);
      if(j<32)assert.ok(Math.abs(radius-(j<16?.312:.28))<.0001);
      else assert.ok(radius<.275);
      const lift=j<16?.005:j<32?.009:j%8<4?.013:.016;
      assert.ok(Math.abs(y-W.ground(x,z)-funingLift(x,z)-lift)<.0001);
    }
  }
  assert.equal(trim.ni,covers*1.5+112*3);
  for(let i=covers*1.5;i<trim.ni;i+=3){
    const [a,b,c]=Array.from(trim.I.subarray(i,i+3),j=>3*j),p=trim.P;
    assert.ok((p[b+2]-p[a+2])*(p[c]-p[a])>(p[b]-p[a])*(p[c+2]-p[a+2]));
  }
  assert.equal(funingLift(1185.18,212),.198);
  assert.equal(funingLift(1185.18,208),.158);
  assert.equal(funingLift(1185.5,212),.158);
  assert.equal(ends.nv,8);
  for(let i=0;i<8;i++){
    const [x,y,z]=ends.P.subarray(3*i,3*i+3);
    assert.ok(Math.abs(y-W.ground(x,z)-(i%4<2?-.059:.251))<.001);
  }
  assert.ok(kerb.nv>0&&kerb.nv<=304);
  for(let i=0;i<kerb.nv;i+=8){
    for(let j=0;j<4;j++){
      const [x,y,z]=kerb.P.subarray(3*(i+j),3*(i+j)+3);
      assert.ok(z<184.101||z>192.679);
      assert.ok(Math.abs(y-W.ground(x,z)-.14)<.001);
    }
  }
  for(let z=170;z<=230;z+=.075){
    assert.equal(funingLip(1164.62,z),.14);
    assert.equal(funingLip(1165,z),0);
    assert.equal(funingLip(1163,z),0);
  }
  assert.ok(b.nv>0&&b.nv<1700);
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.slice(3*i,3*i+3);
    assert.ok(Math.abs(y-W.ground(x,z)-(x>1175?.158:.156))<.001);
  }
  for(const [hash,distance,lift] of [['#yuxianfield',86,.075],['#coveredwalk',48,.08]]){
    const {x,z,h}=rideStart(hash);
    for(let s=0;s<distance;s+=.05)
      assert.equal(funingLift(x+Math.sin(h)*s,z-Math.cos(h)*s),lift);
  }
});

test('east district cameras retain their heights, directions and nearby ride starts',()=>{
  for(const [hash,v] of Object.entries(eastViews)){
    assert.equal(landmarkViews[hash],v);
    assert.ok(v[0]&&v[1]&&!rideStart(hash));
    const bike=rideStart(v[2]);
    const {x,z,yaw,p,d,focus}=landmarkLook(hash,W.ground);
    const a=x+Math.sin(yaw)*Math.cos(p)*d,b=z+Math.cos(yaw)*Math.cos(p)*d;
    const h=W.ground(x,z)+focus+Math.sin(p)*d-W.ground(a,b);
    assert.ok(Math.hypot(a-bike.x,b-bike.z)<90&&h>1&&h<13,hash+' '+h);
    if(hash==='#serenityline')assert.ok(Math.cos(yaw)>.98&&b>203);
    if(hash==='#yuxianarch')assert.ok(a>1167&&Math.sin(-yaw)<-.91);
  }
});
