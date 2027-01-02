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
  assert.equal(points.length,(12+8+8)*3+2*16+2);
  for(const [a,b,c,d,n] of points){
    const edge=p=>new Vector3().fromArray(p).sub(new Vector3().fromArray(a));
    for(const [u,v] of [[b,c],[c,d]]){
      assert.ok(edge(u).cross(edge(v)).dot(new Vector3(...n))>1e-8);
    }
  }
  assert.ok(triangles<=722);
});

test('the pink scooter collar flares from the shaft into the handlebar',()=>{
  const bar=boxes.find(([,,,,w])=>w===.35);
  const collar=faces.filter(([a,,,,,,c])=>c==='#ed438d'&&a[1]>.5);
  assert.equal(collar.length,4);
  const shaft=faces.filter(([,,,,,,c])=>c==='#e0d7ce');
  assert.equal(shaft.length,4);
  for(const [i,[a,b,c,d,n]] of collar.entries()){
    assert.deepEqual(a,shaft[i][3]);
    assert.deepEqual(b,shaft[i][2]);
    assert.ok(c[1]>bar[2]&&c[1]<bar[2]+bar[5]);
    assert.ok(Math.abs(d[0]-bar[1])>Math.abs(a[0]-bar[1])&&Math.abs(d[0]-bar[1])<bar[4]/2);
    const edge=p=>new Vector3(...p).sub(new Vector3(...a));
    assert.ok(edge(b).cross(edge(d)).normalize().dot(new Vector3(...n))>.999);
  }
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

test('the hopper grips start inside the ball and diverge above the two colour patches',()=>{
  const x=353.45+.843,z=-57.504;
  const grips=boxes.filter(([,u,,v])=>Math.abs(u-x)<.2&&Math.abs(v-z)<.01);
  assert.equal(grips.length,2);
  for(const [,u,h,,w,H,,,,,angle] of grips){
    const foot=u+H/2*Math.sin(angle),tip=u-H/2*Math.sin(angle);
    assert.ok(Math.hypot(foot-x,h+H/2*(1-Math.cos(angle))-.222)<.222);
    assert.ok(Math.abs(tip-x)>Math.abs(foot-x)+.02);
    assert.ok(Math.abs(tip-x)+w/2<.215);
  }
  const print=faces.filter(([a,,,,,,c])=>a[0]>354&&(c==='#ffc215'||c==='#ed4233'));
  assert.equal(print.length,2);
  assert.deepEqual(print[0][2],print[1][1]);
  assert.deepEqual(print[0][3],print[1][0]);
  for(const panel of print)for(const [u,h,v] of panel.slice(0,4))
    assert.ok(h>.37&&h<.44&&v>z&&Math.abs(u-x)<.065);
});
