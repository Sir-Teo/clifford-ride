import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {hospitalEntries,entranceBlocked,entranceLift} from '../hospital-entries.js';
import {hospitalBlocked,courtLift} from '../hospital-courts.js';

W.setData(data);
W.prepRoads();

test('five parking pads yield to the two sets of hospital parking controls',()=>{
  const blocked=W.D.bays.filter(([x,z])=>entranceBlocked(x/10,z/10));
  assert.deepEqual(blocked.map(b=>b[1]),[-6214,-6159,-6105,-6051,-6010]);
  for(const [x,z] of blocked)assert.ok(hospitalBlocked({x:x/10,z:z/10,k:4}));
  assert.equal(courtLift(-367.75,-618),.213);
  assert.equal(courtLift(-305.12,-603),.114);
  for(const i of [608,612]){
    const r=W.roads[i];
    for(let d=r.len-36;d<r.len;d+=.25){
      const [x,z]=W.at(r,d);
      for(const u of [-2.15,0,2.15])assert.equal(entranceLift(x+u,z),0);
    }
  }
});

for(const compact of [true,false])test('entrances retain both lanes, raised arms and clear sightlines in '+(compact?'compact':'full'),()=>{
  const batches={},boxes=[],solids=[],pen={fillRect(){},fillText(){}};
  let triangles=0;
  const trees=hospitalEntries({...W,compact,
    buf:m=>batches[m]??=new W.Buf(),
    box(m,x,y,z,w,h,d,c,a=0,b=0,r=0){
      assert.ok([x,y,z,w,h,d,a,b,r].every(Number.isFinite)&&w>0&&h>0&&d>0);
      boxes.push({m,x,y,z,w,h,d,c,r});
      triangles+=12;
    },
    sign(t,x,y,z,a,w,h,o){o.draw?.(pen,100,100)},
    solid(...s){solids.push(s)},
    cyl(m,x,y,z,r,h,c,n){triangles+=4*n}
  });
  for(const b of Object.values(batches)){
    triangles+=b.ni/3;
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
  }
  assert.equal(boxes.filter(b=>b.m==='metal'&&b.h>4.4).length,4);
  assert.equal(boxes.filter(b=>b.r&&b.m==='white'&&b.h===.365).length,4*7);
  for(const [x,z,w,d] of solids)for(const X of [-w/2,w/2])for(const Z of [-d/2,d/2]){
    assert.ok(W.roadGap(x+X,z+Z)>.12,JSON.stringify([x,z,w,d]));
  }
  for(const {x,z} of trees)assert.ok(W.roadGap(x,z)>3);
  // The eastern zebra is laid on the road and does not float level
  // above the roughly 6 percent eastward crossfall.
  const band=batches.white,paint=[];
  for(let j=0;j<band.nv;j++){
    const [x,y,z]=band.P.subarray(j*3,j*3+3);
    if(z> -602&&Math.abs(x+301.16)<2.65){
      paint.push(y);
      assert.ok(Math.abs(y-W.ground(x,z)-.142)<.001);
    }
  }
  assert.ok(paint.length>=20&&Math.max(...paint)-Math.min(...paint)>.09);
  assert.ok(triangles<(compact?8000:9500),String(triangles));
});
