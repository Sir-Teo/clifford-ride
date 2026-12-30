import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {mingjiaParking,mingjiaBayLift} from '../mingjia-parking.js';
import {mingjiaBlocked} from '../mingjia.js';

test('Mingjia preserves five parked cars outside the two through lanes and footways',()=>{
  W.setData(data);W.prepRoads();
  const estate=W.pts(data.estate[0]);
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const before=items.filter(t=>t.k===4).length;
  mingjiaParking({},items);
  assert.equal(items.filter(t=>t.k===4).length,before);
  const row=items.filter(t=>mingjiaBayLift(t.x,t.z));
  assert.equal(row.length,5);
  for(const {x,z,s,k} of row){
    assert.equal(k,4);
    assert.ok(!mingjiaBlocked({x,z}));
    for(const w of [-1.08,1.08])for(const l of [-2.55,2.55]){
      const X=x+Math.cos(s)*w+Math.sin(s)*l,Z=z-Math.sin(s)*w+Math.cos(s)*l;
      assert.ok(mingjiaBayLift(X,Z)>0&&W.inside(estate,X,Z));
    }
    const wheel=l=>{
      const X=x+Math.sin(s)*l,Z=z+Math.cos(s)*l;
      return W.ground(X,Z)+mingjiaBayLift(X,Z);
    };
    assert.ok(Math.abs(wheel(1.4)-wheel(-1.4))<.11);
  }
  const cars=items.filter(t=>t.k===4);
  for(let d=4;d<124;d++){
    const [x,z]=W.at(W.roads[268],d);
    assert.ok(cars.every(t=>Math.hypot(t.x-x,t.z-z)>6));
  }
  for(const [x,z] of [[895.7,-537.36],[924.5,-506.23]])assert.equal(mingjiaBayLift(x,z),0);
  const buffers={};
  mingjiaParking({...W,buf:k=>buffers[k]??=new W.Buf()});
  assert.equal(buffers.paint.ni,6*6);
  assert.equal(buffers.kerb.ni+buffers.paint.ni,40*3);
});
