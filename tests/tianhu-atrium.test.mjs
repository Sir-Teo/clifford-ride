import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {tianhuAtrium} from '../tianhu-atrium.js';

W.setData(data);
W.prepRoads();
const p=W.pts(data.buildings[1141][4]);
const middle=j=>(Math.min(...p.map(q=>q[j]))+Math.max(...p.map(q=>q[j])))/2;
const x=middle(0),z=middle(1),base=W.ground(x,z)+.16;
const batches={};
const buf=k=>batches[k]??=new W.Buf();
const {lo,top}=tianhuAtrium({buf,ground:W.ground,lin:W.lin},
  {x,z,p,base,seed:1141,floors:4});
const near=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' vs '+b);
const vertex=(b,i)=>b.P.subarray(i*3,i*3+3);

test('the unnumbered Tianhu bow follows its ring and keeps the upper road clear',()=>{
  assert.equal(W.roads[241].n,'祈福天湖一街');
  assert.equal(p.length,14);
  assert.ok(top-base>12&&top-base<15);
  const supported=new Set();
  let gap=Infinity,low=Infinity,high=-Infinity,tris=0;
  for(const [name,b] of Object.entries(batches)){
    for(let j=0;j<b.nv;j++){
      const [X,Y,Z]=vertex(b,j);
      assert.ok(Number.isFinite(X+Y+Z));
      high=Math.max(high,Y);
      low=Math.min(low,Y);
      gap=Math.min(gap,W.roadGap(X,Z));
      if(['solarium','foyer','dquPane','horizonGlass'].includes(name))
        assert.ok(Y>W.ground(X,Z)+.18,'glazing buried on the uphill elevation');
      if(Y<W.ground(X,Z)-.3)
        p.forEach(([a,c],i)=>{if(Math.hypot(X-a,Z-c)<.001)supported.add(i)});
    }
    tris+=b.ni/3;
    for(let j=0;j<b.ni;j+=3){
      const [ia,ib,ic]=b.I.subarray(j,j+3);
      const a=vertex(b,ia),B=vertex(b,ib),C=vertex(b,ic);
      const [u,v,w]=B.map((q,k)=>q-a[k]),[U,V,M]=C.map((q,k)=>q-a[k]);
      const [nx,ny,nz]=b.N.subarray(4*ia,4*ia+3);
      assert.ok((v*M-w*V)*nx+(w*U-u*M)*ny+(u*V-v*U)*nz>.001);
    }
  }
  assert.ok(tris<6500);
  assert.ok(gap>.17,'road encroachment '+gap);
  assert.equal(supported.size,p.length);
  near(low,lo);near(high,top);
});

test('service well, bowed glass canopy and north-facing doors remain distinct',()=>{
  const b=batches.foyer;
  let min=Infinity,max=-Infinity,door=0,vault=0;
  for(let i=0;i<b.nv;i++){
    const [X,Y,Z]=vertex(b,i);
    if(Z>235){
      assert.ok(W.inside(p,X,Z));
      min=Math.min(min,Y);max=Math.max(max,Y);vault++;
    }else if(Z<214&&Math.abs(X-x)<2)door++;
  }
  assert.equal(vault,8*6*4);
  assert.equal(door,8*4);
  assert.ok(max-min>1&&max<top-2);
  assert.ok(batches.dquPane.nv+batches.horizonGlass.nv>300&&batches.horizonGlass.nv===44*4&&batches.solarium.nv>200);
  let court=0;
  const plain=batches.plain;
  for(let i=0;i<plain.nv;i++){
    const [X,Y,Z]=vertex(plain,i);
    if(Z>=215&&Z<=224&&X>=1291&&X<=1329&&Math.abs(Y-base-12.63)<.001)court++;
  }
  assert.ok(court>=4);
});
