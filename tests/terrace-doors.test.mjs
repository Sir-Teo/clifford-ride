import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {terraceDoorIndex} from '../terrace-doors.js';
import {pts,rng} from '../world.js';

const json=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const {buildings,yards}=json('../data/world.json');
const {generated}=json('../docs/footprint-sources.json');

function clockwise(ring){
  const p=pts(ring);
  const twiceArea=p.reduce((sum,[x,z],i)=>{
    const [u,v]=p[(i+1)%p.length];
    return sum+x*v-z*u;
  },0);
  return twiceArea>0?p.reverse():p;
}

test('each yard faces a unique generated house and its nearest bay gets the door',()=>{
  const matchDoor=terraceDoorIndex(yards,rng);
  const used=new Set();
  let porches=0,north=0,total=0,worst=0;
  for(const [index,[style,,,,ring]] of buildings.entries()){
    const p=clockwise(ring),door=matchDoor(p);
    if(!door)continue;
    const {edge,bay,u0,gateX,gateZ,yardIndex}=door;
    assert.equal(style,0);
    assert.ok(generated.some(([first,last,source])=>
      source==='layout.rows'&&index>=first&&index<=last));
    assert.ok(!used.has(yardIndex));
    used.add(yardIndex);
    const [left,right,front,sign]=yards[yardIndex];
    const expected=left/10+(right/10-left/10)*(.6+rng(yardIndex*13+5)()*.12)+.75;
    assert.equal(gateX,expected);
    assert.equal(gateZ,front/10+sign*2.15);
    const [x,z]=p[edge],[end,z1]=p[(edge+1)%p.length];
    assert.equal(z,z1);
    assert.equal(z,front/10);
    assert.equal(Math.sign(end-x),sign);
    const bays=Math.max(1,Math.round(Math.abs(end-x)/3.4));
    const error=q=>Math.abs(x+(end-x)*(q+.5)/bays-gateX);
    for(let q=0;q<bays;q++){
      assert.equal((u0+q)%4===1,q===bay);
      assert.ok(error(bay)<=error(q));
    }
    total+=error(bay);
    worst=Math.max(worst,error(bay));
    if(sign<0)north++;
    if(p.length===8)porches++;
  }
  assert.equal(used.size,yards.length);
  assert.equal(used.size,3254);
  assert.equal(north,1630);
  assert.equal(porches,2266);
  assert.ok(total/used.size<.29);
  assert.ok(worst<1.8);
});

test('a missing, shifted, inward or ambiguous yard leaves the original facade alone',()=>{
  const front=[0,80,100,1],p=[[0,10],[8,10],[8,0],[0,0]];
  assert.equal(terraceDoorIndex([front],rng)(p).bay,1);
  for(const rows of [undefined,[],[[0,81,100,1]],[[0,80,99,1]],[[0,80,100,-1]],[front,front]]){
    assert.equal(terraceDoorIndex(rows,rng)(p),null);
  }
});
