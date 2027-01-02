import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {dormWalkLift} from '../dorm-walk.js';
import {dormCourtLift} from '../dorm-court.js';
import {groundStart} from '../campus-grounds.js';
import {hall} from '../school-blue-plan.js';
import {kindergartenLift} from '../school-kindergarten.js';
import {rearWalkLift,rearWalkBlocked,makeRearWalk} from '../school-rear-walk.js';
import {campusLenses} from '../campus-light.js';

W.setData(data);
W.prepRoads();
const walls=[],boxes=[],posts=[],quads=[],shafts=new W.Buf();
const plants=makeRearWalk({
  ground:W.ground,lin:W.lin,solid:(...a)=>walls.push(a),
  box:(...a)=>boxes.push(a),cyl:(...a)=>posts.push(a),
  buf:m=>m==='plain'?shafts:({quad:(...q)=>quads.push([m,...q])})
},{top:45.5});

test('the two coloured paths and both yards tie into the old walk without lawn gaps',()=>{
  assert.equal(rearWalkLift(305.28,-14.56),dormWalkLift(305.28,-14.56,W.ground));
  assert.ok(rearWalkLift(320.96,21.9)&&dormCourtLift(320.96,21.9));
  assert.equal(rearWalkLift(362.45,-32),kindergartenLift(362.45,-32));
  const stop=groundStart('#campus/kindergarten');
  assert.ok(kindergartenLift(stop.x,stop.z));
  const shell=W.pts(W.D.buildings[767][4]);
  for(const path of [
    [[305.28,-14.56],[320.96,-14.56],[320.96,21.9]],
    [[320.96,-1.6],[352,-1.6],[352,-9.4],[362.45,-9.4],[362.45,-32]],
    [[352,-1.6],[352,12],[362.45,12],[362.45,-9.4]]
  ]){
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i];
      for(let j=0;j<=160;j++){
        const x=a+(c-a)*j/160,z=b+(d-b)*j/160;
        assert.ok(rearWalkLift(x,z)&&!W.inside(shell,x,z),String([x,z]));
        assert.ok(rearWalkBlocked({x,z,k:0}));
        assert.ok(walls.every(([u,v,w,h])=>Math.abs(x-u)>w/2+.43||Math.abs(z-v)>h/2+.43));
        assert.ok(plants.every(p=>Math.hypot(p.x-x,p.z-z)>1));
      }
    }
  }
  assert.ok(!rearWalkBlocked({x:311,z:9,k:0}));
  assert.ok(!rearWalkBlocked({x:362,z:9,k:4}));
});

test('the bridge covers only the passage and each lamp has a corresponding baked light',()=>{
  const ceiling=boxes.find(([,x,,z,w,,d])=>x===362.45&&z===-22.3&&w>3.9&&d===11);
  assert.ok(ceiling);
  // The blue court's south gallery covers the first 4.2 m of the old bridge.
  assert.ok(Math.abs(ceiling[3]-ceiling[6]/2-hall.south)<1e-9);
  assert.ok(ceiling[2]-W.ground(362.45,-22.3)>3);
  const lights=campusLenses(W.ground).filter(l=>l.x===362.45);
  assert.equal(lights.length,3);
  for(const {x,z,h} of lights){
    assert.ok(posts.some(([m,X,y,Z])=>m==='white'&&x===X&&Math.abs(z-Z)<.01&&Math.abs(W.ground(x,z)+h-y)<.01));
  }
  const triangles=shafts.ni/3+boxes.length*12+quads.length*2+posts.reduce((n,p)=>n+4*p[7],0);
  assert.ok(triangles<=3368,triangles+' triangles');
});

test('one lower pane tilts out above the sill beside the kindergarten approach',()=>{
  const panes=quads.filter(([m,a])=>m==='metal'&&a[0]>364&&a[2]>-16&&a[2]<-11);
  assert.equal(panes.length,6*4+2);
  const tilted=panes.filter(([,a,b,c])=>a[0]<c[0]);
  assert.equal(tilted.length,2);
  for(const [,a,b,c,d,n] of tilted){
    assert.ok(a[2]<b[2]&&b[2]<-12.57&&a[2]>-13.12);
    assert.ok(a[1]>35.59+.072&&d[1]<36.16);
    assert.ok(a[0]>363.95&&c[0]<364.2&&c[0]-a[0]>.12);
    assert.ok(n[0]<0&&n[1]>0&&Math.abs((c[0]-b[0])*n[0]+(c[1]-b[1])*n[1])<1e-6);
  }
});

