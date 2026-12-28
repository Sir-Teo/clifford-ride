import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {roadIndex,cruiseRoad} from '../navigation.js';
import {roadFollower} from '../follower.js';
import {buildGraph,key} from '../route-graph.js';
import {restoreMap} from '../map-snapshot.js';
import {canReverse} from '../road-direction.js';
import {covers,forkSigns,poles} from '../shan-forks.js';
import {curveCars} from '../shan-curve.js';
import {shanTrip} from '../shan-ride.js';

W.setData(raw);W.prepRoads();

test('only the 49 m north arm is inbound in the ride, the map and routes split at stops',()=>{
  for(const roads of [restoreMap(map).roads,W.roads]){
    const r=roads[15],fork=r.L[6],entrance=key(r.p[0]);
    assert.equal(fork,r.inboundEnd);
    assert.ok(Math.abs(fork-49)<.01);
    const stops=[{r,at:7,en:'north'},{r,at:54,en:'arc'}];
    const graph=buildGraph([r],stops,true);
    assert.ok(graph.get(entrance).has('north'));
    assert.ok(!graph.get('north').has(entrance));
    assert.ok(!graph.get(key(r.p[6])).has(key(r.p[5])));
    assert.ok(graph.get(key(r.p[6])).has('arc')&&graph.get('arc').has(key(r.p[6])));
    const index=roadIndex(roads);
    for(const d of [8,28,42,59,73,111,143]){
      const [x,z,u,v]=W.at(r,d);
      const landing=index.landing(x,z,Math.atan2(-u,v));
      const dot=Math.sin(landing.h)*u-Math.cos(landing.h)*v;
      assert.ok(d<fork?dot>.99:dot<-.99);
    }
    for(const s of shanTrip(roads).segments)if(s.dir<0)assert.ok(canReverse(s.r,s.d));
  }
});

test('northbound scooters take the branch even when the random choice would be straight ahead',()=>{
  const r=W.roads[15],branch=W.roads[12],fork=r.L[6],advance=roadFollower(W.roads);
  for(const d of [fork,fork+1.25,fork+6])for(const draw of [0,.99]){
    const incoming={r,d,dir:-1,rider:true};
    assert.ok(advance(incoming,6.01,cruiseRoad,()=>draw));
    assert.equal(incoming.r.i,12);
    assert.equal(incoming.dir,1);
    assert.equal(incoming.d,0);
  }
  const next={r:branch,d:1,dir:-1,rider:true};
  assert.ok(advance(next,2,cruiseRoad,()=>.99));
  assert.equal(next.r.i,15);assert.equal(next.dir,1);
  const walker={r,d:fork+.2,dir:-1,rider:false};
  assert.ok(advance(walker,1,cruiseRoad,()=>.99));
  assert.ok(walker.r===r&&walker.d<fork);
  const stopped={r,d:fork+1,dir:-1};
  assert.ok(!advance(stopped,3,road=>road===r,()=>.98));
});

test('five signs face their approaches and clear the lane and parked cars',()=>{
  const walls=[],signs=[],batch=new W.Buf(),estate=W.pts(W.D.estate[0]);
  forkSigns({...W,walls,buf:()=>batch,cyl(){},box(){},sign:(...args)=>signs.push(args)});
  assert.equal(signs.length,6);
  assert.equal(walls.length,5);
  assert.equal(batch.ni,2*32*12);
  const eye=[[-1166,144],[-1166,144],[-1165,141],[-1164,194],[-1163,195]];
  for(const [i,[x,z,yaw]] of poles.entries()){
    const [a,b]=eye[i];
    assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>.65);
    assert.ok(((a-x)*Math.sin(yaw)+(b-z)*Math.cos(yaw))/Math.hypot(a-x,b-z)>.78);
    for(const q of curveCars()){
      const c=Math.cos(q.s),s=Math.sin(q.s),u=x-q.x,v=z-q.z;
      assert.ok(Math.abs(u*c-v*s)>1.62||Math.abs(u*s+v*c)>3.05);
    }
  }
});

test('the nine drain covers and two keep-clear boxes stay on the top face of the rendered fork triangles',()=>{
  const r=W.roads,points=[];
  for(const [id,list] of Object.entries(covers))for(const [d,o] of list){
    const [x,z,a,b]=W.at(r[id],d);
    points.push([x-b*o,z+a*o]);
  }
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3();
  const triangles=(batch,start=0)=>{
    const {ni,I,P}=batch,res=[];
    for(let j=start;j<ni;j+=3){
      const x=P[I[j]*3],z=P[I[j]*3+2];
      if(x< -1196||x> -1144||z<109||z>224)continue;
      res.push([0,1,2].map(k=>new T.Vector3().fromArray(P,3*I[j+k])));
    }
    return res;
  };
  const lids=new Set(points.map(p=>W.buf('laneIron',...p)));
  const lanes=new Set([12,15,22].map(i=>W.buf('lane',...r[i].p[0])));
  const paint=W.buf('plain',-1189,211);
  for(const compact of [false,true]){
    const start=new Map([...lids,...lanes,paint].map(b=>[b,b.ni]));
    W.makeRoads([],compact);
    const pavement=[...lanes].flatMap(b=>triangles(b,start.get(b)));
    const checked=new Set();
    for(const b of lids)for(const p of triangles(b,start.get(b))){
      new T.Triangle(...p).getMidpoint(ray.origin);
      const {x,y,z}=ray.origin;
      const i=points.findIndex(([a,c])=>Math.hypot(a-x,c-z)<.7);
      assert.notEqual(i,-1);
      checked.add(i);
      ray.origin.y+=1;
      let h=-Infinity;
      for(const t of pavement)if(ray.intersectTriangle(...t,false,hit))h=Math.max(h,hit.y);
      assert.ok(y-h>.002&&y-h<.012,[compact,i,x,z,y-h].join());
    }
    assert.equal(checked.size,9);
    const boxes=[0,0];
    for(const p of triangles(paint,start.get(paint))){
      new T.Triangle(...p).getMidpoint(ray.origin);
      const {x,y,z}=ray.origin;
      if(x> -1183||z<205||z>223)continue;
      boxes[Number(z>214)]++;
      ray.origin.y+=1;
      let h=-Infinity;
      for(const t of pavement)if(ray.intersectTriangle(...t,false,hit))h=Math.max(h,hit.y);
      assert.ok(y-h>.004&&y-h<.02,[compact,x,z,y-h].join());
    }
    assert.ok(boxes.every(n=>n>=64),boxes.join());
  }
});
