import test from 'node:test';
import assert from 'node:assert/strict';
import {rng} from '../world.js';
import {plantBend,bendGardens} from '../school-bend.js';

test('low hedges follow the athletics deck and keep all four planter ends clear of the paths',()=>{
  const deck=27.57,leaves=[];
  let triangles=0;
  plantBend({rng,mats:{hedge:true,academyVine:true},box(){triangles+=12},
    buf:m=>({quad(a,b,c,d,n){
      triangles+=2;
      if(a[1]<deck+2)leaves.push({m,p:[a,b,c,d],n});
    }})},deck);
  assert.ok(triangles<=6800,String(triangles));
  const beds=bendGardens.flatMap(g=>g.beds);
  for(const {p} of leaves){
    // Include the transparent margins of the trailing leaf panels.
    assert.ok(beds.some(b=>p.every(([x])=>Math.abs(x-b.x)<b.w/2)));
  }
  for(const {x,z,w,d} of beds){
    const within=leaves.filter(({p})=>Math.abs(p[0][0]-x)<w/2);
    const tops=within.filter(({n})=>n[1]===1);
    let edge=x-w/2+.09;
    for(const {p:[a,b,c]} of tops){
      assert.ok(Math.abs(edge-a[0])<1e-6);
      assert.ok(b[0]>a[0]&&a[1]>deck+.76&&a[1]<deck+.94,String(a[1]-deck));
      assert.ok(Math.abs(a[2]-z)<d/2&&Math.abs(c[2]-z)<d/2);
      edge=b[0];
    }
    assert.ok(Math.abs(edge-(x+w/2-.09))<1e-6);
    assert.ok(within.some(q=>q.m==='academyVine'&&q.p[2][1]>deck+1));
  }
});
