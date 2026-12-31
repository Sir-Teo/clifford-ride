import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {schoolRail} from '../school-west-rail.js';
import {schoolPlant} from '../academy-front.js';

W.setData(data);
W.prepRoads();

for(const compact of [true,false])test('Recreation Center grille clears its rear path, compact='+compact,()=>{
  const buffers={},walls=[],frames=[],discs=[],caps=[],noop=()=>{};
  schoolRail({...W,compact,buf:m=>buffers[m]??=new W.Buf(false),V:(...p)=>new Vector3(...p),
    at:noop,put:(m,g)=>{if(g.type==='CylinderGeometry')discs.push(g)},
    solid:(...p)=>walls.push(p),beam:(m,a,b,w)=>{if(m==='metal'&&w===.064&&b.z>a.z)frames.push([a,b])},
    box:(m,x,y,z,w,h)=>{if(m==='white'&&w>.7)caps.push({x,y,z,w,h})}},-393,-325,true);
  const {P,N,ni,nv}=buffers.white;
  assert.equal(caps.length,38);
  assert.equal(ni/3,19*3*4*2,'four exposed sides on each base, shaft and shoulder');
  for(const {x,y,z,w,h} of caps.filter(c=>c.h>.07)){
    const top=caps.find(c=>c.x===x&&c.z===z&&Math.abs(c.y-y-h)<.001);
    assert.ok(top&&top.w<w);
    const corners=[];
    for(let i=0;i<nv;i++){
      if(N[4*i+1]>=0||Math.abs(P[3*i+1]-y)>.001||Math.abs(P[3*i+2]-z)>.5)continue;
      const dx=Math.abs(P[3*i]-x),dz=Math.abs(P[3*i+2]-z);
      if(dx>.5)continue;
      assert.ok(Math.abs(dx-dz)<.001&&w/2-dx>.05&&dx>.32);
      corners.push(i);
    }
    assert.equal(corners.length,8);
  }
  assert.equal(discs.length,19);
  assert.equal(frames.length,64);
  assert.deepEqual(Object.keys(buffers).sort(),['hedge','metal','white']);
  const b=buffers.metal;
  assert.ok(b.ni/3<=9500);
  b.orient();
  // Each eight-petal cutout has a centre and eight tips. Check the
  // uppermost tip touches the top bar on all 32 sloping frames.
  const points=[];
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(3*i,3*i+3);
    if(x===253.25)points.push([y,z]);
  }
  let tips=0;
  for(const [a,b] of frames.filter(([a])=>a.y-W.ground(a.x,a.z)>2)){
    const row=points.filter(([y,z])=>a.z<z&&z<b.z&&y>a.y+(b.y-a.y)*(z-a.z)/(b.z-a.z)-.03);
    tips+=row.length;
    assert.equal(row.length,4);
    for(const [i,[y,z]] of row.entries()){
      const u=(1.5+i*2)/9;
      assert.ok(Math.abs(z-(a.z+u*(b.z-a.z)))<.001);
      assert.ok(Math.abs(y-(a.y+u*(b.y-a.y)))<.031);
    }
  }
  assert.equal(tips,128);
  for(let i=0;i<b.ni;i++)assert.ok(b.I[i]<b.nv);
  const trees=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>
    t.k===0&&!schoolPlant(t)&&t.z>-393&&t.z<-325);
  assert.ok(trees.every(t=>t.x<251.64||t.x>=254));
  for(let z=-392;z<=-326;z+=.1){
    assert.ok(walls.every(([x,v,w,d])=>Math.abs(x-252.33)>w/2+.35||Math.abs(z-v)>d/2+.35));
  }
});
