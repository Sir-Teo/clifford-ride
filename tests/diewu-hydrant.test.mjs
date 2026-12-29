import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {tenthHydrant} from '../diewu-ten.js';
import {qiBay} from '../qingyi-south.js';

W.setData(data);
W.prepRoads();

function fixture(){
  const boxes=[],posts=[],base=[],pipe=new W.Buf(),leaves=new W.Buf();
  tenthHydrant({...W,box:(...a)=>boxes.push(a),solid:(...a)=>base.push(a),
    cyl:(...a)=>posts.push(a),buf:key=>key==='metal'?pipe:leaves});
  return {boxes,posts,base,pipe,leaves};
}

test('the 1101 standpipe sits behind the white divider and leaves the parking row usable',()=>{
  const {boxes,base}=fixture();
  assert.equal(base.length,1);
  const [[x,z,w,d]]=base;
  const [m,X,y,Z,width,height,depth]=boxes[0];
  assert.equal(m,'plain');
  assert.equal(x,X);assert.equal(z,Z);
  assert.ok(Math.abs(y+height-W.ground(x,z)-.256)<.001);
  assert.ok(w<width&&d<depth);
  const face=W.pts(data.buildings[1101][4]);
  assert.ok(x>=Math.min(...face.map(([u])=>u))&&x<=Math.max(...face.map(([u])=>u)));
  assert.ok(z+depth/2<Math.min(...face.map(([,v])=>v))-2);
  for(const a of [-1,1]){
    assert.ok(!qiBay(x+a*width/2,z-depth/2));
    assert.ok(qiBay(x+a*width/2,z-depth/2-.13));
  }
  const cars=W.D.qiBays.cars.filter(([,v])=>v>900);
  assert.ok(cars.some(([u])=>Math.abs(x-u/10-1.524)<.05));
  for(const [u,v] of cars)assert.ok(Math.abs(x-u/10)>width/2+1.07||z-v/10>depth/2+2.59);
  for(const [u,v,k] of W.D.items)if(k===0)assert.ok(Math.hypot(x-u/10,z-v/10)>1.16);
  assert.ok(W.roadGap(x,z)>5.8);
});

test('the capped hydrant and two foliage bands stay clear of the forecourt and pass behind the post',()=>{
  const {boxes,posts,base,pipe,leaves}=fixture();
  const [[x,z]]=base;
  assert.equal(posts.length,5);
  assert.equal(pipe.ni/3,40);
  assert.ok(boxes.at(-1)[3]<z);
  assert.ok(leaves.ni/3>400&&leaves.ni/3<=800);
  for(let i=0;i<leaves.nv;i++){
    const u=leaves.P[3*i],v=leaves.P[3*i+2];
    assert.ok(Math.abs(x-u)<3.5&&v>100.91&&v<102.81);
  }
});
