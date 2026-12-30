import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {academyLift} from '../academy-site.js';
import {galleryPair,lawnArcade} from '../academy-gallery.js';
import {creeper} from '../academy-lawn.js';

W.setData(data);
W.prepRoads();

test('Lower Elementary pots sit on the tiled outer row, off the walking line',()=>{
  const walls=[],pots=[],B=new W.Buf();
  lawnArcade({...W,mats:{academyVine:true},buf:()=>B,
    cyl:(m,x,y,z,r,h,c)=>{if(c==='#9e4232')pots.push([x,y,z])},
    box(){},solid:(...wall)=>walls.push(wall)},W.ground(307.65,-152.45)+3.63,creeper);
  assert.equal(walls.length,7);
  assert.equal(pots.length,6);
  for(const [x,y,z] of pots){
    assert.ok(Math.abs(y-W.ground(x,z)-academyLift(x,z,W.ground))<.002);
  }
  const [X,Z]=walls[6];
  assert.equal(academyLift(X,Z,W.ground),.116);
  for(let i=0;i<=120;i++){
    const [[x,z],[u,v]]=galleryPair(1,i/20,true);
    for(const [a,b,w,d] of walls)
      assert.ok(Math.hypot((x+u)/2-a,(z+v)/2-b)-.5*Math.hypot(w,d)>.95);
  }
  assert.ok(B.ni/3<300);
});
