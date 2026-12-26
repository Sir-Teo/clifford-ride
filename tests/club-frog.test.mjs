import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import {clubFrog} from '../club-frog.js';
import {Buf,lin} from '../world.js';

const b=new Buf(),mats={},keys=new Set();
const build=()=>clubFrog({buf:k=>{keys.add(k);return b},lin,mats});
build();
const p=i=>new Vector3().fromArray(b.P,i*3);
const normal=i=>new Vector3().fromArray(b.N,i*4).multiplyScalar(1/127);

test('the southward leap stays above the canopy with both hind feet planted',()=>{
  let low=Infinity,high=-Infinity,near=0,far=0;
  const contacts=[new Set(),new Set()];
  for(let i=0;i<b.nv;i++){
    const {x,y,z}=p(i);
    assert.ok(x>761&&x<767&&z> -836&&z< -823);
    low=Math.min(low,y);
    high=Math.max(high,y);
    if(y<42.801)contacts[+(x>764)].add(Math.round(z*10));
    // High eyes and raised hips lie ahead of the two splayed feet.
    if(z> -826.65&&y>47.3)x>764?near++:far++;
  }
  assert.ok(low>=42.798&&high>47.48&&high<47.55);
  assert.deepEqual(contacts.map(s=>s.size),[5,2]);
  assert.ok(near>5&&far>5);
});

test('the painted shell, bent limbs and webbing use one batch with no inverted triangles',()=>{
  assert.deepEqual([...keys],['clubFrog']);
  assert.ok(mats.clubFrog.clearcoat>.65&&mats.clubFrog.roughness<.5);
  assert.ok(b.ni/3<10000);
  for(let i=0;i<b.ni;i+=3){
    const [a,c,d]=b.I.subarray(i,i+3);
    const n=p(c).sub(p(a)).cross(p(d).sub(p(a)));
    assert.ok(n.length()>1e-5);
    n.normalize();
    for(const k of [a,c,d])assert.ok(normal(k).dot(n)>.28);
  }
});
