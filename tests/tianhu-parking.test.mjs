import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import d from '../data/world.json' with {type:'json'};
import {tianhuParking,tianhuBayLift} from '../tianhu-parking.js';
import {tianhuCurveBay} from '../tianhu-curve.js';
import {insideWalk,insidePoint} from '../tianhu-footway.js';

test('the three banks clear the 687 bends without losing a parked vehicle',()=>{
  W.setData(d);W.prepRoads();
  const estate=W.pts(d.estate[0]),road=W.roads[687];
  const items=d.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const cars=items.filter(t=>t.k===4);
  const local=cars.filter(t=>t.x>1240&&t.x<1380&&t.z>=-52&&t.z<=79);
  const entrants=items.filter(t=>t.k===4).length;
  tianhuParking({},items);
  assert.equal(items.filter(t=>t.k===4).length,entrants);
  const row=cars.filter(t=>tianhuBayLift(t.x,t.z));
  assert.equal(row.length,13);
  for(const {x,z,s} of row){
    assert.ok(s===0||s===Math.PI);
    for(const X of [x-1.08,x+1.08])for(const Z of [z-2.55,z+2.55]){
      assert.ok(W.inside(estate,X,Z)&&tianhuBayLift(X,Z)>0);
      assert.ok(Math.abs(Z-81-(1322.8-X)*.6/153)>7.1);
    }
    assert.ok(items.every(t=>t.k>=4||Math.abs(t.x-x)>1.3||Math.abs(t.z-z)>2.85));
  }
  const knots=insideWalk(road);
  for(let i=1050;i<=3490;i++){
    const [x,z]=W.at(road,i/10),[u,v]=insidePoint(knots,i/10,1);
    for(const t of local){
      assert.ok(Math.hypot(t.x-x,t.z-z)>5.6);
      assert.ok(Math.hypot(t.x-u,t.z-v)>3);
    }
  }
  assert.equal(tianhuBayLift(1268.2,75.7),0);
  const buffers={};
  tianhuParking({...W,buf:k=>buffers[k]??=new W.Buf()});
  assert.equal((buffers.kerb.ni+buffers.paint.ni)/3,96);
});

test('the five kerb adjustments still clear the inner Tianhu walking line',()=>{
  W.setData(d);W.prepRoads();
  const knots=insideWalk(W.roads[687]);
  let count=0;
  for(const [x,z,k,s] of d.items){
    const t={x:x/10,z:z/10,k,s:s/100};
    tianhuCurveBay(t);
    if(t.x===x/10&&t.z===z/10)continue;
    count++;
    assert.equal(k,4);
    const c=Math.cos(t.s),a=Math.sin(t.s);
    for(let i=3480;i<=4480;i++){
      const [u,v]=insidePoint(knots,i/10,1),dx=u-t.x,dz=v-t.z;
      const lateral=Math.max(0,Math.abs(dx*c-dz*a)-1.04);
      const along=Math.max(0,Math.abs(dx*a+dz*c)-2.52);
      assert.ok(Math.hypot(lateral,along)>.47);
    }
  }
  assert.equal(count,5);
});
