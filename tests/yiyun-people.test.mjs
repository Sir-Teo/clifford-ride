import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {yiyunPeople} from '../yiyun-people.js';
import {yiyunStation,yiyunLift} from '../yiyun-parking.js';

test('倚云居 residents stay on paving clear of booth 129 and the parked cars',()=>{
  W.setData(data);
  W.prepRoads();
  const people=[],estate=W.pts(W.D.estate[0]);
  yiyunPeople({},assert.fail);
  yiyunPeople(W.D,(area,p)=>people.push({...p,area}));
  assert.equal(people.length,3);
  for(const p of people){
    const {x,z,area}=p;
    assert.ok(p.day&&p.speed===0&&W.inside(estate,x,z)&&yiyunLift(x,z)>0);
    for(const q of people)if(q!==p)assert.ok(Math.hypot(x-q.x,z-q.z)>.8);
    if(area==='yiyunGate'){
      const [d,t]=yiyunStation(x,z);
      assert.ok(d>608.78+.4&&d<610&&t> -24&&t< -22);
    }else{
      assert.equal(area,'yiyunRow');
      assert.ok(Math.abs(x+1109.25)<.5&&z>646.2&&z<648);
      for(const [cx,cz] of W.D.yiyunCourt.upper)
        assert.ok(Math.hypot(x-cx/10,z-cz/10)>2.5);
    }
  }
});
