import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {eastWalk} from '../luyi-east-parking.js';
import {lakeWestApproach} from '../lake-west-approach.js';
import {lane498Walk} from '../lane498-walk.js';
import {advanceBend,bendWalk,gardenLane} from '../bend-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);

for(const i of [14,119,120,481,585,652,653])test('pedestrian pairs on road '+i+' stay within the estate',()=>{
  const road=W.roads[i];
  for(const side of i===120?[1]:[-1,1]){
    let last;
    for(let d=0;d<road.len;d+=.07){
      const [x,z,u,v]=W.at(road,d);
      const {offset,turn}=bendWalk(i,d,side)||gardenLane(i,d,side);
      assert.ok(offset>=(i>=481?1.5:road.w/2-(i===119?.27:0))&&offset<=road.w/2+1.25);
      if(last)assert.ok(Math.abs(offset-last)<.03);
      last=offset;
      for(const k of [-1,1]){
        const X=x-v*(offset*side+k*turn)+k*.42*u,Z=z+u*(offset*side+k*turn)+k*.42*v;
        assert.ok(W.inside(estate,X,Z),[i,d,X,Z].join());
      }
    }
  }
});

for(const i of [119,120])test('both footway directions join around the seam on '+i,()=>{
  const r=W.roads[i];
  assert.deepEqual(r.p[0],r.p.at(-1));
  for(const dir of [-1,1]){
    const o={r,d:dir>0?r.len-.03:.03,dir,side:1};
    assert.ok(advanceBend(o,.08,W.roads,()=>0));
    assert.ok(Math.abs(o.d-(dir>0?.05:r.len-.05))<1e-6);
    assert.equal(o.r,r);
  }
});

test('the inner pavement and a planned crossing do not take the avenue exit',()=>{
  for(const [side,plan] of [[-1,null],[1,{}],[1,null]]){
    const o={r:W.roads[119],d:19.66,dir:-1,side,plan};
    advanceBend(o,.05,W.roads,()=>0);
    assert.equal(o.r.i,side<0||plan?119:7);
  }
});

for(const [ring,arm,out,stations,walk=1] of [
  [498,481,1,[[50.41,2.15],[55.81,2.15]],-1],
  [580,585,-1,[[44.85,203.87],[40.55,204.75]],-1],
  [622,652,-1,[[758.58,207.12],[753.50,208.80]],-1],
  [622,653,-1,[[726.05,230.05],[721.08,229.90]],-1],
  [119,481,-1,[[111.5,280.71],[117.22,282.64]]],
  [119,585,1,[[252.61,10.5],[248.31,9.98]]],
  [119,652,1,[[205.39,12.53],[199.72,10.03]]],
  [119,653,1,[[182.95,10.68],[179.8,10.45]]],
  [119,4,1,[[225.87,9.58],[215.97,9.88]]],
  [119,6,-1,[[72.28,516.85],[81.03,517.22]]],
  [120,67,1,[[56.26,5.18],[47.45,6.18]]],
  [120,569,1,[[140.48,6.38],[130.08,4.03]]]
])test('road '+arm+' at '+ring+' turns both ways at its own pavement and respects a crossing plan',()=>{
  for(const side of [-1,1]){
    const [d,t]=stations[side<0?0:1];
    const o={r:W.roads[arm],d:t+out*.025,side,dir:-out,plan:{}};
    assert.equal(advanceBend(o,.05,W.roads,()=>0),false);
    o.plan=null;
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.d,o.side,o.dir],[ring,d,walk,-out*side*walk]);
    o.dir*=-1;
    o.d-=.025*o.dir;
    const through={...o};
    assert.equal(advanceBend(through,.05,W.roads,()=>1),walk===1);
    if(walk===-1){
      const [x,z,u,v]=W.at(o.r,d);
      const [X,Z,U,V]=W.at(W.roads[arm],t);
      const offset=(ring===498?lane498Walk(d,walk):ring===580?eastWalk(o.r,z,walk):lakeWestApproach(d,walk)).offset;
      const edge=gardenLane(arm,t,side).offset*side;
      assert.ok(Math.hypot(x+v*offset-X+V*edge,z-u*offset-Z-U*edge)<.02);
      assert.ok(W.inside(estate,x+v*offset,z-u*offset));
      const opposite={...o,side:1};
      assert.equal(advanceBend(opposite,.05,W.roads,()=>0),false);
      assert.equal(advanceBend({...o,plan:{}},.05,W.roads,()=>0),false);
    }
    assert.equal(through.r.i,ring);
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.d,o.side,o.dir],[arm,t,side,out]);
  }
});
