import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {hospitalWalk,wardWalk,wardTrees,wardLift} from '../hospital-walk.js';

W.setData(data);
W.prepRoads();
test('the sloped red walk and corner apron have finite geometry, a readable sign and a matching walking surface',()=>{
  const mesh={},labels=[];
  hospitalWalk({...W,buf:k=>mesh[k]??=new W.Buf(),box(){},solid(){},
    sign(text,x,y,z,yaw,w,h,options){
      options.draw({fillRect(){},fillText:t=>labels.push(t)},100,220);
    }});
  assert.deepEqual(labels.slice(1),['← 1号楼','→ 2号楼','← 3号楼']);
  for(const k of ['pave','plain','lane']){
    const b=mesh[k];
    assert.ok(b.ni>0&&b.ni<6000);
    for(let i=0;i<3*b.nv;i++)assert.ok(Number.isFinite(b.P[i]));
  }
  assert.ok(wardWalk.length>64&&wardWalk.length<66);
  for(let s=.05;s<wardWalk.length;s+=.09)for(const d of [-.86,0,.86]){
    const [x,z]=wardWalk.point(s,d);
    assert.ok(wardLift(x,z)>.14,[x,z].join());
  }
  assert.equal(wardLift(-304.835,-688.739),.125);
  for(let s=8.05;s<16;s+=.1)for(const d of [1.02,3.7,4.51])
    assert.equal(wardLift(...wardWalk.point(s,d)),.125,[s,d].join());
  assert.equal(wardLift(...wardWalk.point(25,2)),0);
});

test('tree trunks and low shrubs stay clear of the red paving and the steering apron',()=>{
  const items=data.items.filter(([,,k])=>k<3).map(([x,z,k])=>({x:x/10,z:z/10,k}));
  wardTrees(items);
  for(const {x,z} of items)assert.equal(wardLift(x,z),0,[x,z].join());
});
