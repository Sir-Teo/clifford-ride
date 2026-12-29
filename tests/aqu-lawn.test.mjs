import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {segmentDistance} from '../navigation.js';
import {aquLawn,lawnLift,lawnVerge} from '../aqu-lawn.js';

W.setData(data);
W.prepRoads();
const walls=[],batches={},canopyLamps=[],boxes=[];
let faces=0;
aquLawn({...W,walls,canopyLamps,buf:m=>batches[m]??=new W.Buf(),
  box(...p){boxes.push(p);faces+=12},
  solid(x,z,w,d){
    const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);
    p.forEach((q,i)=>walls.push([...q,...p[(i+1)%4]]));
  },
  cyl(m,x,y,z,r,h,c,n){faces+=4*n},at(){},put(m,g){faces+=g.index.count/3}
});
const trees=W.D.items.filter(([x,z,k])=>x>=6340&&x<=6762&&z>=-5729&&z<=-5368&&k<2)
  .map(([x,z,k])=>({x:x/10,z:z/10,k}));
lawnVerge(trees);

test('the lawn circuit and both ends of the First–Second Street passage stay clear',()=>{
  const route=[[675.34,-572.85],[675.34,-552.8],[634.8,-552.8],[634.8,-541.8],
    [653,-541.8],[653,-552.8],[670.6,-552.8],[670.6,-541.8],[675.34,-541.8],[675.34,-536.86]];
  for(let i=1;i<route.length;i++)for(let j=0;j<=180;j++){
    const [x,z]=route[i].map((v,k)=>v+(route[i-1][k]-v)*j/180);
    assert.equal(lawnLift(x,z),.067,x+', '+z);
    for(const [a,b,u,v] of walls)assert.ok(segmentDistance(x,z,[a,b],[u,v])>.72);
    for(const t of trees)assert.ok(Math.hypot(x-t.x,z-t.z)>1);
  }
  for(const z of [-575,-534])assert.equal(lawnLift(675.34,z),0);
  assert.equal(lawnLift(663,-547),0);
  assert.equal(lawnLift(658,-544),0);
});

test('the globe, paired bins, bench and planted beds use the shared finishes',()=>{
  assert.equal(canopyLamps.length,1);
  assert.equal(boxes.filter(b=>b[5]===.86).length,2);
  assert.equal(boxes.filter(b=>b[4]===1.98).length,1);
  assert.ok(trees.some(t=>t.x===649.3&&t.z===-547.4));
  assert.equal(trees.filter(t=>t.k===1&&t.c&&t.stretch&&t.azimuth).length,3);
  assert.deepEqual(Object.keys(batches),['pave','hedge']);
  assert.equal(walls.length,54);
  assert.ok(faces+batches.pave.ni/3+batches.hedge.ni/3<700);
});
