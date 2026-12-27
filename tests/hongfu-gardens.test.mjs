import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {hongfuGardens} from '../hongfu-gardens.js';

W.setData(data);
W.prepRoads();
const cells={},walls=[];
const items=hongfuGardens({...W,walls,mats:{fuyiLeaves:true},buf:m=>cells[m]??=new W.Buf()});

test('the two raised beds stay between both directions of traffic and leave the mall turn open',()=>{
  const counts=new Map();
  for(const [x,z,X,Z] of walls){
    assert.ok(Math.hypot(X-x,Z-z)<1.34);
    for(const [a,b] of [[x,z],[X,Z]]){
      assert.ok(a>481.85&&a<=514.02||a>=535.98&&a<580.05);
      assert.ok(W.roadGap(a,b)>.345);
      const key=a.toFixed(5)+','+b.toFixed(5);
      counts.set(key,(counts.get(key)??0)+1);
    }
  }
  assert.ok(walls.length>100&&[...counts.values()].every(n=>n===2));
  const palms=items.filter(({k})=>k===1);
  assert.equal(palms.filter(t=>t.x<514).length,5);
  assert.equal(palms.filter(t=>t.x>536).length,7);
  for(const {x,y,z} of items){
    assert.ok(x<514||x>536);
    assert.ok(W.roadGap(x,z)>1.7&&y>W.ground(x,z)&&y<W.ground(x,z)+.7);
  }
});

test('the curving paint, stone, clipped hedge and top planting have finite, textured faces',()=>{
  let triangles=0;
  for(const m of ['road','white','kerb','fuyiLeaves','hedge']){
    const {P,N,I,U,nv,ni}=cells[m];
    triangles+=ni/3;
    for(let j=0;j<nv;j++)if(m!=='road')assert.ok(W.roadGap(P[3*j],P[3*j+2])>.18);
    for(let j=0;j<ni;j+=3){
      const [a,b,c]=I.subarray(j,j+3);
      const u=U[b*2]-U[a*2],v=U[b*2+1]-U[a*2+1];
      assert.ok(Math.abs(u*(U[c*2+1]-U[a*2+1])-v*(U[c*2]-U[a*2]))>1e-5,m);
      const edge=i=>[0,1,2].map(k=>P[i*3+k]-P[a*3+k]),A=edge(b),B=edge(c);
      const dot=A.reduce((d,_,k)=>{
        const l=(k+1)%3,r=(k+2)%3;
        return d+N[4*a+k]*(A[l]*B[r]-A[r]*B[l])/127;
      },0);
      assert.ok(dot>.015,m);
    }
  }
  assert.ok(triangles<4200);
});

test('the crossover meets both road surfaces and the infill ends under the existing sidewalks',()=>{
  const {P,nv}=cells.road,xs=new Set();
  for(let j=0;j<nv;j++){
    const [x,y,z]=P.subarray(j*3,j*3+3);
    if(x>514&&x<536)xs.add(x);
    const height=y-W.ground(x,z);
    assert.ok(height>.139&&height<.166);
    if(x>514&&x<536&&W.roadGap(x,z)>.1)
      assert.ok(Math.abs(height-W.roadY(4))<1e-5);
  }
  assert.ok(xs.size>=14);
  const roads=W.roads.slice();
  roads[568]=W.roads[11];
  assert.deepEqual(hongfuGardens({roads,tunnel:W.tunnel}),[]);
  assert.deepEqual(hongfuGardens({roads:W.roads,tunnel:null}),[]);
});
