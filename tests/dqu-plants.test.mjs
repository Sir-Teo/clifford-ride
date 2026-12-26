import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,rng} from '../world.js';
import {dquPlants} from '../dqu-plants.js';

function render(seed,w,angle=0){
  const cells={},x=1113,z=-17,dx=Math.cos(angle),dz=Math.sin(angle);
  function point(s,y,d){return [x+s*dx-d*dz,y,z+s*dz+d*dx]}
  const buf=name=>cells[name]??=new Buf();
  dquPlants({s:3,y:7,d:.8,w,point,buf,x,z,dx,dz,rng,seed});
  const [cx,,cz]=point(3,7,.8);
  for(const b of Object.values(cells)){
    b.local=Array.from({length:b.nv},(_,i)=>{
      const u=b.P[3*i]-cx,v=b.P[3*i+2]-cz;
      return [u*dx+v*dz,b.P[3*i+1]-7,v*dx-u*dz];
    });
  }
  return cells;
}

test('balcony pottery fits the coping and shoots stay in the allotted span',()=>{
  let pairs=0;
  for(let seed=0;seed<370;seed++){
    const w=[.65,1,1.05,1.6][seed%4];
    const {white:pots,dquFoliage:leaves}=render(seed,w,seed*.29);
    const feet=pots.local.filter(([,h])=>h===0);
    assert.ok(feet.length===8||feet.length===16);
    if(feet.length===16)pairs++;
    for(const [s,,d] of feet)assert.ok(Math.abs(d)<=.1075&&Math.abs(s)<w/2);
    for(const [s,h,d] of [...pots.local,...leaves.local]){
      assert.ok(Math.abs(s)<=w/2+.0001&&h<=.70&&Number.isFinite(d));
      if(h<0)assert.ok(d>.12);
    }
    assert.ok((pots.ni+leaves.ni)/3<=210);
    assert.ok(leaves.local.some(([,h,d])=>h<.09&&d>.14));
  }
  assert.ok(pairs>80&&pairs<186);
});

test('seeded growth is repeatable and each shoot samples a single texture cell',()=>{
  const a=render(15,.8),b=render(15,.8),c=render(67,.8);
  assert.deepEqual(a,b);
  assert.notDeepEqual(a.dquFoliage.P,c.dquFoliage.P);
  const {U,I,ni,nv,N}=a.dquFoliage;
  for(let i=0;i<ni;i+=3){
    const cells=new Set();
    for(const v of I.slice(i,i+3)){
      assert.ok(v<nv);
      const u=U[2*v],t=U[2*v+1];
      assert.ok(u>0&&u<1&&t>0&&t<1);
      cells.add(Math.floor(u*4)+4*Math.floor(t*2));
      assert.ok(Math.abs(Math.hypot(...N.slice(4*v,4*v+3))-127)<1);
    }
    assert.equal(cells.size,1);
  }
});
