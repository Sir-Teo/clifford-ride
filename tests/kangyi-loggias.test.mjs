import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,rng} from '../world.js';
import {walkupPlan} from '../diewu-elevation.js';
import {kangyiLoggias} from '../kangyi-loggias.js';

const facade=(length,bi,door)=>{
  const a=[length/2,0],b=[-length/2,0];
  const plan=walkupPlan([a,b,[b[0],15],[a[0],15]],{side:'south'},{edge:0,bay:door})[0];
  const mesh={},buf=name=>mesh[name]??=new Buf();
  kangyiLoggias(plan,{a,b,bi,Q:buf('wall'),buf,hi:0,top:18.6,trim:[1,1,1],
    tint:[.85,.86,.82],cx:0,cz:7.5,rng},0);
  return {mesh,plan};
};

for(const [bi,length,bay] of [[993,18.301,2],[996,22.60,3]]){
  test('paired Kangyi loggias stay clear of the recess on plan '+bi,()=>{
    const {plan,mesh}=facade(length,bi,bay);
    assert.ok(plan.kangyiCentre);
    assert.deepEqual(plan.cells.slice(bay-1,bay+2),['loggia','stair','loggia']);
    const w=length/plan.cells.length;
    for(const b of Object.values(mesh)){
      b.orient();
      for(let i=0;i<b.nv;i++){
        const x=Math.abs(b.P[3*i]);
        assert.ok(x>=w/2-1e-4&&x<=1.5*w+1e-4);
        assert.ok(Number.isFinite(b.P[3*i+1])&&Number.isFinite(b.P[3*i+2]));
      }
      for(let i=0;i<b.ni;i+=3){
        const [a,b1,c]=b.I.subarray(i,i+3);
        const edge=j=>[0,1,2].map(k=>b.P[3*j+k]-b.P[3*a+k]);
        const [x,y,z]=edge(b1),[u,v,w]=edge(c);
        assert.ok(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>1e-6);
      }
    }
    const iron=mesh.walkupIron,levels=new Map();
    for(let i=0;i<iron.nv;i+=4){
      const level=Math.round(iron.P[3*i+1]*1000);
      levels.set(level,(levels.get(level)||0)+1);
    }
    for(let f=1;f<=5;f++)assert.equal(levels.get(f*3100+29),20);
    assert.equal(levels.size,5);
    assert.ok(mesh.dquPane.nv>=12*4);
  });
}

test('fittings are stable and vary by household',()=>{
  let plants=0,clothes=0,glazed=0;
  for(let i=980;i<1002;i++){
    const a=facade(22.60,i,3).mesh,b=facade(22.60,i,3).mesh;
    if(a.dquFoliage)plants++;
    if(a.cloth)clothes++;
    if(a.dquPane.nv>48)glazed++;
    for(const [key,v] of Object.entries(a)){
      assert.deepEqual(v.P,b[key].P);
      assert.deepEqual(v.U,b[key].U);
      assert.deepEqual(v.C,b[key].C);
    }
  }
  assert.ok(plants&&clothes&&glazed);
});
