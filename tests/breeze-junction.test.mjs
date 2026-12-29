import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import D from '../data/world.json' with {type:'json'};
import {atBreezeCorner,breezeParking,cornerLift,makeBreezeJunction} from '../breeze-junction.js';
import {blocksBreezeSign} from '../breeze-signs.js';

W.setData(D);
W.prepRoads();

test('angled parking stays on the pavement, outside the gates and clear of road 20',()=>{
  const cars=breezeParking();
  assert.equal(cars.length,27);
  const gaps=W.kerbCuts([]);
  for(const car of cars){
    const {x,z,s}=car;
    assert.ok(atBreezeCorner(car));
    assert.ok(gaps(x,z,W.roads[20],-.05));
    for(const a of [-2.55,2.55])for(const b of [-1.05,1.05]){
      const X=x+a*Math.sin(s)+b*Math.cos(s),Z=z+a*Math.cos(s)-b*Math.sin(s);
      assert.equal(cornerLift(X,Z),.157);
      assert.ok(W.roadGap(X,Z)>0);
      assert.ok(!blocksBreezeSign(X,Z,.05));
      for(const v of cars)if(v!==car){
        const dx=X-v.x,dz=Z-v.z;
        assert.ok(Math.abs(dx*Math.sin(v.s)+dz*Math.cos(v.s))>2.55||
          Math.abs(dx*Math.cos(v.s)-dz*Math.sin(v.s))>1.05);
      }
    }
  }
  assert.equal(cornerLift(-1109.4,436.6),0);
  assert.ok(!gaps(-1092,432.58,W.roads[14],-.05));
});

test('the guard booth and fire gate preserve both through lanes and the yellow box',()=>{
  const solids=[],signs=[],canopyLamps=[];
  let paint=0;
  const items=makeBreezeJunction({ground:W.ground,lin:W.lin,canopyLamps,
    box(){},cyl(){},solid:(...v)=>solids.push(v),sign:t=>signs.push(t),
    buf:m=>({quad(...vertices){
      for(const [x,y,z] of vertices.slice(0,4))assert.ok(y>W.ground(x,z));
      if(m==='plain')paint++;
    }})});
  assert.ok(paint>=40);
  assert.deepEqual(signs,[['消防通道','禁止停车']]);
  assert.equal(canopyLamps.length,2);
  assert.ok(items.every(o=>Number.isFinite(o.s)&&W.roadGap(o.x,o.z)>0));
  for(const [x,z,w,d] of solids)for(const [dx,dz] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
    const X=x+dx*w/2,Z=z+dz*d/2;
    assert.ok(W.roadGap(X,Z)>-.9,JSON.stringify([x,z,w,d]));
  }
});

test('north cabin, arm and iron return leave both pavements of 14 open',()=>{
  const parts=[];
  makeBreezeJunction({ground:W.ground,lin:W.lin,box(){},cyl(){},solid:(x,z,w,d)=>{
    if(z<250&&x< -1100)parts.push([x,z,w,d]);
  },sign(){},buf:()=>({quad(){}})});
  assert.equal(parts.length,5);
  for(const [x,z,w,d] of parts){
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      assert.ok(W.roadGap(x+u,z+v)>.07);
    for(const lane of [228,232.96,237.62])assert.ok(Math.abs(z-lane)>d/2+.45);
  }
});
