import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin} from '../world.js';
import {gardenGate} from '../garden-gate.js';

function build(dx,dz){
  const x=89,z=-201,boxes=[],walls=[],cells={},night=[],mats={};
  const buf=m=>cells[m]??=new Buf();
  const box=(m,X,Y,Z,w,h,d,c,yaw)=>{
    assert.ok(w>0&&h>0&&d>0&&[X,Y,Z,yaw].every(Number.isFinite));
    boxes.push({m,u:(X-x)*dx+(Z-z)*dz,v:(Z-z)*dx-(X-x)*dz,w,h,d});
  };
  gardenGate({x,z,dx,dz,ground:()=>10,box,buf,lin,night,mats,walls});
  return {boxes,walls,cells,night,mats};
}

test('paired piers enclose a 3.4 m run and the washbasin is on the positive courtyard pier',()=>{
  for(const [dx,dz] of [[1,0],[.6,.8],[-1,0],[0,-1]]){
    const {boxes,walls,cells}=build(dx,dz);
    const posts=boxes.filter(b=>b.w===.46);
    assert.equal(posts.length,2);
    assert.ok(Math.abs(posts[1].u-posts[0].u-.47-3.4)<1e-5);
    assert.equal(boxes.filter(b=>b.w===.026).length,14);
    const [a,b,c,d]=walls[0];
    assert.ok(Math.abs(Math.hypot(c-a,d-b)-4.34)<1e-5);
    const bowl=cells.white;
    for(let i=0;i<bowl.nv;i++){
      const X=bowl.P[3*i]-89,Z=bowl.P[3*i+2]+201;
      assert.ok(X*dx+Z*dz>1.68&&Z*dx-X*dz< -.26);
    }
  }
});

test('ornamental metalwork and lamp glass use indexed batches and a single night control',()=>{
  const {cells,night,mats}=build(.8,-.6);
  assert.deepEqual(night,[[mats.gateGlobe,2.8,0]]);
  assert.equal(mats.gateGlobe.emissiveIntensity,0);
  for(const b of Object.values(cells)){
    assert.ok(b.ni>0&&b.ni%3===0);
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  assert.ok(cells.metal.nv<65536);
});
