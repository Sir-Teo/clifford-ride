import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {bayFloors} from '../parking-floor.js';
import {gatePaving,gateSurface,onGateApron} from '../gate-approach.js';
import {gateRoundabout,gateCircle} from '../gate-roundabout.js';

W.setData(data);
W.prepRoads();

// Points spread over each upward triangle, with the drawn height there.
function *faces(b){
  for(let k=0;k<b.ni;k+=3){
    const p=[0,1,2].map(j=>b.P.subarray(3*b.I[k+j],3*b.I[k+j]+3));
    if(b.N[4*b.I[k]+1]<=0)continue;
    for(let i=0;i<=6;i++)for(let j=0;j<=6-i;j++){
      const w=[i/6,j/6,(6-i-j)/6];
      yield [0,1,2].map(a=>p[0][a]*w[0]+p[1][a]*w[1]+p[2][a]*w[2]);
    }
  }
}

test('the gate forecourt follows the verge beside the exit and covers the asphalt',()=>{
  const b=new W.Buf();
  gatePaving({buf:()=>b,ground:W.ground});
  let worst=0;
  for(const [x,y,z] of faces(b))if(onGateApron(x,z))
    worst=Math.max(worst,Math.abs(y-W.ground(x,z)-gateSurface));
  assert.ok(worst<.01,String(worst));
  assert.ok(b.ni/3<300);
});

test('the turning apron meets the brow west of the lawn island without a trough',()=>{
  const all={};
  gateRoundabout({...W,walls:[],buf:k=>all[k]??=new W.Buf(),cyl(){},sign(){},box(){}},[]);
  let n=0;
  for(const [x,y,z] of faces(all.road)){
    if(Math.abs(x+166)>1||Math.hypot(x+143,z+607)>28.6)continue;
    n++;
    assert.ok(Math.abs(y-W.ground(x,z)-gateCircle(x,z))<.045,[x,z,y-W.ground(x,z)].join());
  }
  assert.ok(n>100);
});

test('a parking bay is walked on along its own slope',()=>{
  const floors=bayFloors();
  floors.add([[0,1,0],[0,1,3],[6,2,3],[6,2,0]]);
  assert.ok(Math.abs(floors.height(3,1)-1.5)<1e-9);
  assert.equal(floors.height(-.1,1),-Infinity);
  assert.equal(floors.height(40,1),-Infinity);
});

test('shoes rest on the palm median and the painted bays of 祈福大道',()=>{
  assert.equal(W.medianLift(-142,-445),.075);
  assert.equal(W.medianLift(-142,90),0);
  const bay=data.bays.find(([x,z])=>x<-1000&&x>-2000&&z>1500&&z<8000);
  const [x,z]=[bay[0]/10,bay[1]/10];
  for(const compact of [false,true]){
    W.makeRoads([bay],compact);
    const lift=W.bayHeight(x,z)-W.ground(x,z);
    assert.ok(lift>.04&&lift<.15,String(lift));
    assert.equal(W.bayHeight(x+40,z+40),-Infinity);
  }
});
