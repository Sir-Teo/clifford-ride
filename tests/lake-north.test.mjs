import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {rideStart} from '../ride-starts.js';
import {northShore,northFloor,northPaving} from '../lake-north.js';
import {seg} from '../navigation.js';
import {trimPanel} from '../detail.js';

W.setData(data);W.prepRoads();
const [height,ring]=data.water.find(w=>w[3]==='祈福湖');
const level=height/100,water=W.pts(ring);
const floor=(x,z)=>northFloor(x,z,W.ground,level);
function render(compact,Stone=W.Buf){
  const batches={},walls=[],items=[],pillars=[];
  northShore({...W,compact,walls,items,buf:m=>batches[m]??=(m==='plain'?new Stone():new W.Buf()),
    V:(...a)=>new Vector3(...a),solid:(x,z)=>pillars.push([x,z]),
    box:()=>{},cyl:(m,x,y,z,r,h)=>assert.ok(r>0&&h>0),
    beam:(m,a,b,w,h)=>assert.ok(a.distanceTo(b)>0&&w>0&&h>0)},level);
  return {batches,walls,items,pillars};
}
test('the north entrance reaches the western ring and waterside rail through a clear bay',()=>{
  const start=rideStart('#northbank'),{pillars,walls,items}=render(true);
  const route=[[413.55,374.8],[start.x,start.z],[414.56,391],[409,392.7],[397,395],
    [385.65,395.5],[387.8,402.7],[389.1,407],[393.9,412.7]];
  assert.equal(pillars.length,8);
  assert.ok(items.length>30&&items.every(p=>!northPaving(p.x,p.z)));
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[c,d]=route[i],len=Math.hypot(c-a,d-b);
    let last=floor(a,b);
    for(let j=0;j<=100;j++){
      const x=a+(c-a)*j/100,z=b+(d-b)*j/100,y=floor(x,z);
      assert.ok(northPaving(x,z)&&!W.inside(water,x,z),[x,z].join());
      assert.ok(Math.abs(y-last)<len*.0016);
      last=y;
      assert.ok(pillars.every(([u,v])=>Math.hypot(x-u,z-v)>1.03));
      for(const [u,v,U,V] of walls)assert.ok(seg(x,z,[u,v],[U,V])[0]>.83);
    }
  }
  assert.ok(walls.some(([a,b,c,d])=>b>414&&d>414&&Math.abs(a-c)>10));
  assert.ok(!northPaving(394,416));
});
test('both modes retain the same graded deck, columns, roof and edges above the lake',()=>{
  const a=render(true),b=render(false);
  for(const key of ['walls','items','pillars'])assert.deepEqual(a[key],b[key]);
  for(const {batches} of [a,b])for(const [key,q] of Object.entries(batches)){
    assert.ok(q.nv>0&&q.nv<19000);
    assert.ok(q.P.subarray(0,q.nv*3).every(Number.isFinite));
    assert.ok(q.I.subarray(0,q.ni).every(i=>i<q.nv));
    if(key==='pave')for(let i=0;i<q.nv*3;i+=3){
      const [x,y,z]=q.P.subarray(i,i+3);
      assert.ok(Math.abs(y-floor(x,z))<.021&&y>level+1);
      assert.ok(!W.inside(water,x,z));
    }
  }
});
test('the roof still spans the eave and finial when the gallery hides nearby trim',()=>{
  class DistantStone extends W.Buf{
    quad(...args){if(!trimPanel(...args))super.quad(...args)}
  }
  const {P,nv}=render(false,DistantStone).batches.plain;
  const y=floor(387.8,402.7)+3.53;
  const inside=new Set(),outside=new Set();
  for(let i=0;i<nv*3;i+=3){
    const x=P[i]-387.8,z=P[i+2]-402.7,r=Math.hypot(x,z),h=P[i+1]-y;
    const sector=Math.round(Math.atan2(z,x)*24/Math.PI);
    if(r<.32&&h>=2)inside.add(sector);
    if(r>=5.2&&h>.15)outside.add(sector);
  }
  assert.ok(inside.size>=48&&outside.size>=48);
});
