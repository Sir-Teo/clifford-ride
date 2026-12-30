import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {southBays,southBayVerge,southBayCut,southBayLift,southBayDrive} from '../lakeview-south.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
const ponds=data.water.map(([,p])=>W.pts(p));
const axis=x=>849.3+(117.3-x)*.2/238.9;

for(const compact of [false,true])test('First Street parking stays inside the shore, '+(compact?'phone':'desktop'),()=>{
  const walls=[],buffers={};
  const cars=southBays({...W,walls,buf:k=>buffers[k]??=new W.Buf()},compact);
  assert.equal(cars.length,17);
  assert.equal(walls.length,6);
  assert.equal(buffers.paint.ni,54*12+33*6);
  assert.ok(Object.values(buffers).reduce((n,b)=>n+b.ni/3,0)<=(compact?1052:1280));
  for(const {P,nv} of Object.values(buffers))for(let i=0;i<nv;i++){
    const x=P[i*3],z=P[i*3+2];
    assert.ok(W.inside(estate,x,z)&&!ponds.some(p=>W.inside(p,x,z)));
    if(i<buffers.kerb.nv&&P===buffers.kerb.P){
      const d=z-axis(x);
      if(d>4.18)assert.ok(Math.abs(P[i*3+1]-W.ground(x,z)-southBayLift(x,z))<.001);
    }
  }
  // Sample along the longer edging faces. They must stay buried at
  // their foot, sit above the path at their rim and close both ends.
  const {P,nv}=buffers.pave;
  let returns=0;
  for(let i=0;i<nv*3;i+=12){
    const [x,y,z,X,Y,Z]=P.subarray(i,i+6);
    if(Math.abs(y-W.ground(x,z)-southBayLift(x,z))<.001)continue;
    if(x===X)returns++;
    for(let j=0;j<=16;j++){
      const t=j/16,u=x+(X-x)*t,v=z+(Z-z)*t;
      const foot=y+(Y-y)*t-W.ground(u,v)-southBayLift(u,v);
      const rim=foot+P[i+10]-y;
      assert.ok(foot<0&&rim>.11&&rim<.17);
      assert.ok(Math.abs(v-axis(u)-11.94)>1);
    }
  }
  assert.equal(returns,walls.length*2);
  for(const {x,z} of cars){
    const d=z-axis(x);
    assert.ok(d-2.6>4.25&&d+2.6<10||d-2.6>13.85);
    for(const w of [-1.04,1.04])for(const l of [-2.52,2.52]){
      assert.ok(southBayDrive(x+w,z+l));
      assert.ok(W.inside(estate,x+w,z+l));
    }
    assert.ok(southBayCut(647,x,axis(x)+4.33));
    assert.ok(!southBayCut(647,x,axis(x)-4.33));
    assert.ok(!southBayCut(622,x,axis(x)+4.33));
  }
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  southBayVerge(items);
  for(const {x,z} of items)if(x>=-82&&x<=75.4)assert.ok(z-axis(x)<4.25||z-axis(x)>=10);
  for(const t of items)if(t.k<2&&t.x>=-78&&t.x<=39&&t.z>=863)
    assert.ok(!southBayDrive(t.x,t.z));
  for(const x of [-8,33]){
    for(let z=853;z<=867;z+=.1)assert.ok(southBayDrive(x,z));
    for(let d=4.26;d<=13.8;d+=.1)assert.ok(southBayLift(x,axis(x)+d)>0);
    assert.ok(walls.every(([a,,b])=>a>x+2||b<x-2));
  }
  for(let x=-76;x<=38;x+=.25){
    assert.ok(southBayDrive(x,866));
    if(x> -3&&x<30)assert.ok(!southBayDrive(x,861));
    for(let z=864;z<885;z++)if(southBayDrive(x,z)){
      assert.ok(W.inside(estate,x,z));
      assert.ok(!ponds.some(p=>W.inside(p,x,z)));
    }
  }
  for(let x=-81;x<75;x++)assert.ok(southBayLift(x,axis(x)+11.94)>.09);
});
