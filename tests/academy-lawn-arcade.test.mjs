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
  const walls=[],pots=[],B=new W.Buf(),rim=new W.Buf(),lines=new W.Buf();
  lawnArcade({...W,mats:{academyVine:true},buf:(m,x,z)=>
    m==='white'?lines:m==='hedge'&&z> -132&&x>327?rim:B,
    cyl:(m,x,y,z,r,h,c)=>{if(c==='#9e4232')pots.push([x,y,z])},
    box(){},solid:(...wall)=>walls.push(wall)},W.ground(307.65,-152.45)+3.63,creeper);
  assert.equal(walls.length,10);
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
  assert.equal(lines.ni/3,120);
  // Only three trained stems descend below head height. Keep each
  // strand tight to the support, clear of the walk and tile edge.
  const feet=new Set();
  for(let i=0;i<lines.nv;i++){
    const [x,y,z]=lines.P.slice(i*3,i*3+3);
    const h=y-W.ground(x,z)-.224;
    if(h>2.2)continue;
    const post=[1,3,5].find(j=>{
      const [[u,v]]=galleryPair(1,j,true);
      return Math.abs(Math.hypot(x-u,z-v)-.243)<.001;
    });
    assert.ok(post&&h>-.001);
    if(h<.001)feet.add(post);
  }
  assert.equal(feet.size,3);
  assert.equal(rim.ni/3,38);
  for(let i=0;i<rim.nv;i++){
    const [x,y,z]=rim.P.slice(i*3,i*3+3);
    // The tree bed is turned 45 degrees relative to the plaza.
    const u=x-328.62,v=z+132.52;
    assert.ok(Math.abs(u+v)*Math.SQRT1_2<2.15);
    assert.ok(Math.abs(v-u)*Math.SQRT1_2<3.04);
    assert.ok(Math.hypot(x-X,z-Z)>1.2);
    assert.ok(y-W.ground(x,z)<.6);
  }
});
