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
    let rear=-Infinity;
    for(let k=0;k<mesh.nv;k++){
      const X=mesh.P[k*3],Z=mesh.P[k*3+2];
      if(Math.abs(z-Z)<.24){
        if(mesh.N[4*k]===-127)assert.ok(X<x-r);
        rear=Math.max(rear,X);
      }
    }
    // Rear metal overlaps the support by 2 mm. Paint stays clear.
    assert.ok(Math.abs(rear-(x-r)-.002)<.0001);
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
  assert.equal(mesh.ni/3,266+6+4*(5*16+6));
  const triangles=mesh.ni/3+boxes.length*12+poles.reduce((n,p)=>n+4*p[7],0);
  assert.ok(triangles<=984,triangles);
  assert.ok(mesh.P.subarray(0,mesh.nv*3).every(Number.isFinite));
});

test('each enamel sign has a closed edge and the dog faces the path',()=>{
  const enamel=new W.Buf(),other=new W.Buf(),stems=[];
  lakeviewCrosswalks({...W,walls:[],buf:m=>m==='white'?enamel:other,box(){},
    cyl:(m,x,y,z,r)=>{if(r===.022)stems.push([x-.029,y+1.22,z])}});
  const {P,I,ni}=enamel;
  const point=i=>P.subarray(i*3,i*3+3);
  assert.equal(stems.length,3);
  for(const [x,y,z] of stems){
    const dog=z>695&&z<697,r=dog?.191:.222;
    const edges=new Map(),ink=[];
    for(let i=0;i<ni;i+=3){
      const q=Array.from(I.subarray(i,i+3),point);
      if(Math.abs(q[0][2]-z)>.25)continue;
      if(q[0][0]<x-.01){
        if(Math.abs(q[0][0]-x+.015)<.0001)ink.push(...q);
        continue;
      }
      for(let j=0;j<3;j++){
        const [X,Y,Z]=q[j];
        assert.ok(Math.abs(Math.abs(X-x)-.009)<.0001);
        assert.ok(Math.abs(Math.hypot(Y-y,Z-z)-r)<.0001);
        const key=[q[j].join(),q[(j+1)%3].join()].sort().join('/');
        edges.set(key,(edges.get(key)||0)+1);
      }
    }
    assert.equal(edges.size,114);
    assert.ok([...edges.values()].every(n=>n===2));
    if(dog){
      assert.ok(ink.some(([,Y,Z])=>Z>z+.11&&Y>y+.04));
      assert.ok(ink.some(([,Y,Z])=>Z<z-.1&&Y>y+.07));
    }else assert.equal(ink.length,0);
  }
});
