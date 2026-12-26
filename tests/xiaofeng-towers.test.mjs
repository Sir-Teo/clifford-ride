import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import d from '../data/world.json' with {type:'json'};
import {makeXiaofengTowers} from '../xiaofeng-towers.js';
import {xiaofengSites} from '../xiaofeng-site.js';
import {xiaofengTrip,xiaofengView} from '../xiaofeng-ride.js';
import {mapFootprints} from '../ride-charts.js';

W.setData(d);W.prepRoads();
const mesh={},boxes=[],walls=[],solids=[],tops=[];
makeXiaofengTowers({...W,walls,tops,solid:(...a)=>solids.push(a),
  box:(...q)=>boxes.push(q),buf:key=>mesh[key]??=new W.Buf()});

test('five complete silhouettes agree with the planner and the maximum crown elevation',()=>{
  const map=mapFootprints(W).map(p=>JSON.stringify(p));
  assert.equal(tops.length,5);
  assert.equal(walls.length,200);
  for(const [i,t] of tops.entries()){
    const {x,z,p,y}=xiaofengSites[i];
    assert.deepEqual(t.p,p);
    assert.ok(t.xiaofeng&&t.floors===31&&t.st===2&&!t.name);
    assert.equal(map.filter(q=>q===JSON.stringify(p)).length,1);
    const roof=boxes.filter(([,X,,Z])=>Math.abs(X-x)<22&&Math.abs(Z-z)<23);
    assert.ok(Math.abs(Math.max(...roof.map(([,a,b,c,w,h])=>b+h))-t.top)<.001);
    assert.ok(t.top>y+98&&t.top<y+99);
    assert.ok(roof.some(([,X,b,Z,w,h,l,c,yaw])=>X===x&&Z===z&&yaw===Math.PI/4));
  }
  makeXiaofengTowers({D:{}});
});
test('paired columns support each lobby cover with a clear gap to the door',()=>{
  assert.equal(solids.length,10);
  for(const {x,z,y} of xiaofengSites){
    const cols=solids.filter(([X,Z])=>Math.abs(x-X)<5&&Math.abs(z-Z-23)<.1);
    assert.equal(cols.length,2);
    assert.ok(cols.every(([X,Z,w])=>Math.abs(x-X)-w/2>3.6));
    assert.ok(boxes.some(([,X,b,Z,w])=>Math.abs(X-x)<1e-6&&b>y+2.9&&b<y+3.1&&Z<z-21&&w>9));
    assert.ok(!boxes.some(([,X,b,Z,w,h])=>Math.abs(X-x)<w/2+1&&Z<z-21.21&&Z>z-24&&b+h>y+.25&&b<y+2.8));
  }
});
test('rounded bays and railings use finite batched geometry and fit the triangle budget',()=>{
  assert.ok(mesh.rail.nv>20000&&mesh.dquPane.nv>31000);
  const faces=Object.values(mesh).reduce((n,b)=>n+b.ni/3,0)+12*boxes.length;
  assert.ok(faces<200000);
  for(const b of Object.values(mesh)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  for(const [,x,y,z,w,h,d] of boxes)assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
});
test('ride descends to the opening between two towers without leaving the street',()=>{
  assert.equal(xiaofengTrip([]),null);
  const r=xiaofengTrip(W.roads);
  assert.equal(r.length,148);
  assert.ok(r.segments.every(s=>s.dir===-1&&s.r.i===20));
  assert.ok(Math.hypot(r.finish.x+628,r.finish.z-848)<.2);
  assert.ok(xiaofengView(148,0).pan< -1.5);
  assert.ok(xiaofengView(84,64).tilt>.56);
});
