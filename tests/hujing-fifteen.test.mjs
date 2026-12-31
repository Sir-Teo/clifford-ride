import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {hujingTrees} from '../hujing-parking.js';
import {fifteenCorner} from '../hujing-fifteen.js';
import {fifteenPole} from '../hujing-shelter.js';
import {signSites} from '../street-signs.js';

W.setData(data);
W.prepRoads();
const r=W.roads[669],{roadH}=roadIndex(W.roads);
function build(compact){
  const solids=[],signs=[],mesh={},boxes=[];
  let triangles=0;
  fifteenCorner({...W,box:(...args)=>{boxes.push(args);triangles+=12},cyl:(m,x,y,z,R,h,c,n)=>triangles+=4*n,
    solid:(x,z,w,d,a=0)=>solids.push(a?[x,z,d,w]:[x,z,w,d]),
    sign:(...args)=>{signs.push(args);triangles+=2},buf:m=>mesh[m]??=new W.Buf()},compact);
  for(const b of Object.values(mesh)){
    triangles+=b.ni/3;
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
  }
  return {solids,signs,mesh,triangles,boxes};
}
const normal=build(false),phone=build(true);

test('the east 15 blade at the north pier replaces only the east generic sign',()=>{
  const sites=signSites([r],roadH);
  assert.equal(sites.length,2);
  assert.ok(!sites[0].meadows&&sites[0].x<0&&sites[1].meadows);
  assert.deepEqual([sites[1].x,sites[1].z],fifteenPole);
  assert.equal(normal.signs.length,1);
  const words=[];
  normal.signs[0][7].draw({scale(){},fillRect(){},fillText(t){words.push(t)}},240,160);
  assert.deepEqual(words,['湖景','15','LAKE VIEW','STREET','街']);
  assert.equal(normal.signs[0][4],0);
  assert.ok(!signSites([{...r,i:670}],roadH).some(s=>s.meadows));
});

test('bike, hydrant and bins stay off both walks and separate from each other',()=>{
  assert.deepEqual(phone.solids,normal.solids);
  const tree=hujingTrees().find(t=>t.k===0&&t.x>109&&t.x<110&&t.z>433&&t.z<440);
  assert.ok(tree);
  const solids=normal.solids;
  for(const [i,[x,z,w,d]] of solids.entries()){
    assert.ok(x+w/2<110.38&&z+d/2<441);
    for(const [u,v,a,b] of solids.slice(i+1))
      assert.ok(Math.abs(x-u)>(w+a)/2||Math.abs(z-v)>(d+b)/2);
    if(d<6)assert.ok(Math.hypot(x-tree.x,z-tree.z)>Math.hypot(w,d)/2+.5);
  }
});

test('the strip stays within the lane and the compact return covers the glazed panel',()=>{
  const b=normal.mesh.plain;
  assert.equal(b.ni/3,80);
  let crest=0;
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.slice(i*3,i*3+3);
    assert.ok(Math.abs(x-106.8)<.2&&seg(x,z,...r.p)[0]<r.w/2-.1);
    crest=Math.max(crest,y-W.ground(x,z)-W.roadY(r.c));
  }
  assert.ok(Math.abs(crest-.03)<.0001);
  assert.equal(phone.mesh.plain.ni/3,90);
  assert.ok(normal.triangles<=1860&&phone.triangles<=1870);
});

test('the inlet sits outside the footway and both tapered bins show their labels at the turn',()=>{
  for(const {mesh} of [normal,phone]){
    const {kerb,metal}=mesh;
    assert.equal(kerb.nv,4);
    for(let i=0;i<4;i++){
      const [x,y,z]=kerb.P.subarray(3*i,3*i+3);
      assert.ok(x>112.55&&x<113.15&&z>440.6&&z<441.47);
      assert.ok(Math.abs(y-W.ground(x,z)-W.roadY(5)-.011)<.001);
      assert.equal(kerb.C[i*4+3],2);
    }
    let faces=0;
    for(let i=0;i<metal.nv;i++){
      const [x,y,z]=metal.P.subarray(i*3,i*3+3);
      if(Math.abs(x-109.935)>.27||Math.abs(z-440.2)>.62)continue;
      for(const centre of [440.527,439.869]){
        const h=y-W.ground(109.935,centre);
        if(Math.abs(h-.612)<.001){
          const offset=centre===440.527?z-centre:x-109.935;
          assert.ok(Math.abs(offset-.224-.06*h)<.001);
          faces++;break;
        }
      }
    }
    assert.equal(faces,4);
  }
});

test('the return hedge steps up beside the corner beneath the sloped canopy',()=>{
  for(const {mesh,triangles} of [normal,phone]){
    const {metal,hedge}=mesh;
    let low=0,high=0,rails=0;
    for(let i=0;i<hedge.nv;i++){
      const [x,y,z]=hedge.P.subarray(i*3,i*3+3);
      if(x>109)continue;
      assert.ok(x>=105.48&&x<=108.25&&z>440&&z<440.5);
      assert.ok(seg(x,z,...r.p)[0]>r.w/2+2.1);
      const h=y-W.ground(x,z);
      if(x<107.5)low=Math.max(h,low);
      if(x>107.52)high=Math.max(h,high);
    }
    assert.ok(low>.57&&low<.65&&high>1.41&&high<1.49);
    for(let i=0;i<metal.nv;i++){
      const [x,y,z]=metal.P.subarray(i*3,i*3+3);
      if(x>108.59||z<438.33||z>440.09)continue;
      const gap=y-W.ground(108.48,439.94)-3.41-.052*(439.21-z);
      if(Math.abs(gap+.018)<.001)rails++;
    }
    assert.equal(rails,8);
    assert.ok(triangles<=1564);
  }
});

test('the step-through has a rear rack and two guards clear of both graded tyres',()=>{
  for(const {mesh:{metal},boxes,triangles} of [normal,phone]){
    const X=109.109,Z=438.51;
    assert.ok(triangles<=1444);
    assert.ok(boxes.some(([,x,,z,w,h,d])=>x<X&&Math.abs(z-Z+.595)<.001&&
      w===.423&&h===.031&&d===.153));
    for(const hub of [Z-.563,Z+.563]){
      let contacts=0,guards=0;
      for(let i=0;i<metal.nv;i++){
        const [x,y,z]=metal.P.subarray(3*i,3*i+3);
        if(Math.abs(x-X)>.16)continue;
        const height=y-W.ground(X,z);
        const r=Math.hypot(z-hub,height-.329);
        if(Math.abs(r-.329)<.0001&&Math.abs(height)<.0001)contacts++;
        if(Math.abs(r-.342)>.0001)continue;
        assert.ok(height>.45);
        assert.ok(Math.abs(Math.abs(x-X+.01+.124*height)-.034)<.0001);
        guards++;
      }
      assert.ok(contacts>0);
      assert.equal(guards,24);
    }
  }
});
