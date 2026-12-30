import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import D from '../data/world.json' with {type:'json'};
import {breezeAnnex} from '../breeze-annex.js';
import {breezeBlocked} from '../breeze-pools.js';
import {cornerLift} from '../breeze-junction.js';
import {amenityRoofs,amenityRings,breezeAnnexSite} from '../estate-annexes.js';

W.setData(D); W.prepRoads();

test('the roof on the bend of road 14 fits outside the playing fields and has one matching solid in both plans',()=>{
  let tris=0;
  const walls=[];
  const [x,z,w,d]=breezeAnnexSite;
  const roof=amenityRoofs(W).find(t=>Math.abs(t.p[0][0]-x+w/2)<.01);
  assert.ok(roof&&amenityRings(W).some(r=>JSON.stringify(r)===JSON.stringify(roof.p)));
  assert.equal(roof.top,W.ground(x,z)+7.38);
  assert.ok(!amenityRings({D:{}}).length);
  breezeAnnex({ground:W.ground,lin:W.lin,solid:(...a)=>walls.push(a),
    box(m,u,y,v,a,h,b){
      assert.ok(y+h<=roof.top+.001);
      assert.ok(v-b/2>222&&W.roadGap(u-a/2,v+b/2)>2.1);
      tris+=12;
    },buf:()=>({quad(...p){
      for(const [u,y,v] of p.slice(0,4)){
        assert.ok(Math.abs(y-W.ground(u,v)-cornerLift(u,v))<1e-6);
        assert.ok(W.roadGap(u,v)>2&&breezeBlocked({x:u,z:v,k:2}));
      }
      for(const i of [1,2]){
        const [u,y,v]=p[0].map((a,j)=>(a+p[i][j]+p[i+1][j])/3);
        assert.ok(Math.abs(y-W.ground(u,v)-cornerLift(u,v))<1e-6);
      }
      tris+=2;
    }})});
  assert.deepEqual(walls,[[x,z,w,d]]);
  assert.ok(tris<=700,tris);
});

test('apron follows the bend to the sidewalk and yields to the Yuxiu grounds',()=>{
  for(let x=-970;x<=-947.4;x+=.1){
    let z=x<=-962.7?224:241;
    while(cornerLift(x,z))z+=.01;
    assert.ok(z>239&&z<259&&Math.abs(W.roadGap(x,z)-2.1)<.06);
    assert.ok(Math.abs(cornerLift(x,z-.01)-W.roadY(5)-.11)<.04);
  }
  for(let x=-970;x< -944;x++){
    assert.equal(cornerLift(x,222),0);
    assert.equal(breezeBlocked({x,z:221,k:0}),false);
    assert.equal(breezeBlocked({x,z:235,k:4}),false);
  }
});
