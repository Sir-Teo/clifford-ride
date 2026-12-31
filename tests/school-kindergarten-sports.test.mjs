import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import {sportsToys} from '../school-kindergarten-sports.js';

const faces=[],boxes=[];
let triangles=0;
sportsToys({
  ground:()=>0,solid(){},lin:c=>c,
  box(...p){boxes.push(p);triangles+=12},
  cyl(m,x,y,z,r,h,c,n){triangles+=4*n},
  buf:()=>({quad(...p){faces.push(p);triangles+=2}})
},0);

test('the hopper and both basketballs have outward triangles through both poles',()=>{
  const points=faces.filter(([a])=>a[0]>354);
  assert.equal(points.length,(12+8+8)*3+2*16);
  for(const [a,b,c,d,n] of points){
    const edge=p=>new Vector3().fromArray(p).sub(new Vector3().fromArray(a));
    for(const [u,v] of [[b,c],[c,d]]){
      assert.ok(edge(u).cross(edge(v)).dot(new Vector3(...n))>1e-8);
    }
  }
  assert.ok(triangles<750);
});

test('the tricycle fork joins the centre bar and both grips rise inside the wheel footprint',()=>{
  const centre=boxes.find(([,,,,w])=>w===.132);
  const arms=boxes.filter(([,,,,,,,col,,,angle])=>col==='#ffc215'&&angle);
  assert.equal(arms.length,2);
  for(const [,x,y,z,w,h,,,,,angle] of arms){
    const side=Math.sign(angle);
    const grip=boxes.find(([,X,,Z,W])=>W===.078&&Z===z&&(X-x)*side>0);
    for(const [sign,target] of [[-1,centre],[1,grip]]){
      const X=x+sign*side*w/2*Math.cos(angle),Y=y+h/2+sign*side*w/2*Math.sin(angle);
      assert.ok(Math.abs(X-target[1])<target[4]/2&&Y>target[2]&&Y<target[2]+target[5]);
    }
    assert.ok(Math.abs(grip[1]-centre[1])+grip[4]/2<.23);
  }
});
