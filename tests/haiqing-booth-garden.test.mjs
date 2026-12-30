import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {boothRail,clearBoothPath} from '../haiqing-booth-garden.js';

W.setData(data);W.prepRoads();
test('the rail steps down the bank clear of the kiosk and footpaths',()=>{
  const estate=W.pts(data.estate[0]),walls=[],blocks=[],leaves=new W.Buf();
  boothRail({...W,solid:(...p)=>walls.push(p),box:(...p)=>blocks.push(p),buf:()=>leaves});
  assert.equal(walls.length,1);
  const [a,b,w,d]=walls[0];
  assert.ok(b+d/2<349.04-1.76/2-1.5);
  const footings=blocks.filter(([k,,,,width])=>k==='white'&&width===.27);
  assert.equal(footings.length,2);
  const clear=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>2.8);
  for(const [k,x,y,z,width,h,depth] of blocks){
    for(const s of [-1,1]){
      const Z=z+s*depth/2;
      clear(x+s*width/2,Z);
      if(k==='white'&&width===.27)assert.ok(y<W.ground(x,Z)&&y+h>W.ground(x,Z)+.2);
      if(k==='metal')assert.ok(Math.abs(Z-b)<d/2&&Math.abs(x-a)<w/2);
    }
  }
  for(let i=0;i<leaves.nv;i++){
    const x=leaves.P[i*3],z=leaves.P[i*3+2];
    clear(x,z);
    assert.ok(x>a+w/2&&z<b+d/2);
  }
  assert.ok(leaves.ni>0&&blocks.length*12+leaves.ni/3<=930);
});

test('the same four shrubs stay on the grass in their original order',()=>{
  const shrubs=W.D.items.filter(([x,z,k])=>k===2&&x>=-5020&&x<=-4980&&z>3400&&z<3470)
    .map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const before=shrubs.map(t=>({...t}));
  clearBoothPath(shrubs);
  assert.equal(shrubs.filter((t,i)=>t.x!==before[i].x).length,4);
  assert.deepEqual(shrubs.map(t=>t.z),before.map(t=>t.z));
  for(const {x,z} of shrubs.filter((t,i)=>t.x!==before[i].x))assert.ok(Math.abs(x+501.94)>.8&&W.roadGap(x,z)>2.5);
});
