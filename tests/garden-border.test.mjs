import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,rng} from '../world.js';
import {gardenBorder} from '../garden-frontages.js';

const ground=(x,z)=>26+.07*x-.01*z;
function generate(){
  const cells={hedge:new Buf(),gardenLeaf:new Buf()};
  gardenBorder({ground,rng,buf:m=>cells[m]},217,-519,3.4,1.28,.99);
  return cells;
}

test('the texture follows the full length of the five hedge faces without diagonal stretch or seams',()=>{
  const {hedge:b}=generate();
  const v=i=>b.U.subarray(i*2,i*2+2);
  let faces=0;
  for(let i=0;i<b.nv;i+=4){
    if(b.N[i*4])continue; // the two ends have separate flat projections
    const k=faces%5;
    const length=Math.hypot(b.P[i*3+4]-b.P[i*3+1],b.P[i*3+5]-b.P[i*3+2]);
    assert.ok(Math.abs(v(i+1)[1]-v(i)[1]-length*1.25)<.0001);
    if(k){
      assert.deepEqual(v(i),v(i-3));
      assert.deepEqual(v(i+3),v(i-2));
    }
    faces++;
  }
  assert.equal(faces,5*Math.ceil(3.4/.17));
});

test('fresh growth stays above the coping and within the narrow planted strip',()=>{
  const {gardenLeaf:b}=generate();
  assert.ok(b.nv>2000&&b.ni/3<=1800);
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(i*3,i*3+3);
    assert.ok(Math.abs(z+519)<.38&&Math.abs(x-217)<1.79);
    const h=y-ground(x,z);
    assert.ok(h>.94&&h<1.42,h);
  }
  assert.deepEqual(b.P,generate().gardenLeaf.P);
});
