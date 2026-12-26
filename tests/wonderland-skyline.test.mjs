import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import {Triangle,Vector3} from '../lib/three.module.min.js';
import {lin,rng,pts} from '../world.js';
import {schoolFace,wonderlandSkyline} from '../wonderland-skyline.js';
import {shoppingCentre} from '../architecture.js';

const surfaces=[];
for(let id=926;id<=949;id++){
  const p=pts(data.buildings[id][4]);
  p.forEach((a,i)=>{
    const b=p[(i+1)%p.length];
    if(schoolFace(id,i,a,b))surfaces.push([id,i,a,b]);
  });
}

test('only the four identified south faces take the screened roof profile',()=>{
  assert.deepEqual(surfaces.map(([id,i])=>[data.buildings[id][3],i]),
    [['22座',3],['21座',0],['23座',1],['20座',0]]);
  for(const [id,i,a,b] of surfaces){
    assert.ok(b[0]>a[0]&&Math.abs(b[1]-a[1])<.5);
    assert.ok(!schoolFace(id,i,b,a));
    assert.ok(!schoolFace(id,i,a,[b[0],b[1]+.1]));
  }
});

test('the lower lobby stays clear and the two tall vents step above each twin block',()=>{
  const base=42.079-shoppingCentre.parapet+shoppingCentre.finish+shoppingCentre.threshold;
  const roof=base+31*3.1+1.4;
  for(const [id,i,a,b] of surfaces){
    const quads=[],seeds=new Set();
    const buf=m=>({quad:(...args)=>quads.push([m,...args])});
    wonderlandSkyline({buf,lin,rng},id,i,a,b,base,3.1,31,1.4);
    const u=b[0]-a[0],v=b[1]-a[1],length=Math.hypot(u,v);
    let tall=0,short=0;
    for(const [m,A,B,C,D,N,uv,col,seed] of quads){
      assert.ok([A,B,C,D,N,uv,col].flat(2).every(Number.isFinite));
      const [a0,b0,c0,d0,n]=[A,B,C,D,N].map(p=>new Vector3(...p));
      for(const t of [new Triangle(a0,b0,c0),new Triangle(a0,c0,d0)]){
        assert.ok(t.getNormal(new Vector3()).dot(n)>0,`reversed ${m} at ${A}`);
      }
      if(m==='glass'){assert.ok(Number.isInteger(seed));seeds.add(seed)}
      for(const [x,y,z] of [A,B,C,D]){
        const d=((z-a[1])*u-(x-a[0])*v)/length;
        const s=((z-a[1])*v+(x-a[0])*u)/length;
        assert.ok(s>=-1e-5&&s<=length+.00001);
        assert.ok(d<1.31&&d>=-3.81);
        assert.ok(y>base+2.9&&y<roof+4.83);
      }
      if(m==='foyer'&&C[1]>roof+4)tall++;
      if(m==='foyer'&&C[1]>roof&&C[1]<roof+4)short++;
    }
    assert.equal(tall,id===938?1:2);
    assert.equal(short,2*tall);
    assert.ok(seeds.size>=tall*3);
    assert.ok(quads.length<2250);
  }
});
