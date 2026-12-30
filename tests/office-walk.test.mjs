import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {officeWalk} from '../office-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(W.D.estate[0]);

for(const i of [282,332,333,437,439,722,723,724])test('Convention and hotel approaches stay inside Clifford '+i,()=>{
  const road=W.roads[i];
  for(const side of [282,333,722,724].includes(i)?[1]:[-1,1]){
    let last;
    for(let n=50;n<=(road.len-5)*10;n++){
      const d=n/10,[x,z,u,v]=W.at(road,d);
      if(i===332&&side<0&&d>=72)break;
      const {offset,turn,mix}=officeWalk(i,d,side);
      assert.equal(mix,1);
      assert.ok(offset-turn>=(i===722||i===724?3.35:road.w/2));
      if(last)assert.ok(Math.abs(offset-last)<.12,[i,d,last,offset].join());
      last=offset;
      for(const s of [-1,1]){
        const X=x+s*.42*u-v*(side*offset+s*turn),Z=z+s*.42*v+u*(side*offset+s*turn);
        assert.ok(W.inside(estate,X,Z),[i,d,X,Z].join());
      }
    }
  }
});
