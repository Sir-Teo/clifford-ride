import assert from 'node:assert/strict';
import test from 'node:test';
import raw from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {mapFootprints} from '../ride-charts.js';
import {yuemingAnnex} from '../yueming-annex.js';
import {x,z,w,d,yaw,yuemingRing,yuemingRoof} from '../yueming-annex-plan.js';
import {seg} from '../navigation.js';

W.setData(raw);
W.prepRoads();
const walls=[],tops=[],boxes=[],metal=new W.Buf();
yuemingAnnex({...W,tops,walls,box:(...a)=>boxes.push(a),
  buf:m=>{assert.equal(m,'metal');return metal}});

test('the unlabelled roof fills the vacant part of 5480 without adding a 53rd crescent',()=>{
  const source=W.D.buildings[5480];
  assert.ok(W.D.yue.removed.has(source));
  // Only the north half overlaps the old seven-storey placeholder.
  assert.ok(W.inside(W.pts(source[4]),x,z-4)&&W.inside(yuemingRing,x,z-4));
  assert.equal(W.D.yue.sites.length,52);
  assert.deepEqual(tops,[yuemingRoof(W.ground)]);
  const {p,lo,top,floors,name}=tops[0];
  assert.equal(floors,1);
  assert.equal(name,'');
  assert.deepEqual(p,yuemingRing);
  assert.deepEqual(mapFootprints(W).filter(r=>W.inside(r,x,z)),[p]);
  assert.deepEqual(walls,p.map((q,i)=>[...q,...p[(i+1)%4]]));
  for(const [X,Z] of p){
    assert.ok(W.inside(W.pts(raw.estate[0]),X,Z));
    const h=W.ground(X,Z);
    assert.ok(lo<h&&h+3.5<top&&h+4.5>top);
    for(const s of W.D.yue.sites)assert.ok(!W.inside(s.p,X,Z));
  }
});

test('the upper drive and its planted edge clear the walls and the projected trim',()=>{
  const line=W.roads[1112];
  const distance=(X,Z)=>Math.min(...walls.map(([a,b,u,v])=>seg(X,Z,[a,b],[u,v])[0]));
  for(let i=1;i<line.p.length;i++){
    const [a,b]=line.p[i-1],[u,v]=line.p[i];
    for(let t=0;t<=1;t+=.01)assert.ok(distance(a+(u-a)*t,b+(v-b)*t)>line.w/2+8);
  }
  for(const [X,Z,k] of W.D.items){
    if(k>2||Math.abs(X/10-x)>10||Math.abs(Z/10-z)>13)continue;
    assert.ok(!W.inside(yuemingRing,X/10,Z/10)&&distance(X/10,Z/10)>1.35);
  }
  const [,a,b,c,width,,depth,,angle]=boxes[0];
  assert.deepEqual([a,b,c,width,depth,angle],[x,tops[0].lo,z,w,d,yaw]);
  for(const [,X,Y,Z,width,h,depth] of boxes){
    assert.ok([X,Y,Z,width,h,depth].every(Number.isFinite));
    assert.ok(width>0&&depth>0&&h>0&&Y+h<=tops[0].top+.001);
  }
  assert.ok(metal.P.subarray(0,metal.nv*3).every(Number.isFinite));
  assert.ok(boxes.length*12+metal.ni/3<=300);
});
