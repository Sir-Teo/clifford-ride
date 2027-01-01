import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import {Buf} from '../world.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {onLakePlaza} from '../lake-plaza.js';
import {landingWalk} from '../lake-climb.js';
import {landing,landingLights} from '../lake-landing.js';
import {pierPoint,pierAxis,pierTop,pierHeight,pierStation,onPier} from '../lake-pier.js';

const level=18.31,deck=level+pierTop;
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,`${a} ≠ ${b}`);
function pavilion(){
  const boxes=[],solids=[],meshes={};
  landing({box:(...args)=>boxes.push(args),solid:(...args)=>solids.push(args),mats:{},
    V:(...args)=>new Vector3(...args),cyl(){},beam(){},buf:key=>meshes[key]??=new Buf()},level);
  return {boxes,solids,meshes};
}

test('twelve collidable pedestals leave a level route from the plaza all the way onto the jetty',()=>{
  const {boxes,solids}=pavilion();
  assert.equal(solids.length,12);
  const uprights=solids.map(([x,z,w,d,yaw])=>{
    const [s,t]=pierStation(x,z);
    near(yaw,Math.PI/4);
    assert.ok(boxes.some(([,a,y,b,W,,D])=>x===a&&z===b&&w===W&&d===D&&y===deck));
    return [s,t,w,d];
  });
  for(const [s,t] of uprights){
    near(Math.max(Math.abs(s+7.825),Math.abs(t+.8)),4.93);
    assert.ok(Math.abs(t-pierAxis)>1.5);
  }
  const floor=boxes.filter(([,,y,,,h])=>Math.abs(y+h-deck)<1e-6);
  for(const [s,t] of [[-14,-6.97],[-14,5.37],[-10.56,-6.97],[-10.56,5.37],
    [-1.65,pierAxis-3.32],[-1.65,pierAxis+3.32],
    ...Array.from({length:48},(_,i)=>[-14+i*.26,pierAxis])]){
    assert.ok(onPier(...pierPoint(s,t),.001));
    assert.ok(floor.some(([,x,,z,w,,d,,yaw])=>{
      const [a,b]=pierStation(x,z);
      return yaw===Math.PI/4&&Math.abs(s-a)<=d/2+.001&&Math.abs(t-b)<=w/2+.001;
    }));
  }
});

test('both side flights follow the exposed stone and return smoothly to the plaza',()=>{
  const steps=pavilion().boxes.filter(([,x,y,z,w,h,d])=>h===.14&&d===8.9);
  assert.equal(steps.length,3);
  for(const side of [-1,1]){
    const floor=(s,u)=>pierHeight(...pierPoint(s,-.8+side*u));
    for(const [,x,y,z,w,h] of steps){
      const [s]=pierStation(x,z),u=w/2-.145;
      near(level+floor(s,u),y+h);
      near(floor(-11,u),pierTop);
    }
    near(floor(-7.825,6.17),pierTop-.28);
    assert.equal(floor(-7.825,6.18),undefined);
    for(let s=-11;s< -10;s+=.025)for(let u=5.32;u<6.16;u+=.02){
      for(const angle of [0,.46,.86,Math.PI/2]){
        const v=u+.27*Math.sin(angle);
        if(v>6.17)continue;
        assert.ok(Math.abs(floor(s,u)-floor(s+.27*Math.cos(angle),v))<.14001);
      }
    }
  }
});

test('square tile hips share the jetty axes and a downlight sits behind each of the twelve bays',()=>{
  const {meshes:{tile},solids}=pavilion();
  const faces=tile.geo(),xyz=faces.attributes.position;
  assert.equal(xyz.count,8*4);
  const tiers=new Map();
  for(let i=0;i<xyz.count;i+=4){
    const corners=Array.from({length:4},(_,j)=>{
      const [s,t]=pierStation(xyz.getX(i+j),xyz.getZ(i+j));
      near(Math.abs(s+7.825),Math.abs(t+.8));
      return Math.abs(s+7.825);
    });
    near(corners[0],corners[1]);
    near(corners[2],corners[3]);
    assert.ok(corners[0]>corners[2]&&xyz.getY(i)<xyz.getY(i+2));
    const h=xyz.getY(i);
    tiers.set(h,(tiers.get(h)||0)+1);
  }
  assert.deepEqual([...tiers.values()],[4,4]);
  const lights=landingLights(level);
  assert.equal(lights.length,12);
  for(const [x,y,z] of lights){
    assert.ok(y>deck+4&&y<Math.min(...tiers.keys()));
    const distances=solids.map(([a,b])=>Math.hypot(x-a,z-b)).sort((a,b)=>a-b);
    near(distances[0],distances[1]);
    assert.ok(distances[0]>1.5&&distances[0]<2.2);
  }
});

