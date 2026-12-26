import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import {Buf,lin,inside} from '../world.js';
import {clubCoping} from '../club-coping.js';
import {lagoon,upperWalk,lowerWalk,gardenDeck} from '../club-water.js';
import {garden} from '../club-pool.js';

const panels={},boxes=[],poles=[];
clubCoping({buf:m=>panels[m]??=new Buf(),lin,
  box:(...p)=>boxes.push(p),cyl:(...p)=>poles.push(p)});
const bushes=garden({box(){},cyl(){},sign(){}});

test('the two ladders enter water from the deck and clear the planter edges',()=>{
  assert.equal(poles.length,4);
  assert.equal(boxes.filter(([,x,y,z])=>inside(lagoon,x,z)&&y<33.26).length,4);
  for(const [,x,y,z] of poles)assert.ok(!inside(lagoon,x,z)&&Math.abs(y-33.28)<.01);
  for(const [m,b] of Object.entries(panels)){
    for(let j=0;j<b.nv;j++){
      const [x,y,z]=b.P.subarray(j*3,j*3+3);
      assert.ok(inside(gardenDeck,x,z)&&!inside(upperWalk,x,z)&&!inside(lowerWalk,x,z));
      if(m==='white')assert.ok(!inside(lagoon,x,z));
      if(y<33.17)assert.ok(inside(lagoon,x,z));
      for(const p of bushes)assert.ok(Math.hypot(p.x-x,p.z-z)>.54,`near ${p.x}, ${p.z}`);
    }
  }
});

test('the ring and rails have smooth, supported cross sections in the existing batches',()=>{
  assert.deepEqual(Object.keys(panels).sort(),['metal','white']);
  let triangles=boxes.length*12+poles.length*40;
  for(const b of Object.values(panels)){
    b.orient();
    triangles+=b.ni/3;
    const point=i=>new Vector3().fromArray(b.P,3*i);
    const normal=i=>new Vector3().fromArray(b.N,4*i).multiplyScalar(1/127);
    for(let i=0;i<b.ni;i+=3){
      const [a,c,d]=b.I.subarray(i,i+3);
      const n=point(c).sub(point(a)).cross(point(d).sub(point(a)));
      assert.ok(n.length()>1e-6);
      n.normalize();
      for(const k of [a,c,d])assert.ok(n.dot(normal(k))>.55);
    }
  }
  assert.ok(triangles<4000);
});
