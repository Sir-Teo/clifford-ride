import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {dormWalkLift} from '../dorm-walk.js';
import {dormCourtLift} from '../dorm-court.js';
import {groundStart} from '../campus-grounds.js';
import {kindergartenLift} from '../school-kindergarten.js';
import {rearWalkLift,rearWalkBlocked,makeRearWalk} from '../school-rear-walk.js';
import {campusLenses} from '../campus-light.js';

W.setData(data);
W.prepRoads();
const walls=[],boxes=[],posts=[],quads=[];
const plants=makeRearWalk({
  ground:W.ground,lin:W.lin,solid:(...a)=>walls.push(a),
  box:(...a)=>boxes.push(a),cyl:(...a)=>posts.push(a),
  buf:m=>({quad:(...q)=>quads.push([m,...q])})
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
  const ceiling=boxes.find(([,x,,z,w,,d])=>x===362.45&&z===-24.4&&w>3.9&&d===15.2);
  assert.ok(ceiling);
  assert.equal(ceiling[3]-ceiling[6]/2,-32);
  assert.ok(ceiling[2]-W.ground(362.45,-24.4)>3);
  const lights=campusLenses(W.ground).filter(l=>l.x===362.45);
  assert.equal(lights.length,3);
  for(const {x,z,h} of lights){
    assert.ok(posts.some(([m,X,y,Z])=>m==='white'&&x===X&&Math.abs(z-Z)<.01&&Math.abs(W.ground(x,z)+h-y)<.01));
  }
  const triangles=boxes.length*12+quads.length*2+posts.reduce((n,p)=>n+4*p[7],0);
  assert.ok(triangles<3600,triangles+' triangles');
});