test('three open paint pots and two brushes remain on the grass, clear of the chair and tiled path',()=>{
  const pots=quads.filter(([m,[x,y,z]])=>m==='white'&&x>343.23&&x<343.7&&z> -4.05&&z< -3.79);
  const base=W.ground(343,-4.7);
  const rims=pots.filter(([,a,b,c,d,n])=>n[1]===1&&Math.abs(a[1]-base-.097)<1e-5);
  assert.equal(rims.length,3*(8+3));
  assert.equal(pots.filter(([,a,b,c])=>c[1]>base+.3).length,4);
  for(const q of pots)for(const [x,y,z] of q.slice(1,5)){
    assert.ok(Number.isFinite(y)&&y>=W.ground(x,z)-.01);
    assert.equal(rearWalkLift(x,z),0);
    assert.ok(x>342.51+.436/2);
  }
});

test('the lawn easels carry overlapping sheets and an open spring clip on each board',()=>{
  const base=W.ground(343,-4.7);
  for(const [x,z,r] of [[342.43,-4.87,-.35],[343.97,-4.47,-.57]]){
    const faces=quads.filter(([m])=>m==='white').map(q=>q.slice(1,5).map(([X,Y,Z])=>
      [(X-x)*Math.cos(r)-(Z-z)*Math.sin(r),Y-base,(X-x)*Math.sin(r)+(Z-z)*Math.cos(r)]));
    const plane=d=>faces.filter(f=>f.every(([u,h,t])=>Math.abs(t-d)<1e-5&&Math.abs(u)<.62));
    const lower=plane(.074),upper=plane(.081);
    assert.equal(lower.length,1);
    assert.equal(upper.length,1);
    assert.ok(lower[0][2][1]>upper[0][1][1]);
    const rim=plane(.1).filter(f=>f.every(([,h])=>h>1.36));
    assert.equal(rim.length,6);
    for(const [u,h] of rim.flat())assert.ok(Math.hypot(u,h-1.404)>.016);
  }
});

test('ten open shafts meet the shaded walk and trailing leaves start on its north beam',()=>{
  const y=W.ground(340.4,-1.6);
  assert.equal(shafts.ni/3,10*9*2);
  assert.equal(shafts.nv,200);
  for(let i=0;i<shafts.nv;i+=20){
    const [x,h,z]=shafts.P.subarray(3*i,3*i+3);
    assert.ok(Math.abs(h-y-.136)<.001);
    assert.ok(walls.some(([u,v])=>Math.hypot(x-u,z-.147-v)<.001));
    assert.ok(Math.abs(shafts.P[3*i+4]-y-2.97)<.001);
  }
  const leaves=quads.filter(q=>q[0]==='vergeSprays');
  assert.ok(leaves.length>0);
  // The leaf atlas is front-sided. Buffer orientation must expose
  // one face in each direction from the same four positions.
  const sprays=new W.Buf();
  for(const [, ...args] of leaves)sprays.quad(...args);
  sprays.orient();
  for(let i=0;i<sprays.ni;i+=12){
    const indices=Array.from(sprays.I.slice(i,i+12),k=>k%4);
    const [a,b,c,d,e,f]=indices;
    assert.deepEqual(indices.slice(6),[a,c,b,d,f,e]);
  }
  for(const [,a,b,c,d] of leaves){
    for(const [x,h,z] of [a,b]){
      assert.ok(Math.abs(x-340.4)<9.92&&Math.abs(z+2.96)<.147);
      assert.ok(h>y+2.94&&h<y+3.217);
    }
    for(const [,h,z] of [c,d])assert.ok(h>y+2.35&&h<a[1]&&z> -2.81);
  }
});
