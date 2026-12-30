import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {northGatePlan,northGate} from '../qingyi-north-gate.js';

W.setData(data);
W.prepRoads();
const {D}=W,boxes=[],cylinders=[],walls=[],mesh=new W.Buf(),paint=[];
northGate({...W,box:(...row)=>boxes.push(row),solid:(...r)=>walls.push(r),
  cyl:(...r)=>cylinders.push(r),buf:m=>m==='white'?{quad:(...r)=>paint.push(r)}:mesh});

test('the diagonal parking space stays clear on approach and during parked-car refresh',()=>{
  assert.ok(D.qiNorthGate);
  assert.equal(northGatePlan(D),D);
  const source={...data,qiTenth:true};
  const result=northGatePlan(source);
  for(const key of ['bays','items']){
    const stale=([x,z])=>x===-3127&&z===-5810;
    assert.ok(data[key].some(stale));
    assert.ok(!D[key].some(stale));
    assert.equal(data[key].length-result[key].length,key==='bays'?1:4);
  }
  const foreign={...source,roads:[]};
  assert.equal(northGatePlan(foreign),foreign);
  northGate({D,roads:[]});
});

test('both folded leaves and the kiosk clear the full width of 青怡路',()=>{
  assert.equal(walls.length,9);
  for(const [x,z,w,d] of walls){
    assert.ok(x+w/2< -318.55||x-w/2> -313);
    // Continuous pedestrian strip past both ends of the shelter.
    assert.ok(z-d/2> -586.65);
  }
  for(const [,x,,z,w,,d] of boxes){
    if(z+d/2>=-587.7&&z-d/2<=-578)assert.ok(x+w/2< -318.55||x-w/2> -313);
  }
  for(const [,x,y,z,r] of cylinders){
    if(y-W.ground(x,z)<2)assert.ok(x+r< -318.55);
  }
});

test('the shelter and painted crossing sit east of the opening and reuse local batches',()=>{
  assert.equal(paint.length,8);
  for(const stripe of paint){
    for(const [x,y,z] of stripe.slice(0,4)){
      assert.ok(x> -313&&x< -308&&Math.abs(z+591.5)<3.7);
      assert.ok(Math.abs(z+591.5)>.12);
      assert.ok(Math.abs(y-W.ground(x,z)-W.roadY(5)-.024)<1e-6);
    }
  }
  const triangles=12*boxes.length+mesh.ni/3+2*paint.length+
    cylinders.reduce((n,row)=>n+4*row[7],0);
  assert.ok(triangles<2600,triangles);
});

test('the bench has four slender feet and open slats between two rails',()=>{
  assert.equal(boxes.filter(([,,,z,w,h,d])=>Math.abs(z+586.05)<.4&&w===.047&&h===.72&&d===.047).length,4);
  assert.equal(boxes.filter(([,,,z,w])=>Math.abs(z+585.744)<.001&&w===2.018).length,2);
  let vertices=0;
  for(let i=0;i<mesh.nv*3;i+=3){
    if(Math.abs(mesh.P[i]+305.87)<1&&Math.abs(mesh.P[i+2]+585.744)<.001)vertices++;
  }
  assert.equal(vertices,23*8);
});
