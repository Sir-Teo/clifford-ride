import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin} from '../world.js';
import {makeOfficeFountain} from '../office-fountain.js';

const x=698,z=-969,base=31.26;
function sample(yaw,night){
  const parts={},walls=[],mats={};
  const env={night,buf:k=>parts[k]??=new Buf(),lin,mats,solid:(...args)=>walls.push(args)};
  makeOfficeFountain(env,x,z,base,yaw);
  return {parts,walls,mats};
}
const points=b=>Array.from({length:b.nv},(_,i)=>[b.P[3*i]-x,b.P[3*i+1]-base,b.P[3*i+2]-z]);
const near=(a,b,delta=.0001)=>assert.ok(Math.abs(a-b)<=delta,`${a} should be near ${b}`);

test('Office sculpture, central droplets and two raised rings sit inside a 4 m bowl',()=>{
  const {parts,mats}=sample();
  const sculpture=points(parts.officeGilt),pool=points(parts.officeMirror);
  const stone=points(parts.metal);
  near(Math.max(...stone.map(([a,,b])=>Math.hypot(a,b))),4);
  near(Math.max(...sculpture.map(([,h])=>h)),3.86,.02);
  for(const [u,h,v] of pool){
    near(h,.31);
    assert.ok(Math.hypot(u,v)<3.88);
  }
  assert.ok(parts.officeMirror.N[1]>125);
  assert.ok(mats.officeMirror.roughness<mats.officeGilt.roughness);
  for(const r of [1.01,2.38]){
    assert.ok(stone.some(([u,h,v])=>h>.33&&Math.abs(Math.hypot(u,v)-r)<.08));
  }
  for(const h of [.50,.99,1.56]){
    const bead=sculpture.filter(([u,y,v])=>Math.abs(y-h)<.01&&Math.hypot(u,v)<1);
    assert.ok(bead.length);
    assert.ok(bead.every(([u,,v])=>Math.hypot(u,v)<.25));
  }
  const roots=sculpture.filter(([,h])=>h<.28);
  assert.ok(roots.some(([u,,v])=>u>3.3&&Math.abs(v)<.15));
});

test('Positive Y quarter-turn rotates the stem north, keeping every vertex on its original level',()=>{
  const before=sample(),after=sample(Math.PI/2);
  for(const [name,b] of Object.entries(before.parts)){
    const rotated=points(after.parts[name]);
    points(b).forEach(([u,h,v],i)=>{
      const [a,b,d]=rotated[i];
      near(a,v);near(b,h);near(d,-u);
    });
  }
  // A point on the intended collision radius must hit an oriented wall
  // in every direction. Nothing should project beyond the outer coping.
  for(let i=0;i<720;i++){
    const a=Math.PI*i/360;
    const touches=r=>after.walls.some(([X,Z,w,d,yaw])=>{
      const dx=x+r*Math.cos(a)-X,dz=z+r*Math.sin(a)-Z,c=Math.cos(yaw),s=Math.sin(yaw);
      return Math.abs(c*dx-s*dz)<=w/2&&Math.abs(s*dx+c*dz)<=d/2;
    });
    assert.ok(touches(3.96));
    assert.ok(!touches(4.01));
  }
});

test('Packed fountain geometry has finite normals and no collapsed triangles',()=>{
  let total=0;
  for(const b of Object.values(sample(Math.PI/2).parts)){
    const p=points(b);
    for(let i=0;i<b.nv;i++){
      near(Math.hypot(...b.N.subarray(4*i,4*i+3))/127,1,.01);
      assert.ok(p[i].every(Number.isFinite));
    }
    b.orient();
    for(let i=0;i<b.ni;i+=3){
      const [a,j,k]=Array.from(b.I.subarray(i,i+3),v=>p[v]);
      const [x,y,z]=j.map((q,d)=>q-a[d]),[u,v,w]=k.map((q,d)=>q-a[d]);
      assert.ok(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>1e-8);
    }
    total+=b.ni/3;
  }
  assert.ok(total<10500);
});

test('the fountain fades with the lobby, leaving the daytime finish unchanged',()=>{
  const night=[];
  const {mats}=sample(Math.PI/2,night);
  assert.deepEqual(night.map(([m])=>m),[mats.officeGilt,mats.officeMirror]);
  const keys=new Set();
  for(const [m,power] of night){
    assert.equal(m.emissiveIntensity,0);
    assert.ok(power>0&&power<1);
    keys.add(m.customProgramCacheKey());
  }
  assert.equal(keys.size,2);
  assert.ok(night[0][1]>night[1][1]);
});
