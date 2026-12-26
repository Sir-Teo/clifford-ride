import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakesideModel,teachingWing,entry,angle,lakesideLift} from '../lakeside-site.js';
import {makeLakeside} from '../lakeside-school.js';
import {lakesideTrip,lakesideView} from '../lakeside-ride.js';
import {crescentTrip,crescentView} from '../crescent-ride.js';
import {mapFootprints} from '../ride-charts.js';

W.setData(data);
W.prepRoads();
const boxes=[],walls=[],tops=[],solids=[],signs=[],meshes={};
const trees=makeLakeside({...W,box:(...q)=>boxes.push(q),walls,tops,buf:k=>meshes[k]??=new W.Buf(),
  cyl(){},fence(path){for(let i=1;i<path.length;i++)walls.push([...path[i-1],...path[i]])},
  sign:(...args)=>signs.push(args),solid:(...a)=>solids.push(a),patch(){}});
test('lakeside plans follow the school POI, local road geometry and unsurveyed parcel',()=>{
  const d=lakesideModel(data);
  assert.equal(lakesideModel(d),d);
  assert.equal(d.pois,data.pois);
  assert.equal(d.buildings,data.buildings);
  const b=d.lakeside.plan[0];
  assert.equal(b[3],data.pois[26][0]);
  assert.deepEqual(W.pts(b[4]),teachingWing);
  for(const raw of [{...data,pois:[]},{...data,roads:[]},{...data,buildings:[]},
    {...data,buildings:[...data.buildings,b]}])assert.equal(lakesideModel(raw),raw);
  assert.equal(tops.length,1);
  assert.ok(tops[0].lakeside&&tops[0].floors===3&&tops[0].name===b[3]);
  const polygons=mapFootprints(W).map(p=>JSON.stringify(p));
  const additional=[W.D.lakeside,W.D.eastCourt,W.D.crescent].flatMap(site=>site.plan);
  assert.equal(additional.length,5);
  for(const row of additional)assert.equal(polygons.filter(p=>p===JSON.stringify(W.pts(row[4]))).length,1);
});
test('school stays on its lower terrace, the upper court is separate and the slopes have guards',()=>{
  for(const [x,z] of teachingWing){
    assert.ok(W.roadGap(x,z)>10);
    assert.ok(Math.abs(W.ground(x,z)-31.32)<.2);
  }
  assert.ok(Math.abs(W.ground(815,675)-59.4)<.001);
  assert.ok(walls.some(([x,z,X,Z])=>x===756&&X===756&&z>=743&&Z<=668));
  assert.ok(walls.some(([x,z,X,Z])=>x===772&&X===772&&z<=654&&Z>=728));
  assert.equal(lakesideLift(...entry),.102);
  assert.equal(lakesideLift(687,714),0);
  for(const {x,z} of trees)assert.ok(W.roadGap(x,z)>.45&&!W.inside(teachingWing,x,z));
});
test('gate faces the bend and the red portico projects west with room to approach',()=>{
  const [,x,,z,yaw]=signs.find(s=>s[0]==='INTERNATIONAL PROGRAM');
  assert.equal(yaw,-Math.PI/2);
  assert.ok(Math.abs(x-720.488)<.001&&z===717);
  const gate=signs.find(s=>s[0]===tops[0].name);
  assert.equal(gate[4],angle);
  assert.ok(Math.hypot(gate[1]-entry[0],gate[3]-entry[1])<.52);
  for(const [a,b,w,d] of solids)assert.ok(a+w/2<700||a-w/2>727||Math.abs(b-z)>d/2+1.5);
  for(const [,a,b,c,w,h,d] of boxes)assert.ok([a,b,c,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
  assert.ok(meshes.dquPane.nv>500);
  for(const b of Object.values(meshes)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
});
test('both rides follow the mapped bend in the right direction and finish facing the site',()=>{
  for(const [make,view,id,length] of [[lakesideTrip,lakesideView,19,203.5],[crescentTrip,crescentView,20,118]]){
    assert.equal(make([]),null);
    const trip=make(W.roads);
    assert.ok(Math.abs(trip.length-length)<.01);
    assert.ok(trip.segments.every(s=>s.r===W.roads[id]&&s.dir===(id===19?-1:1)));
    assert.ok(view(length,0).pan< -1.42);
    assert.equal(Math.abs(view(0,length).pan),0);
  }
});
