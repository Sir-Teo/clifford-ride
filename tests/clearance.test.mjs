import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {blocksTravelLane,constrainBike,facadeOffset,roadIndex,spatialHash} from '../navigation.js';
import {itinerary} from '../routing.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();

test('terrain reaches both far road edges without changing existing elevations',()=>{
  const g=W.terrainGeometry(W.terr,W.box);
  const p=g.attributes.position,uv=g.attributes.uv,n=p.count-1;
  assert.equal(p.getX(n),W.box[1]);
  assert.equal(p.getZ(n),W.box[3]);
  assert.equal(p.getY(n),W.terr.H.at(-1));
  assert.equal(uv.getX(n),1); assert.equal(uv.getY(n),0);
  const cols=W.terr.nx+1;
  for(let j=0;j<W.terr.nz;j+=9)for(let i=0;i<W.terr.nx;i+=7){
    assert.equal(p.getY(j*cols+i),W.terr.H[j*W.terr.nx+i]);
  }
  const [x,z]=constrainBike(W.box[0]-4,W.box[3]+5,W.box);
  assert.equal(x,W.box[0]+1);
  assert.equal(z,W.box[3]-1);
  const small=W.terrainGeometry({nx:2,nz:2,H:[1,2,3,4],step:10},[0,10,0,10]);
  assert.equal(small.attributes.position.count,4);
});

test('limits one side of a tight street regardless of wall direction',()=>{
  const h=spatialHash(12);
  const wall=(x,z,X,Z)=>h.put(Math.min(x,X)-1,Math.min(z,Z)-1,
    Math.max(x,X)+1,Math.max(z,Z)+1,[x,z,X,Z]);
  assert.equal(facadeOffset(0,0,1,0,1.3,h),1.3);
  wall(10,1,-10,1);
  assert(Math.abs(facadeOffset(0,0,1,0,1.3,h)-.05)<1e-8);
  assert.equal(facadeOffset(0,0,-1,0,1.3,h),1.3);
  wall(-10,-.7,10,-.7);
  assert(Math.abs(facadeOffset(0,0,1,0,1.3,h)-.15)<1e-8);
  assert.equal(facadeOffset(12.5,0,1,0,1.3,h),1.3);
});

test('angled parking near sharp bends is screened for both cars and paint',()=>{
  const {roadH}=roadIndex(W.roads);
  const blocked=(x,z,s)=>blocksTravelLane(x/10,z/10,roadH,s/100);
  const cars=W.D.items.filter(([x,z,k,s])=>k===4 && blocked(x,z,s));
  const bays=W.D.bays.filter(([x,z,s])=>blocked(x,z,s));
  // The revised southbound lane and three parking rows now clear
  // the avenue between the north gate and the central roundabout.
  // The curved 五街 centreline intersects the middle of three of
  // the fifteen parking templates removed by the garden filter.
  for(const list of [cars,bays]){
    for(const [a,b] of [[-12158,1092],[-12295,1090],[-12349,1089]])
      assert.ok(list.some(([x,z])=>x===a&&z===b));
  }
  // Three more stood on the surveyed width of 鸿福路, see hongfu-plan.js, and
  // six on the villa lane beside 学院路, moved to its place along the wire.
  assert.equal(cars.length,28);
  assert(!cars.some(([x,z])=>x> -1680&&x< -1340&&z> -2782&&z<410));
  assert.equal(bays.length,13);
  // Identify by position, independent of earlier planting and parking changes.
  for(const [X,Z] of [[-2018,-8428],[-1854,-8266],[-9154,-1072],[-15491,13231]])
    assert(cars.some(([x,z])=>x===X&&z===Z));
  assert(bays.some(([x,z])=>x===-1854&&z===-8266));
});

test('exactly retraced streets require passing the pivot before returning',()=>{
  const r=W.roads[767],a=r.len*.2,m=r.len/2,b=r.len*.8;
  const [x,z]=W.at(r,a),stop={x,z,en:'End'};
  const t=itinerary([{r,start:a,end:m},{r,start:m,end:b}],stop,stop);
  const h=t.pose.h;
  assert(t.project({x,z,h},0).position<.01);
  const [X,Z]=W.at(r,m);
  const halfway=t.project({x:X,z:Z,h},0).position;
  assert(Math.abs(halfway-t.length/2)<.001);
  assert.equal(t.target(halfway).uTurn,true);
  assert(Math.abs(t.project({x,z,h:h+Math.PI},halfway).position-t.length)<.001);
});
