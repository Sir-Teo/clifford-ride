import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {academyWall} from '../academy-site.js';
import {makeDormFacades,dormBlocked,dormLift} from '../academy-dorms.js';

W.setData(data);
W.prepRoads();
function build(academy){
  const [,floors,,,ring]=W.D.buildings[academy],p=W.pts(ring);
  const lo=Math.max(...p.map(q=>W.ground(...q)))+.25,top=lo+floors*3.6+1;
  const cells={},posts=[],boxes=[];
  makeDormFacades({
    ground:W.ground,lin:W.lin,buf:m=>cells[m]??=new W.Buf(),
    box(m,x,y,z,w,h,d){
      assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
      boxes.push({x,y,z,w,h,d});
    },
    solid:(x,z,w,d)=>posts.push({x,z,w,d})
  },{p,lo,top,floors,academy});
  return {p,lo,top,floors,cells,posts,boxes};
}
const sw=build(766),se=build(765);

test('dorm windows sit outside the source walls and each fold faces outward',()=>{
  let triangles=0;
  for(const [id,{cells,lo,top,p,boxes}] of [[766,sw],[765,se]]){
    assert.ok(p.every((a,i)=>academyWall(id,a,p[(i+1)%p.length])));
    triangles+=boxes.length*12;
    for(const [m,{P,N,I,ni}] of Object.entries(cells)){
      triangles+=ni/3;
      for(let i=0;i<ni;i+=3){
        const [a,b,c]=I.subarray(i,i+3),pt=k=>new Vector3().fromArray(P,k*3);
        const v=pt(a),n=pt(b).sub(v).cross(pt(c).sub(v));
        assert.ok(n.length()>1e-6&&n.normalize().dot(new Vector3().fromArray(N,a*4))>125);
        if(m==='foyer'&&v.y>=lo+4&&v.y<top)assert.ok(!W.inside(p,v.x,v.z));
      }
    }
  }
  assert.ok(triangles<14500);
});

test('campus porticos have three step nosings, solid posts and room to enter',()=>{
  for(const [{posts,boxes},x,z] of [[sw,308.97,42.5],[se,342.28,46]]){
    assert.equal(posts.length,4);
    for(const post of posts){
      assert.ok(Math.abs(post.x-x)<.06);
      assert.ok(Math.abs(post.z-z)-post.w/2>1.67);
      assert.ok(dormBlocked({...post,k:0}));
    }
    const steps=boxes.filter(b=>b.w===3.86).sort((a,b)=>a.y-b.y);
    assert.equal(steps.length,3);
    assert.ok(steps.every(b=>Math.abs(b.z-z)<.05));
    for(let i=1;i<3;i++){
      const a=steps[i-1],b=steps[i];
      assert.ok(Math.abs(b.x-a.x)<a.d&&b.y-a.y>.08&&b.y-a.y<.25);
    }
  }
  assert.ok(!dormBlocked({x:322,z:38,k:0}));
  assert.ok(!dormBlocked({x:250,z:42,k:0}));
  assert.doesNotThrow(()=>makeDormFacades({}, {academy:767}));
});

test('bike heights match the two landings and all six treads, including on a slope',()=>{
  for(const {boxes} of [sw,se]){
    const floors=boxes.filter(b=>b.w===3.86||b.w===7.74);
    assert.equal(floors.length,4);
    for(const {x,y,z,h,w} of floors){
      const lift=dormLift(x,z,W.ground);
      assert.ok(Math.abs(W.ground(x,z)+lift-(y+h))<1e-6);
      assert.equal(dormLift(x,z+w/2+.06,W.ground),0);
    }
  }
  const slope=(x,z)=>30+.02*x+.01*z;
  for(const [x,z] of [[342.8,44],[344.9,47]]){
    assert.ok(Math.abs(slope(x,z)+dormLift(x,z,slope)-slope(341.03,46)-.343)<1e-6);
  }
  for(const [x,z] of [[304.4,42.5],[310.4,42.5],[340.9,46],[345.99,46]]){
    assert.equal(dormLift(x,z,W.ground),0);
  }
});

test('five repeated banks of paired condensers and two separate pointed canopies',()=>{
  assert.deepEqual([sw.floors,se.floors],[6,5]);
  const units=sw.boxes.filter(b=>b.w===.984);
  assert.equal(units.length,40);
  const heights=new Set(units.map(b=>b.y));
  assert.equal(heights.size,5);
  for(const y of heights)assert.equal(units.filter(b=>b.y===y).length,8);
  const {P,nv}=se.cells.metal;
  const xs=Array.from({length:nv},(_,k)=>P[3*k]);
  assert.ok(xs.some(x=>x>364&&x<365)&&xs.some(x=>x>372&&x<373));
  assert.ok(xs.every(x=>x<365||x>372));
});
