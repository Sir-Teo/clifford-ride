import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {southBays,southBayVerge,southBayCut,southBayLift} from '../lakeview-south.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
const ponds=data.water.map(([,p])=>W.pts(p));
const axis=x=>849.3+(117.3-x)*.2/238.9;

for(const compact of [false,true])test('First Street parking stays inside the shore, '+(compact?'phone':'desktop'),()=>{
  const walls=[],buffers={};
  const cars=southBays({...W,walls,buf:k=>buffers[k]??=new W.Buf()},compact);
  assert.equal(cars.length,11);
  assert.equal(walls.length,6);
  assert.equal(buffers.paint.ni,54*12);
  assert.ok(Object.values(buffers).reduce((n,b)=>n+b.ni/3,0)<=(compact?880:990));
  for(const {P,nv} of Object.values(buffers))for(let i=0;i<nv;i++){
    const x=P[i*3],z=P[i*3+2];
    assert.ok(W.inside(estate,x,z)&&!ponds.some(p=>W.inside(p,x,z)));
    if(i<buffers.kerb.nv&&P===buffers.kerb.P){
      const d=z-axis(x);
      if(d>4.18)assert.ok(Math.abs(P[i*3+1]-W.ground(x,z)-southBayLift(x,z))<.001);
    }
  }
  for(const {x,z} of cars){
    assert.ok(z-axis(x)-2.6>4.25&&z-axis(x)+2.6<10);
    assert.ok(southBayCut(647,x,axis(x)+4.33));
    assert.ok(!southBayCut(647,x,axis(x)-4.33));
    assert.ok(!southBayCut(622,x,axis(x)+4.33));
  }
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  southBayVerge(items);
  for(const {x,z} of items)if(x>=-82&&x<=75.4)assert.ok(z-axis(x)<4.25||z-axis(x)>=10);
  for(const x of [-8,33]){
    for(let d=4.26;d<=13.8;d+=.1)assert.ok(southBayLift(x,axis(x)+d)>0);
    assert.ok(walls.every(([a,,b])=>a>x+2||b<x-2));
  }
  for(let x=-81;x<75;x++)assert.ok(southBayLift(x,axis(x)+11.94)>.09);
});
