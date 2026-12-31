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
  const stems=poles.filter(([,x,y,z,r])=>r===.022);
  assert.equal(stems.length,3);
  for(const [,x,,z,r] of stems){
    assert.ok(walls.some(([u,v,U,V])=>x===u&&x===U&&v<z&&V>z));
    for(let k=0;k<mesh.nv;k++){
      const X=mesh.P[k*3],Z=mesh.P[k*3+2];
      if(Math.abs(z-Z)<.24)assert.ok(X<x-r);
    }
  }
  const plates=boxes.filter(([m])=>m==='metal');
  assert.equal(plates.length,4);
  for(const [,x,y,z,w,h,d] of plates){
    assert.ok(poles.some(([,X,Y,Z,r])=>X===x&&Z===z&&Y<y&&w>2*r&&d>2*r));
    assert.ok(y<W.ground(x,z)+.156&&y+h>W.ground(x,z)+.156);
  }
  const plaque=boxes.filter(([m])=>m==='plain');
  assert.equal(plaque.length,1);
  const [,x,y,z,w,h,d]=plaque[0];
  assert.ok(z>695&&z<697&&segmentDistance(x,z,...W.roads[719].p)-d/2>1.39);
  assert.ok(boxes.some(([m,X,Y,Z,width,height,depth])=>m==='hedge'&&
    x<X-width/2&&x+w/2>X-width/2&&y>Y&&y+h<Y+height&&Math.abs(z-Z)<depth/2));
  assert.equal(mesh.ni/3,160+4*(5*16+6));
  const triangles=mesh.ni/3+boxes.length*12+poles.reduce((n,p)=>n+4*p[7],0);
  assert.ok(triangles<=1064,triangles);
  assert.ok(mesh.P.subarray(0,mesh.nv*3).every(Number.isFinite));
});
