import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin,rng} from '../world.js';
import {streetPlants,banyanRoots} from '../garden-plants.js';
import {grassEdge,signBase} from '../garden-corner.js';

const cells={};
streetPlants({x:0,z:0,dx:1,dz:0,ground:()=>0,rng,lin,
  mats:{gardenLeaf:true,gardenSpray:true},buf:k=>cells[k]??=new Buf()});

test('the cut branches sit on the grass inside the curved kerb and clear the pole',()=>{
  const b=cells.white;
  let low=Infinity,high=0,west=0,east=0;
  for(let i=0;i<b.nv;i++){
    const u=b.P[3*i],y=b.P[3*i+1],v=b.P[3*i+2];
    if(u> -2.94||v<1||y>1)continue;
    const j=grassEdge.findIndex(([a])=>a<u);
    assert.ok(j>0,'the branch must be on the island');
    const [a,z]=grassEdge[j-1],[c,d]=grassEdge[j];
    assert.ok(v<z+(d-z)*(u-a)/(c-a),'keep wood off the kerb');
    assert.ok(Math.hypot(u-signBase[0],v-signBase[1])>.08);
    low=Math.min(low,y);
    high=Math.max(high,y);
    if(u< -3.85)east++;
    if(u> -3.34)west++;
  }
  assert.ok(east>50&&west>50);
  assert.ok(low>.13&&low<.185,'branches meet the raised turf');
  assert.ok(high>.45&&high<.78);
});

test('both clusters of palms frame the house above the first-floor rail',()=>{
  const b=cells.gardenLeaf;
  let east=0,west=0;
  for(let i=0;i<b.nv;i++){
    const u=b.P[3*i],y=b.P[3*i+1],v=b.P[3*i+2];
    if(y<6||v> -3)continue;
    if(u>3)west++;
    if(u< -3)east++;
  }
  assert.ok(east>2000&&west>1000);
});

test('the two banyans have aerial roots with clear headroom at the kerb',()=>{
  const trees={},sites=[[0,0],[-7.06,.61]];
  banyanRoots({ground:()=>0,rng,lin,mats:{gardenSpray:true},
    buf:k=>trees[k]??=new Buf()},sites);
  const curtains=[0,0];
  let triangles=0;
  for(const [key,b] of Object.entries(trees)){
    triangles+=b.ni/3;
    for(let i=0;i<b.nv;i++){
      const x=b.P[3*i],h=b.P[3*i+1],z=b.P[3*i+2];
      if(z< -1.45)assert.ok(h>2.45);
      if(key==='white'&&h<2.2)curtains[x< -3.5?1:0]++;
    }
  }
  assert.ok(curtains.every(n=>n>80));
  assert.ok(triangles<=10000);
});
