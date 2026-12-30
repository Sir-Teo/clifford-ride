import test from 'node:test';
import assert from 'node:assert/strict';
import {at} from '../road-surface.js';
import {discoveryReach,namedStreets,discoveryIndex} from '../discovery-roads.js';
import {rideable} from '../navigation.js';
import {restoreMap} from '../map-snapshot.js';
import data from '../data/map.json' with {type:'json'};

const {roads}=restoreMap(data);

test('reach pruning matches a full scan for road and off-road locations across Qifu',()=>{
  const points=[];
  for(const q of roads)if(rideable(q))for(let d=0;d<=q.len;d+=5)points.push(at(q,d));
  const list=[];
  for(let i=0;i<roads.length;i+=17){
    const [x,z]=roads[i].p[0];
    list.push({x:x+32,z:z-25,t:i%2,R:8});
  }
  const reference=list.map(({x,z,t,R})=>{
    let m=1e9;
    for(const p of points)m=Math.min(m,(p[0]-x)**2+(p[1]-z)**2);
    return Math.sqrt(m)>R-1.5?Math.sqrt(m)+(t?14:2.5):R;
  });
  discoveryReach({at,roads},rideable,list);
  assert.deepEqual(list.map(l=>l.R),reference);
});
const road=(x,z)=>({p:[[x,z],[x+60,z]],L:[0,60],len:60,n:'绿怡南路'});
test('a crossing inside a district takes priority over a nearer street outside',()=>{
  const o=[[100,10],[110,10],[110,20],[100,20]],place={x:0,z:0,t:1,o};
  const world={roads:[road(0,0),road(45,15)],at,inside:(_,x,z)=>x>100&&z===15};
  discoveryReach(world,()=>true,[place]);
  assert.equal(place.R,undefined);
  world.roads.pop();
  discoveryReach(world,()=>true,[place]);
  assert.equal(place.R,14);
});
test('paired carriageways count once and still contribute both elevations',()=>{
  const world={roads:[road(0,1),road(0,9),road(60,1)],at};
  const stats=namedStreets(world,()=>true,(x,z)=>z);
  assert.equal(stats.size,1);
  const s=stats.get('绿怡南路');
  assert.deepEqual([s.len,s.lo,s.hi,s.P],[120,1,9,null]);
});

test('the journal keeps visibility, polygon reach and label reach in original order',()=>{
  const scene={t:0,x:-130,z:5,R:8.5},zone={t:1,x:400,z:5,R:15,
    o:[[-320,-5],[-100,-5],[-100,10],[-320,10]]};
  const point={t:1,x:-128,z:5,R:140},event={t:2};
  const nearby=discoveryIndex([scene,zone,event,point]);
  assert.deepEqual(nearby(-130,5),[scene,zone,point]);
  assert.deepEqual(nearby(-41,5),[scene,zone,point]);
  assert.deepEqual(nearby(-318,0),[zone,point]);
  assert.deepEqual(nearby(414,5),[zone]);
  assert.deepEqual(nearby(1000,1000),[]);
});
