import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {eastWorksModel,worksBlocked,worksRing,worksTrees,groves,tracks,makeEastWorks} from '../east-works.js';
import {shedRing} from '../east-shed.js';

W.setData(data);
W.prepRoads();
test('east earthworks require the overlapping area records, excavation and original access roads',()=>{
  assert.equal(W.D.eastWorks,true);
  const {eastWorks,...d}=W.D;
  for(const i of [0,187]){
    const area=d.areas[i],old=area[1];
    assert.ok(!eastWorksModel({...d,areas:d.areas.with(i,area.with(1,old.with(4,old[4]+1)))}).eastWorks);
  }
  for(const i of [561,723,567,268])
    assert.ok(!eastWorksModel({...d,roads:d.roads.with(i,null)}).eastWorks);
  for(const key of ['mingwang','hongfu','eastWorks'])
    assert.ok(!eastWorksModel({...d,[key]:false}).eastWorks);
});
test('the cleared east parcel keeps the two outer roads and the mapped vehicles and lights',()=>{
  for(const [i,[x,z]] of worksRing.entries()){
    const [X,Z]=worksRing[(i+1)%worksRing.length];
    for(let t=0;t<1;t+=.02)assert.ok(W.roadGap(x+(X-x)*t,z+(Z-z)*t)>1);
  }
  const removed=data.items.filter(([x,z,k])=>worksBlocked({x:x/10,z:z/10,k},W.inside));
  assert.ok(removed.length>750&&removed.every(a=>a[2]<3));
  for(const p of tracks)for(const q of p)assert.ok(W.inside(worksRing,...q),q.join());
});
test('the denser trees leave a clear footprint under the shed and stand in the three aerial clusters',()=>{
  const trees=worksTrees(W);
  assert.ok(trees.length>220&&trees.length<360);
  for(const {x,z} of trees){
    assert.ok(!W.inside(shedRing,x,z));
    assert.ok(groves.some(p=>W.inside(p,x,z)));
    assert.ok(W.roadGap(x,z)>=4);
  }
  for(const p of groves)assert.ok(trees.some(({x,z})=>W.inside(p,x,z)));
  const boxes=[];
  makeEastWorks({ground:W.ground,box:(...q)=>boxes.push(q),walls:[],solid(){}});
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
    assert.ok(W.inside(worksRing,x,z)&&W.roadGap(x,z)>10);
  }
});
