import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {rearLawnGallery} from '../rear-lawn-gallery.js';

W.setData(data);
W.prepRoads();

test('rear gallery keeps a clear aisle from end to end and between each pair of pots',()=>{
  const walls=[],pots=[],B=new W.Buf(),top=W.ground(340.4,-102)+3.5;
  rearLawnGallery({...W,mats:{northTile:true,academyVine:true},buf:()=>B,
    cyl:(m,x,y,z,r,h,c)=>{if(c==='#973f31')pots.push([x,y,z])},
    box:(m,x,y,z,w,h,d)=>{
      if(x+w/2>339&&x-w/2<342)assert.ok(y-W.ground(x,z)>3);
    },solid:(...wall)=>walls.push(wall)});
  assert.equal(walls.length,26);
  assert.equal(pots.length,8);
  const clear=(x,z)=>{
    for(const [a,b,w,d] of walls)
      assert.ok(Math.max(Math.abs(x-a)-w/2,Math.abs(z-b)-d/2)>.55);
  };
  for(let i=0;i<=400;i++)clear(340.4,-122+i*.1);
  for(const [x,y,z] of pots){
    assert.ok(Math.abs(y-W.ground(x,z)-.057)<.001);
    for(let i=0;i<=30;i++)clear(340.4+i*.1,z);
  }
  assert.ok(B.ni/3<2000);
  for(let i=0;i<B.nv;i++){
    const [x,y,z]=B.P.slice(i*3,i*3+3);
    assert.ok(y>W.ground(x,z)&&y<top+.9);
    assert.ok(x<340||x>342);
  }
});
