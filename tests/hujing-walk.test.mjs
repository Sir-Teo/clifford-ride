import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {hujingWalk} from '../hujing-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),road=W.roads[647];

for(const side of [-1,1])test('湖景一街 visitors clear the crossing corner, parking apron and fire station, side '+side,()=>{
  let last;
  for(let k=50;k<=(road.len-5)*10;k++){
    const d=k/10,[x,z,u,v]=W.at(road,d),{offset,mix,turn}=hujingWalk(d,side);
    assert.equal(mix,1);
    if(last)assert.ok(Math.abs(offset-last)<.042);
    last=offset;
    for(const s of [-1,1]){
      const lateral=side*offset+s*turn;
      const X=x+s*.42*u-v*lateral,Z=z+s*.42*v+u*lateral;
      assert.ok(W.inside(estate,X,Z));
      // The northeast hatched corner and first parking row use shared concrete.
      assert.ok(Math.abs(lateral)>(side>0&&d<13?2.98:side<0&&d>=40&&d<=204?4.12:road.w/2));
      if(side<0&&X>=-82&&X<=75.4)assert.ok(Math.abs(lateral)<5.35);
      if(side<0&&X>=-457&&X<=-409)assert.ok(Z>856.43&&Z<857.91);
    }
  }
});
