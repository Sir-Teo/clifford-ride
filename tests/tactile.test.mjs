import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {inBld} from '../landmarks.js';
import {roadIndex} from '../navigation.js';
import {zebraCrossings,crossingTiles,warningStrip} from '../tactile.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
// Building outlines used by inBld, without the facade generation pass.
for(const b of data.buildings)if(!W.metroSite.replaced.has(b))W.tops.push({p:W.pts(b[4])});
const marks=zebraCrossings(W.roads);
const mesh=crossingTiles(marks,data,inBld);

test('paint retains street endpoints, skips the two tunnel ramps and adds both office approaches',()=>{
  for(const i of [267,291])assert.ok(!marks.has(W.roads[i]));
  assert.equal(marks.size,140);
  assert.equal([...marks.values()].flat().length,273);
  const ring=W.roads[620];
  // No zebra crosses the ring at the roundabout. See docs/street-view-lake.md.
  assert.deepEqual(marks.get(ring),[9.5,169.4,186.4]);
  assert.deepEqual(zebraCrossings(W.roads.with(624,{...W.roads[624],n:''})).get(ring),[9.5]);
  assert.deepEqual(marks.get(W.roads[621]),[68.4,166.2]);
  assert.ok(!zebraCrossings(W.roads.with(716,{...W.roads[716],p:[]})).get(W.roads[621])?.includes(68.4));
  assert.deepEqual(marks.get(W.roads[1]),[11.5]);
  assert.deepEqual(marks.get(W.roads[4]),[14.5,343.6,W.roads[4].L[7]-7.65,W.roads[4].L[7]+7.65,W.roads[4].len-10]);
  assert.deepEqual(marks.get(W.roads[705]),[9.25]);
  assert.deepEqual(zebraCrossings(W.roads.with(48,{...W.roads[48],w:8})).get(W.roads[4]),[14.5,343.6,W.roads[4].len-10]);
  assert.equal(zebraCrossings([W.roads[4]]).size,0);
});

test('one batch of tiled strips stays entirely on the pavement beside zebra crossings',()=>{
  const {nearRoad}=roadIndex(W.roads);
  const {position:p,uv}=mesh.geometry.attributes;
  // No studs at the villa side of the two zebras of 学院路 by Gate 5 and the
  // main gate: the circles of 2017, the newest there, show bare slabs up to
  // the kerb. The school side keeps its strips.
  assert.equal(p.count/4,253);
  assert.equal(mesh.geometry.index.count/3,506);
  const near=(x,z)=>{let n=0;for(let i=0;i<p.count;i+=4)if(Math.hypot(p.getX(i)-x,p.getZ(i)-z)<4)n++;return n};
  for(const z of [-298.8,-121.8])assert.equal(near(233,z),0);
  assert.equal(mesh.castShadow,false);
  assert.equal(mesh.receiveShadow,true);
  for(let i=0;i<p.count;i+=4){
    const gap=j=>Math.hypot(p.getX(i)-p.getX(i+j),p.getZ(i)-p.getZ(i+j));
    assert.ok(Math.abs(gap(1)-.3)<.001&&Math.abs(gap(3)-3)<.001);
    assert.equal(uv.getX(i+3)-uv.getX(i),10);
    for(let j=i;j<i+4;j++){
      const x=p.getX(j),z=p.getZ(j);
      const q=nearRoad(x,z,r=>r.c<=8);
      assert.ok(q.e>=.299&&q.e<=.601);
      assert.ok(marks.get(q.r).some(d=>Math.abs(Math.abs(q.at-d)-1.5)<.001));
      assert.ok(!inBld(x,z));
    }
  }
});

test('one tile has six rows of six dots with opposing bevel normals and dark joints',()=>{
  const {map,normalMap}=mesh.material;
  const {data,width}=map.image;
  const pixel=(x,y)=>4*(y*width+x);
  assert.equal(width,96);
  assert.ok(data[pixel(0,8)]<data[pixel(8,8)]);
  for(let y=8;y<96;y+=16)for(let x=8;x<96;x+=16){
    const n=normalMap.image.data;
    assert.ok(n[pixel(x-5,y)]<90&&n[pixel(x+4,y)]>165);
    assert.ok(n[pixel(x,y-5)+1]<90&&n[pixel(x,y+4)+1]>165);
  }
});

test('crossing tiles respect kerb cuts, buildings and mapped street furniture',()=>{
  const clear=()=>false,closed=()=>true;
  const road=W.roads[1],d=marks.get(road)[0];
  const side=[-1,1].find(s=>warningStrip(road,d,s,clear,clear));
  assert.ok(side);
  assert.equal(warningStrip(road,d,side,closed,clear),undefined);
  assert.equal(warningStrip(road,d,side,clear,closed),undefined);
  const single=new Map([[road,[d]]]);
  const [x,z,tx,tz]=W.at(road,d);
  const items=[-1,1].map(s=>[10*(x-tz*s*(road.w/2+.45)),10*(z+tx*s*(road.w/2+.45)),3,0]);
  assert.ok(crossingTiles(single,{},clear));
  assert.equal(crossingTiles(single,{items},clear),undefined);
});

test('the office crossing spans both halves of 迎福路 with a shared axis and drops out on a stale plan',()=>{
  for(const r of [W.roads[333],W.roads[724]]){
    const ds=marks.get(r);
    assert.equal(ds.length,3);
    assert.ok(ds[0]<ds[1]&&ds[1]<ds[2]);
    const [x,z]=W.at(r,ds[1]);
    assert.ok(Math.abs(x-656.85)<1e-5);
    assert.ok(z> -909&&z< -897);
  }
  const bad=W.roads.with(724,{...W.roads[724],one:0});
  assert.equal(zebraCrossings(bad).get(bad[333]).length,2);
  assert.equal(zebraCrossings(bad).get(bad[724]).length,2);
});
