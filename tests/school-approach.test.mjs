import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {schoolApproach} from '../school-approach.js';
import {garageOpenings,schoolLaneX} from '../school-garage.js';
import {rideStart} from '../ride-starts.js';
import {zebraCrossings} from '../tactile.js';

W.setData(data);
W.prepRoads();
const r=W.roads[192],y=W.roadY(r.c);
function build(compact){
  const walls=[],batch=new W.Buf();
  schoolApproach({...W,walls,buf:m=>{assert.equal(m,'kerb');return batch}},r,y,compact);
  return {walls,batch};
}

test('the cone cord stops between the zebra and the north garage turning area',()=>{
  const {walls}=build(false);
  assert.equal(walls.length,6);
  const [crossing]=zebraCrossings(W.roads).get(r);
  const north=W.at(r,crossing)[1],south=garageOpenings[0][0];
  for(const [i,[x,z,X,Z]] of walls.entries()){
    assert.ok(z>north+4&&Z<south-2);
    if(i)assert.deepEqual(walls[i-1].slice(2),[x,z]);
    assert.ok(Math.abs(Math.hypot(x-X,z-Z)-5)<1e-6);
    for(const h of [0,Math.PI]){
      const lane=schoolLaneX(x,z,h);
      assert.ok(Math.abs(lane-x)>2&&Math.sign(lane-x)===Math.sign(Math.cos(h)));
      assert.equal(schoolLaneX(lane,z,h),lane);
    }
  }
  for(const z of [north,south])assert.equal(schoolLaneX(240,z,0),240);
  const [X,Z,tx,tz]=W.at(r,0);
  for(const [a,b] of [...walls,walls.at(-1).slice(2)]){
    const lateral=(a-X)*tz-(b-Z)*tx;
    for(const dir of [-1,1])assert.ok(Math.abs(lateral-dir*r.w*.23)>.2+1.5,'space for bus mirrors');
  }
  for(const route of ['#xueyuan','#xueyuannorth']){
    const {x,z,h}=rideStart(route);
    for(const [a,b] of [...walls,walls.at(-1).slice(2)]){
      const gap=(x+(z-b)*Math.tan(h)-a)*Math.sign(Math.cos(h));
      assert.ok(gap>2&&gap<3);
    }
  }
});

for(const compact of [true,false])test('divider and road heights agree in '+(compact?'compact':'full')+' mode',()=>{
  const {batch,walls}=build(compact);
  assert.ok(batch.ni/3<(compact?900:1500));
  const [x0,z0,tx,tz]=W.at(r,0);
  const count=compact?1:Math.ceil(r.w/2.6);
  const half=r.w/count/2;
  // The centre of the road is in the middle column in both modes.
  // Check corners AND triangle centres. A line bridging a slope break
  // can be below the surface in the middle even when all four corners fit.
  const checkPaint=([x,H,z])=>{
    const d=(x-x0)*tx+(z-z0)*tz,v=(z-z0)*tx-(x-x0)*tz;
    const start=3*Math.floor(d/3),a=(d-start)/3,b=.5+v/(2*half);
    const ground=(u,l)=>W.ground(x0+tx*u-tz*l,z0+tz*u+tx*l);
    const level=(1-Math.max(a,b))*ground(start,-half)+Math.min(a,b)*ground(start+3,half)+
      (a>b?(a-b)*ground(start+3,-half):(b-a)*ground(start,half));
    assert.ok(Math.abs(H-level-y-.008)<.0001);
  };
  let gold=0,feet=0,caps=0,blue=0;
  for(let i=0;i<batch.nv;i++){
    const [x,H,z]=batch.P.subarray(i*3,i*3+3);
    const d=(x-x0)*tx+(z-z0)*tz,v=(z-z0)*tx-(x-x0)*tz;
    assert.ok(Number.isFinite(H)&&Math.abs(v)<.23&&d>=14.99&&d<48.01);
    if(batch.C[i*4]>batch.C[i*4+2]*3){
      checkPaint([x,H,z]);
      gold++;
    }else if(batch.N[i*4+1]===127){
      if(H-W.ground(x,z)-y>.4)caps++;
      else feet++;
    }else if(batch.C[i*4+2]>batch.C[i*4]*3)blue++;
  }
  assert.equal(gold,22*8);
  for(let i=0;i<batch.ni;i+=3){
    const ids=batch.I.subarray(i,i+3),j=ids[0]*4;
    if(batch.C[j]>batch.C[j+2]*3)
      checkPaint([0,1,2].map(k=>ids.reduce((sum,n)=>sum+batch.P[3*n+k],0)/3));
  }
  assert.equal(feet,(walls.length+1)*4);
  assert.equal(caps,feet);
  assert.ok(blue>300);
});
