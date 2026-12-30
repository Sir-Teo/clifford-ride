import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {station,cornerLift} from '../breeze-kerb.js';
import {stopPeople} from '../stop-people.js';
import {boardingLift} from '../yue-boarding.js';
import {clubLift,clubStation} from '../club-parking.js';
import {firstStopLift} from '../luyi-first-stop.js';

test('passengers stand on Clifford paving between cases, clear of the walks',()=>{
  W.setData(data);
  W.prepRoads();
  const paths=[],estate=W.pts(W.D.estate[0]);
  stopPeople(W.D,(area,p)=>paths.push({...p,area}));
  assert.equal(paths.length,8);
  for(const p of paths){
    const {x,z,area}=p;
    assert.ok(W.inside(estate,x,z));
    for(const q of paths)if(q!==p)assert.ok(Math.hypot(x-q.x,z-q.z)>.75);
    if(area==='breezeStop'){
      const [d,t]=station(x,z);
      assert.equal(cornerLift(x,z),.171);
      assert.ok(Math.abs(d-54.87)<1.46&&t>7.16&&t<7.72);
    }else if(area==='clubStop'){
      const [d,t]=clubStation(x,z);
      assert.equal(clubLift(x,z),.171);
      assert.ok(Math.abs(d-716.58)<1.46&&Math.abs(t-8.09)<.33);
    }else if(area==='yueStop'){
      assert.equal(boardingLift(x,z),.283);
      const u=-15.4/Math.hypot(15.4,16.8),v=u*16.8/15.4;
      assert.ok(Math.abs((x+996.1)*u+(z-692)*v+20.65)<1.19);
      assert.ok(Math.abs((z-692)*u-(x+996.1)*v-5.43)<.3);
    }else{
      assert.equal(area,'firstStop');
      assert.equal(firstStopLift(x,z),.121);
      assert.ok(x> -112&&x< -111.5);
    }
  }
});
