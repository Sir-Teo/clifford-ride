import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin} from '../world.js';
import {gardenGate} from '../garden-gate.js';

function build(dx,dz){
  const x=89,z=-201,boxes=[],walls=[],cells={},night=[],mats={};
  const buf=m=>cells[m]??=new Buf();
  const box=(m,X,Y,Z,w,h,d,c,yaw)=>{
    assert.ok(w>0&&h>0&&d>0&&[X,Y,Z,yaw].every(Number.isFinite));
    boxes.push({m,y:Y-10,u:(X-x)*dx+(Z-z)*dz,v:(Z-z)*dx-(X-x)*dz,w,h,d});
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
    const finish=cells.white;
    let bowl=0,cabinet=0;
    for(let i=0;i<finish.nv;i++){
      const X=finish.P[3*i]-89,Z=finish.P[3*i+2]+201;
      const u=X*dx+Z*dz,v=Z*dx-X*dz;
      if(v<0){
        assert.ok(u>1.68&&v<-.26);
        bowl++;
      }else{
        assert.ok(u>-2.1&&u<-1.77&&v>.252&&v<.253);
        cabinet++;
      }
    }
    assert.ok(bowl>300);
    assert.equal(cabinet,64);
  }
});

test('street-facing iron relief stays distinct from its darker backing on both leaves',()=>{
  const {metal:b}=build(1,0).cells;
  for(const side of [-1,1]){
    let low=0,high=0,backing=0;
    for(let i=0;i<b.nv;i++){
      const u=side*(b.P[3*i]-89),h=b.P[3*i+1]-10,d=b.P[3*i+2]+201;
      if(u<.33||u>1.54)continue;
      const tone=b.C[4*i]/32768;
      if(Math.abs(d+.014)<.0001&&h<.17){
        assert.ok(tone<.005);
        backing++;
      }
      if(d<.003||h<.53||h>.91)continue;
      if(tone>.12)high++;
      if(tone<.04)low++;
    }
    assert.ok(backing>12&&high>200&&low>200);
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

test('the two opaque gate leaves keep the upper rosette band open from both sides',()=>{
  const b=build(1,0).cells.metal;
  // Find the broad sheet faces, avoiding the little toroidal castings.
  const faces=[];
  for(let i=0;i<b.ni;i+=3){
    const tri=Array.from(b.I.subarray(i,i+3),k=>(
      [b.P[k*3]-89,b.P[k*3+1]-10,b.P[k*3+2]+201]));
    const height=tri.map(p=>p[1]);
    if(Math.max(...height)-Math.min(...height)>.7)faces.push(tri);
  }
  for(const side of [-1,1])for(const x of [.16,.77,1.42]){
    const atX=faces.filter(tri=>tri.some(p=>side*p[0]<x)&&tri.some(p=>side*p[0]>x));
    const upper=1.53+.19*Math.cos(Math.PI*(x-.045)/1.61);
    assert.equal(atX.length,4);
    const depths=new Set();
    for(const tri of atX)for(const [,y,d]of tri){
      assert.ok(y>.13&&y<upper-.14);
      assert.ok(d<0&&d>-.03);
      depths.add(d);
    }
    assert.equal(depths.size,2);
  }
});

test('meter cabinet, mail slot and inside bolt face their intended sides',()=>{
  const {boxes,cells,mats}=build(.6,.8);
  const covers=(u,y,front)=>boxes.some(b=>
    (front?b.v>.23:b.v<-.03)&&Math.abs(b.u-u)<b.w/2&&b.y<y&&y<b.y+b.h);
  assert.ok(covers(-1.935,.75,true));
  assert.ok(covers(2.006,1.005,true));
  assert.ok(covers(1.859,1.393,true));
  assert.ok(covers(.16,1.05,false)&&covers(.355,1.09,false));
  assert.ok(boxes.filter(b=>b.u< -2.17&&b.u> -4.48&&b.h>.8&&b.m==='plain').length>=20);
  assert.ok(cells.gateTile.nv<200&&mats.gateTile.map.generateMipmaps);
});

test('the gilt fan clears the globes and the two pulls stand off the street face',()=>{
  const {metal,gateGlobe}=build(1,0).cells;
  const pulls=new Set();
  let peak=0,globe=0;
  for(let i=0;i<metal.nv;i++){
    if(metal.C[i*4]<3*metal.C[i*4+2])continue;
    const x=metal.P[3*i]-89,y=metal.P[3*i+1]-10,z=metal.P[3*i+2]+201;
    if(Math.abs(x)<.1)peak=Math.max(peak,y);
    if(y>.98&&y<1.1&&z>.1&&Math.abs(x)>.09&&Math.abs(x)<.2)pulls.add(Math.sign(x));
  }
  for(let i=0;i<gateGlobe.nv;i++)globe=Math.max(globe,gateGlobe.P[3*i+1]-10);
  assert.ok(peak>globe+.04&&peak<globe+.15);
  assert.equal(pulls.size,2);
});

test('square lamp caps overhang the band on all sides and the board grain faces out',()=>{
  const {boxes,cells}=build(.8,-.6);
  const caps=boxes.filter(b=>b.w===.666&&b.d===.666);
  assert.equal(caps.length,2);
  for(const cap of caps){
    const band=boxes.find(b=>b.u===cap.u&&b.w===.586);
    assert.ok(band&&Math.abs(band.y+band.h-cap.y)<1e-6);
    assert.ok(Math.abs(cap.y+cap.h-1.597)<1e-6);
  }
  const wood=cells.plain;
  let vertices=0;
  for(let i=0;i<wood.nv;i++){
    if(wood.P[3*i+1]<10.17)continue; // Shared with the sill.
    vertices++;
    assert.ok(.6*wood.N[4*i]+.8*wood.N[4*i+2]>125);
  }
  assert.equal(vertices,(22+15)*4*4);
});
