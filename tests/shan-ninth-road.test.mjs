import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {ninthLids,ninthGrates,ninthStops} from '../shan-ninth-road.js';
import {shanWalks} from '../shan-site.js';
import {eastWalks} from '../shan-east-plan.js';
import {westWalks} from '../shan-west-plan.js';
import {inlet} from '../road-wear.js';
import {laneTarget} from '../junction-path.js';

W.setData(raw);
W.prepRoads();
const r=W.roads[22],zone=W.pts(W.D.zones[4][3]),estate=W.pts(W.D.estate[0]);
function check(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
}
const {roadH}=roadIndex(W.roads);
const tables=marks=>speedHumps(W.roads,roadH,marks).filter(s=>s.r===r);

test('Both sides of the teeth clear the two pairs of drains and the inspection covers',()=>{
  const all=tables([]),s=all.find(t=>t.d===100.5),lift=humpField(all);
  assert.ok(s.table&&s.centred&&s.count===8);
  assert.ok(Math.abs(s.z-349.38)<.005);
  assert.equal(tables([[s.x,s.z,2.75]]).some(t=>t.d===100.5),false);
  assert.equal(ninthLids.length,6);
  assert.equal(ninthGrates.length,10);
  for(const [d,o] of [...ninthLids,...ninthGrates,[98.32,1.75],[120.18,1.05]]){
    assert.ok(Math.abs(d-s.d)>.94+.52);
    const [x,z,u,v]=W.at(r,d);
    check(x-o*v,z+o*u);
    assert.equal(lift(x-o*v,z+o*u),0);
  }
  for(const v of [-1.25,1.25]){
    assert.equal(lift(...s.point(0,v)),.05);
    assert.equal(lift(...s.point(.98,v)),0);
  }
});

test('The ten striped blocks leave room for passing traffic and for both turns off the road',()=>{
  const walls=[],boxes=[];
  ninthStops({walls,ground:W.ground,box:(...v)=>boxes.push(v)},r);
  const plinths=boxes.filter(([m])=>m==='plain');
  assert.equal(plinths.length,10);
  assert.equal(walls.length,4);
  for(const [,x,,z] of plinths)for(const a of [-.21,.21])for(const b of [-.2,.2])check(x+a,z+b);
  for(const w of walls){
    for(const dir of [-1,1])for(let d=85;d<=128;d+=.13){
      const [x,z]=laneTarget({r,dir,d,plan:{exit:r.len}});
      assert.ok(seg(x,z,w.slice(0,2),w.slice(2))[0]>1.1);
    }
    for(const walk of shanWalks.filter(t=>t.up==='e7'||t.up==='w8')){
      for(let dz=-.75;dz<=.75;dz+=.25)for(let x=-1196;x<=-1187;x+=.1)
        assert.ok(seg(x,walk.z+dz,w.slice(0,2),w.slice(2))[0]>1.45);
    }
  }
});

test('The kerb opens only on the garden side of all eight flared entrances',()=>{
  const shut=W.kerbCuts([]);
  assert.equal(shanWalks.length,8);
  for(const w of shanWalks){
    const street=W.roads[w.z>150?22:13],dir=Math.sign(w.x-w.kerb(w.z));
    const span=w.width/2+(eastWalks[w.up]??westWalks[w.up]).flare;
    for(let s=-span+.01;s<span;s+=.09){
      const z=w.z+s,x=w.kerb(z)+dir*.1;
      check(x,z);
      assert.ok(shut(x,z,street,-.05),w.up);
      assert.ok(!shut(x-dir*5.66,z,street,-.05),w.up);
    }
  }
});

for(const compact of [false,true])test('Nine Street surface details track the road triangles, compact='+compact,()=>{
  const triangles=(b,from)=>{
    const faces=[];
    for(let j=from;j<b.ni;j+=3){
      const index=b.I[j],x=b.P[index*3],z=b.P[index*3+2];
      if(b!==beds&&(x< -1196||x> -1174||z<320||z>386)||b.N[4*index+1]<112)continue;
      if(b===drain&&b.C[4*index+3]!==inlet)continue;
      faces.push(Array.from(b.I.subarray(j,j+3),i=>new T.Vector3().fromArray(b.P,3*i)));
    }
    return faces;
  };
  const [lane,round,drain,paint]=['lane','laneIron','kerb','plain'].map(m=>W.buf(m,-1191,349));
  // Include the tapered parking faces supporting the two bend covers.
  const beds=W.buf('shanPaver',-1189,374);
  const batches=[lane,beds,round,drain,paint],offset=batches.map(b=>b.ni);
  W.makeRoads([],compact);
  const [road,parking,...details]=batches.map((b,i)=>triangles(b,offset[i]));
  assert.ok(parking.length>0);
  road.push(...parking);
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3();
  for(const group of details){
    assert.ok(group.length>10);
    for(const face of group){
      new T.Triangle(...face).getMidpoint(ray.origin);
      const {x,y,z}=ray.origin;
      check(x,z);
      ray.origin.y++;
      let height=-Infinity;
      for(const p of road)if(ray.intersectTriangle(...p,false,hit))height=Math.max(height,hit.y);
      assert.ok(y-height>.002&&y-height<.024,[x,y,z,height].join());
    }
  }
});
