import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {shopPaving,shopVerge,shopForecourt} from '../hujing-forecourt.js';
import {hujingBlocked} from '../hujing-parking.js';

W.setData(data);
W.prepRoads();
test('parking ends short of the traffic lanes and leaves a passage through the shelter',()=>{
  const items=data.items.filter(([x,z])=>x>=-970&&x<=-530&&z>=1140&&z<=1390)
    .map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!hujingBlocked(t));
  const before=items.length;
  shopVerge(items);
  assert.equal(items.length-before,9);
  const cars=items.filter(t=>t.k===4);
  assert.equal(cars.length,6);
  for(const {x,z} of cars)for(const a of [-2.47,2.47])for(const b of [-1,1]){
    assert.ok(shopPaving(x+a,z+b)>0);
    assert.ok(W.roadGap(x+a,z+b)>1.35);
  }
  for(let x=-96;x< -70;x+=.08){
    assert.ok(shopPaving(x,127)>0);
    for(const t of items)if(t.k===4)assert.ok(Math.abs(t.z-127)>2.2);
      else assert.ok(Math.hypot(t.x-x,t.z-127)>1.3);
  }
  for(let x=-87;x< -50;x++)assert.equal(shopPaving(x,110.5),0);
});
test('the forecourt follows the slope with bounded mesh cost',()=>{
  const shapes={};
  shopForecourt({...W,buf:k=>shapes[k]??=new W.Buf()});
  assert.ok(Object.values(shapes).reduce((sum,g)=>sum+g.ni/3,0)<900);
  for(const g of Object.values(shapes))assert.ok(g.P.subarray(0,g.nv*3).every(Number.isFinite));
  assert.equal(shopPaving(-79,127),.14);
  assert.ok(shopPaving(-96,127)>.13);
  assert.equal(shopPaving(-70.04,127).toFixed(2),'0.11');
});
