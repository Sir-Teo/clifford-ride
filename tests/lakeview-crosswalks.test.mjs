import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {lakeviewCrosswalks} from '../lakeview-crosswalks.js';

W.setData(data);
W.prepRoads();

test('both 湖景路 mouths have clear kerbs and a continuous passage between the steel posts',()=>{
  const walls=[],boxes=[],poles=[],mesh=new W.Buf();
  lakeviewCrosswalks({...W,walls,buf:()=>mesh,box:(...b)=>boxes.push(b),cyl:(...c)=>poles.push(c)});
  const street=W.roads[622],cut=W.kerbCuts([]);
  for(const id of [715,719]){
    const [a,b]=W.roads[id].p,x=b[0]+3.8,z=b[1]+(a[1]-b[1])*3.8/(a[0]-b[0]);
    for(const offset of [-.84,0,.84])assert.ok(cut(x,z+offset,street,-.05));
    const posts=poles.filter(([,u,,v,r])=>r===.037&&Math.abs(z-v)<2);
    assert.equal(posts.length,2);
    for(const [u,v,U,V] of walls){
      for(const X of [u,U])for(const Z of [v,V])assert.ok(segmentDistance(X,Z,a,b)>.79);
    }
    for(const [m,X,,Z,,h,d] of boxes)if(m==='hedge'){
      assert.ok(segmentDistance(X,Z,a,b)-d/2>1.37);
      assert.ok(h<2);
    }
  }
  assert.equal(walls.length,11);
  assert.equal(mesh.ni/3,140);
  assert.ok(mesh.P.subarray(0,mesh.nv*3).every(Number.isFinite));
});