test('path 713 passes between the reflecting pool and all twelve landing plinths',()=>{
  W.setData(data);
  W.prepRoads();
  const walk=W.roads[713],{solids}=pavilion(),estate=W.pts(data.estate[0]);
  assert.equal(landingWalk(walk.p),walk.p);
  const old=W.pts(data.roads[713][5]);
  assert.deepEqual(landingWalk(old),walk.p);
  assert.deepEqual(old[5],[569.6,795.7]);
  const other=old.slice(1);
  assert.equal(landingWalk(other),other);
  let count=0;
  for(let d=walk.L[4];d<walk.L[6];d+=.07){
    const [x,z,u,v]=W.at(walk,d);
    for(const t of [-1,-.52,0,.52,1]){
      const X=x-v*t,Z=z+u*t;
      assert.ok(W.inside(estate,X,Z));
      if(onLakePlaza(X,Z)){
        const southeast=(X+Z-1357)*Math.SQRT1_2;
        const northeast=(X-Z+233)*Math.SQRT1_2;
        if(Math.abs(northeast)<5){
          assert.ok(southeast>6.22&&southeast<9.6);
          count++;
        }
      }
      for(const [a,b,w,l,yaw] of solids){
        const dx=X-a,dz=Z-b,c=Math.cos(yaw),s=Math.sin(yaw);
        const dist=Math.hypot(Math.max(Math.abs(dx*c-dz*s)-w/2,0),Math.max(Math.abs(dx*s+dz*c)-l/2,0));
        assert.ok(dist>.61,'steering clearance at '+[X,Z]);
      }
    }
  }
  assert.ok(count>640);
});

test('the square shafts fit the plinths and two wall lamps flank the inland arch',()=>{
  const {boxes,solids}=pavilion();
  const shafts=boxes.filter(([,x,y,z,w,h,d])=>h===2.32&&w===.55&&d===w);
  assert.equal(shafts.length,12);
  for(const [,x,y,z] of shafts){
    assert.ok(solids.some(([a,b])=>a===x&&b===z));
    near(y,deck+.85);
  }
  const lamps=boxes.filter(([,x,y,z,w,h])=>w===.167&&h===.233);
  assert.equal(lamps.length,2);
  const stations=lamps.map(([,x,y,z])=>{
    const [s,t]=pierStation(x,z);
    near(s,-7.825-4.93-.401);
    near(y,deck+2.55);
    return t+.8;
  }).sort((a,b)=>a-b);
  near(stations[0],-1.96);
  near(stations[1],1.96);
});

test('twelve continuous cream arches meet the capitals and shade the inner curves smoothly',()=>{
  const {P,N,I,nv,ni}=pavilion().meshes.white;
  assert.equal(nv,12*17*8);
  assert.equal(ni/3,12*16*8);
  for(let i=0;i<nv;i+=8){
    const k=(i/8)%17,bay=Math.floor(i/(17*8))%3;
    if(!k||k===16)near(P[3*i+1],deck+3.43);
    if(k===8)near(P[3*i+1],deck+3.43+(bay===1?1.42:.98)-.135);
    for(let j=0;j<8;j+=2){
      const a=i+j+1,b=i+(j+2)%8;
      assert.deepEqual(P.slice(3*a,3*a+3),P.slice(3*b,3*b+3));
    }
  }
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=Array.from(I.slice(i,i+3),k=>new Vector3().fromArray(P,k*3));
    const n=b.sub(a).cross(c.sub(a)).normalize();
    for(const k of I.slice(i,i+3))assert.ok(n.dot(new Vector3().fromArray(N,k*4))>120);
  }
});
