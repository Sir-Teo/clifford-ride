import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {southAvenueWalk} from '../south-avenue-walk.js';
import {avenueTurns,lane498Walk,rowSide,rowTurns,rowWalk} from '../lane498-walk.js';
import {advanceBend,gardenLane} from '../bend-walk.js';

W.setData(data);
W.prepRoads();
const r=W.roads[498],estate=W.pts(data.estate[0]);

test('both lines of walking pairs stay within Clifford along both bows of 498',()=>{
  assert.equal(r.w,4.6);
  assert.equal(r.s,0);
  for(let d=0;d<=r.len;d+=.1){
    const [x,z,u,v]=W.at(r,d);
    for(const side of [-1,1]){
      const {offset,mix,turn}=lane498Walk(d,side);
      assert.equal(mix,1);
      assert.ok(offset>=2&&offset+Math.abs(turn)<r.w/2);
      for(const k of [-1,1]){
        const w=side*offset+k*turn;
        assert.ok(W.inside(estate,x-v*w+k*u*.42,z+u*w+k*v*.42));
      }
    }
  }
});

test('the east edge of 498 meets both shared edges of 蝶舞十街',()=>{
  const spur=W.roads[481];
  assert.deepEqual(r.p[1],spur.p[0]);
  for(const side of [-1,1]){
    const offset=lane498Walk(r.L[1],-1).offset;
    const shoulder=gardenLane(481,offset,side).offset*side;
    const o={r:spur,d:offset+.025,dir:-1,side};
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.equal(o.r,r);
    assert.equal(o.side,-1);
    const [x,z,u,v]=W.at(r,o.d);
    const [X,Z,U,V]=W.at(spur,offset);
    assert.ok(Math.hypot(x+v*offset-X+V*shoulder,z-u*offset-Z-U*shoulder)<.02);
  }
});

for(let i=482;i<=497;i++)test('both walking directions at the west end of '+i,()=>{
  const arm=W.roads[i],allowed=i===486||i===493?[1]:i===495?[-1]:[-1,1];
  const links=rowTurns.filter(t=>t[1]===i);
  assert.deepEqual(links.map(t=>t[4]),allowed);
  assert.equal(rowSide(i),allowed.length===1?allowed[0]:0);
  const {offset,turn}=rowWalk(i);
  assert.ok(Math.abs(offset-(arm.w/2-.15))<1e-6);
  assert.equal(arm.s,0);
  for(const [station,,target,out,side] of links){
    assert.equal(out,1);
    const [x,z,u,v]=W.at(r,station),w=lane498Walk(station,-1).offset;
    const [X,Z,U,V]=W.at(arm,target);
    assert.ok(Math.hypot(x+v*w-X+V*offset*side,z-u*w-Z-U*offset*side)<.02);
    const o={r,d:station+side*.025,dir:-side,side:-1};
    assert.equal(advanceBend({...o,side:1},.05,W.roads,()=>0),false);
    assert.equal(advanceBend({...o,plan:{}},.05,W.roads,()=>0),false);
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.d,o.dir,o.side],[i,target,1,side]);
    o.dir=-1;o.d+=.025;
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.d,o.dir,o.side],[498,station,side,-1]);
    for(let d=target;d<arm.len-1;d+=.5){
      const [a,b,c,e]=W.at(arm,d);
      for(const k of [-1,1]){
        const width=offset*side+k*turn;
        assert.ok(W.inside(estate,a-e*width+k*c*.42,b+c*width+k*e*.42));
      }
    }
  }
});

test('the three through rows connect to the outside walk of 祈福大道',()=>{
  const avenue=W.roads[18];
  assert.deepEqual(avenueTurns.map(t=>t[1]),[485,485,490,490,494,494]);
  for(const [d,i,target,,side] of avenueTurns){
    const [x,z,u,v]=W.at(avenue,d),w=southAvenueWalk(18,d).offset;
    const [X,Z,U,V]=W.at(W.roads[i],target),width=side*rowWalk(i).offset;
    assert.ok(Math.hypot(x-v*w-X+V*width,z+u*w-Z-U*width)<.025);
    const o={r:avenue,d:d+side*.025,side:1,dir:-side};
    assert.equal(advanceBend({...o,side:-1},.05,W.roads,()=>0),false);
    assert.equal(advanceBend({...o,plan:{}},.05,W.roads,()=>0),false);
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.dir,o.side,o.d],[i,-1,side,target]);
    o.dir=1;o.d-=.025;
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.dir,o.side,o.d],[18,side,1,d]);
  }
});
