import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {qingyiSite} from '../qingyi-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {qingyiPier,pierPlant,pierWalk,pierRoots} from '../qingyi-pier.js';

W.setData(data);
W.prepRoads();
const ring=W.pts(data.buildings[342][4]);
const source=roofs.find(t=>t.p.join()===ring.join());
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[6][3]);
const inBounds=(x,z)=>{
  assert.ok(Number.isFinite(x)&&Number.isFinite(z));
  assert.ok(x> -345&&x< -323&&z> -49.5&&z< -18);
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
};
function scene(){
  const boxes=[],text=[],mesh={},walls=[];
  const ctx={fillRect(){},fillText:s=>text.push(s)};
  return {...W,boxes,text,mesh,walls,tops:[],night:[],fits:[],mats:{},
    buf:m=>mesh[m]??=new W.Buf(),
    box:(...q)=>boxes.push(q),
    cyl:(m,x,y,z,r,h)=>boxes.push([m,x,y,z,2*r,h,2*r]),
    solid:(x,z,w,d)=>{
      const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+w*.5*i,z+d*.5*j]);
      p.forEach((a,i)=>walls.push([...a,...p[(i+1)%4]]));
    },
    cv:(width,height)=>[{width,height},ctx],tx:c=>new Texture(c)};
}

test('only the mapped five-storey ring qualifies, and the source roof stays intact',()=>{
  const W=scene(),other=roofs[0],blocks=[other,source];
  for(const bad of [{...source,floors:4},{...source,p:ring.with(1,[-324.3,-33.1])}]){
    const blocks=[bad];
    assert.equal(qingyiPier(W,{blocks}),undefined);
    assert.deepEqual(blocks,[bad]);
  }
  for(const D of [{...W.D,qiSecond:false},{...W.D,estate:[[0,0,10,0,10,10]]},
    {...W.D,zones:W.D.zones.with(6,[0,0,0,[0,0,10,0,10,10]])}]){
    assert.equal(qingyiPier({...W,D},{blocks}),undefined);
  }
  const {t}=qingyiPier(W,{blocks});
  assert.deepEqual(blocks,[other]);
  assert.equal(t.p,source.p);
  assert.equal(source.walkup,undefined);
  assert.equal(t.qingyi.address,'二街16栋');
  assert.equal(t.walkup.steps,3);
  assert.ok(W.mesh.flowerRail.nv>140);
  assert.deepEqual(W.text,['祈福青怡二街','QIFU QINGYI 2 JIE','16']);
  const {width,height}=W.mats.secondTile.map.image;
  assert.equal(width*height,192*104);
  const fans=W.fits.filter(([k,x,,z])=>k===3&&x> -326&&z> -33.11);
  assert.equal(fans.length,5);
  assert.equal(fans.filter(([,x])=>x===-325.1).length,4);
  const triangles=Object.values(W.mesh).reduce((s,b)=>s+b.ni/3,0)+12*W.boxes.length;
  assert.ok(triangles<6900,String(triangles));
});

test('both modes fit the same bilingual face, paired pots, courtyard and entrance',()=>{
  const A=scene(),B=scene();
  const p=qingyiPier(A,{blocks:[source]});
  const t={...source,qingyi:qingyiSite(data.buildings[342],W.roads)};
  planDiewuDoors([t],{...W,items:W.D.items});
  B.tops.push(t);
  const q=qingyiPier(B,null);
  assert.equal(B.tops.length,1);
  assert.equal(B.mesh.flowerRail,undefined);
  assert.deepEqual(q.t.walkup,p.t.walkup);
  assert.deepEqual(q.trees,p.trees);
  assert.deepEqual(A.text,B.text);
  assert.deepEqual(A.boxes.slice(-25),B.boxes.slice(-25));
  for(const s of [A,B]){
    for(const b of Object.values(s.mesh))for(let i=0;i<b.nv*3;i+=3){
      inBounds(b.P[i],b.P[i+2]);
      assert.ok(Number.isFinite(b.P[i+1]));
    }
    for(const [,x,y,z] of [...s.boxes,...s.fits]){
      inBounds(x,z);
      assert.ok(Number.isFinite(y));
    }
    assert.equal(s.boxes.filter(([,x,,z,w])=>w===.328&&Math.abs(x+324.48)<.25&&z< -31).length,2);
  }
  for(const t of q.trees)inBounds(t.x,t.z);
});

test('the grey passage meets road 573, and the bench, post and tree leave both riding lines clear',()=>{
  const s=scene(),{trees}=qingyiPier(s,{blocks:[source]});
  const clear=(x,z)=>{
    assert.ok(pierWalk(x,z)>0);
    for(const [X,Z,U,V] of s.walls)assert.ok(seg(x,z,[X,Z],[U,V])[0]>.7);
    for(const t of trees)assert.ok(Math.hypot(t.x-x,t.z-z)>1);
    for(const [A,B,k] of W.D.items){
      const X=A/10,Z=B/10;
      if(Math.abs(X-x)>3.5||Math.abs(Z-z)>3.5)continue;
      if(k===4)assert.ok(Math.abs(X-x)>3.1||Math.abs(Z-z)>1.65);
      if(k<2&&!pierPlant({x:X,z:Z,k}))assert.ok(Math.hypot(X-x,Z-z)>1);
    }
  };
  for(const z of [-24.08,-23.1,-22.12])for(let i=0;i<205;i++)clear(-344.28+i*.1,z);
  for(const x of [-334.77,-334.33,-333.89])for(let i=0;i<95;i++)clear(x,-31.54+i*.1);
  for(const [x,z,k] of W.D.items)if(k>=3)assert.equal(pierPlant({x:x/10,z:z/10,k}),false);
  assert.equal(pierWalk(-320,-23),0);
  assert.equal(pierWalk(-332,-26.144),.105);
  assert.equal(pierWalk(-334.33,-28.15),.086);
  assert.equal(pierWalk(-334.33,-29.15),.055);
});

test('the cut stem and hanging roots stay out of the bench and the 二街 paving at both detail levels',()=>{
  const s=scene(),{trees:[tree]}=qingyiPier(s,{blocks:[source]});
  const y=W.ground(tree.x,tree.z),stems=[];
  for(const compact of [true,false]){
    const b=new W.Buf();
    pierRoots({...s,buf:()=>b},tree,compact);
    const n=compact?11:33,steps=compact?4:7;
    const start=b.nv-n*3*(steps+1);
    stems.push(b.P.slice(0,start*3));
    for(let j=0;j<n;j++){
      const k=3*(start+3*(steps+1)*j);
      const tip=b.P[k+1+steps*9]-y;
      assert.ok(tip>1.25&&tip<3.75&&b.P[k+1]-y>5.2);
    }
    for(let j=0;j<3*b.nv;j+=3){
      const x=b.P[j],z=b.P[j+2];
      assert.equal(pierWalk(x,z),0);
      assert.ok(Math.hypot(x+331.494,z+26.145)>1.2);
    }
  }
  assert.deepEqual(stems[0],stems[1]);
});
