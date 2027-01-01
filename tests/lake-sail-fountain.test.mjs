import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {sailApproach,clearSailWalk} from '../lake-sails.js';
import {sailFountain} from '../lake-sail-fountain.js';

W.setData(data);W.prepRoads();
const x=388.65,z=837.2,y=W.ground(x,z);
function draw(compact){
  const mesh=new W.Buf(),solids=[];
  sailFountain({compact,ground:W.ground,mats:{lakeStone:{}},
    buf:key=>{assert.equal(key,'lakeStone');return mesh},
    solid:(...w)=>solids.push(w)});
  return {mesh,solids};
}

test('the two bowls sit on a stepped plinth above a level, embedded basin',()=>{
  const {mesh,solids}=draw(true),full=draw(false);
  assert.deepEqual(solids,full.solids);
  assert.deepEqual(mesh.P,full.mesh.P);
  assert.ok(mesh.ni/3<1612);
  let height=0,bottom=0,lower=0,upper=0;
  for(let i=0;i<mesh.nv;i++){
    const [u,h,v]=mesh.P.subarray(i*3,i*3+3);
    const r=Math.hypot(u-x,v-z);
    assert.ok(r<2.601&&!sailApproach(u,v));
    if(h<y){
      bottom++;
      assert.ok(h<W.ground(u,v));
    }
    if(h-y>1.8&&h-y<2.2)lower=Math.max(lower,r);
    if(h-y>2.3&&h-y<2.6)upper=Math.max(upper,r);
    height=Math.max(height,h-y);
  }
  assert.ok(bottom>24&&lower>.83&&upper>.4&&upper<.42&&Math.abs(height-2.869)<.001);
});

test('flat crown has a continuous, upward facing cap with no collapsed triangles',()=>{
  const {mesh:{P,I,ni}}=draw(false);
  let area=0;
  for(let i=0;i<ni;i+=3){
    const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
    const u=P[b]-P[a],v=P[b+1]-P[a+1],w=P[b+2]-P[a+2];
    const U=P[c]-P[a],V=P[c+1]-P[a+1],Z=P[c+2]-P[a+2];
    const up=w*U-u*Z;
    assert.ok(Math.hypot(v*Z-w*V,up,u*V-v*U)>1e-7);
    if(P[a+1]-y>2.868&&v===0&&V===0){
      assert.ok(up>0);
      area+=up/2;
    }
  }
  assert.ok(area>.059&&area<.062);
});

test('trunks clear the basin and the solid edge leaves both paths open',()=>{
  const {solids}=draw(false);
  const pass=(u,v)=>solids.every(([a,b,w,d])=>Math.abs(u-a)>=w/2+.6||Math.abs(v-b)>=d/2+.6);
  assert.ok(!pass(x,z));
  for(let t=0;t<=100;t++){
    for(const u of [383.35,384,384.65])assert.ok(pass(u,832+t*.14));
    for(const v of [840.72,841.5,842.28])assert.ok(pass(371.1+t*.249,v));
  }
  for(const [u,v,k] of data.items)if(k<3&&Math.hypot(u/10-x,v/10-z)<9){
    const t={x:u/10,z:v/10,k};
    clearSailWalk(t);
    assert.ok(Math.hypot(x-t.x,z-t.z)>3.2&&!sailApproach(t.x,t.z));
  }
});

test('the lower rim has eight scallops, the upper lip is level and the mouldings share smooth ring normals',()=>{
  const {mesh:{P,N,nv,ni}}=draw(false);
  assert.ok(nv<1662&&ni/3<1612);
  const crests=new Set(),upper=new Set();
  for(let i=0;i<nv;i++){
    const u=P[3*i]-x,h=P[3*i+1]-y,v=P[3*i+2]-z,r=Math.hypot(u,v);
    const [a,b,c]=N.subarray(4*i,4*i+3);
    assert.ok(Math.abs(Math.hypot(a,b,c)-127)<1);
    if(Math.abs(r-.84)<.001&&h>1.988)crests.add(Math.atan2(v,u));
    if(Math.abs(r-.412)<.001&&h>2.3){
      assert.ok(Math.abs(h-2.423)<.001);
      upper.add(Math.atan2(v,u));
    }
    // The outer wall is cylindrical. Each normal follows its radius.
    if(Math.abs(r-2.54)<.001&&b===0)assert.ok((a*u+c*v)/r>126);
  }
  assert.equal(crests.size,8);
  assert.equal(upper.size,16);
});

test('the square plinth has two bevels, a closed top and no hidden box faces',()=>{
  const {mesh:{P,N,I,ni}}=draw(false);
  const edges=new Map(),levels=new Set();
  let count=0;
  for(let i=0;i<ni;i+=3){
    const ids=[I[i],I[i+1],I[i+2]];
    const pts=ids.map(j=>[P[3*j]-x,P[3*j+1]-y,P[3*j+2]-z]);
    if(!pts.every(([a,,b])=>Math.max(Math.abs(a),Math.abs(b))>1&&Math.hypot(a,b)<1.7))continue;
    count++;
    const [a,b,c]=pts;
    const [u,v,w]=b.map((q,j)=>q-a[j]),[U,V,Z]=c.map((q,j)=>q-a[j]);
    const [nx,ny,nz]=N.subarray(4*ids[0],4*ids[0]+3);
    assert.ok((v*Z-w*V)*nx+(w*U-u*Z)*ny+(u*V-v*U)*nz>0);
    for(const [j,p] of pts.entries()){
      const [X,h,Z]=p;
      levels.add([Math.round(Math.max(Math.abs(X),Math.abs(Z))*1000),Math.round(h*1000)].join());
      const key=[p.join(),pts[(j+1)%3].join()].sort().join('|');
      edges.set(key,(edges.get(key)||0)+1);
    }
  }
  assert.equal(count,42);
  assert.deepEqual(levels,new Set(['1115,150','1115,565','1155,631','1025,631','1025,860','1060,905']));
  // Only the four submerged edges are open.
  assert.equal([...edges.values()].filter(n=>n===1).length,4);
  for(const [key,n] of edges){
    if(n===1)assert.ok(key.split('|').every(p=>Math.abs(+p.split(',')[1]-.15)<.001));
    else assert.equal(n,2);
  }
});
