import test from 'node:test';
import assert from 'node:assert/strict';
import {facade} from '../wonderland-south.js';
import {foodShops} from '../wonderland-food.js';

test('both Wuu’s cases have a rounded opening above the samples, with less geometry than boxed samples',()=>{
  const boxes=[],faces=[],solids=[];
  const env={ground:()=>0,lin:c=>c,plants:[],SHOPS:[],sign(){},
    solid:(...args)=>solids.push(args),box:(...args)=>boxes.push(args),
    buf:()=>({quad:(...args)=>faces.push(args)})};
  foodShops(facade(env,0,0,0,0),env);
  for(const x of [326.85,329.92]){
    const local=faces.filter(([a,b])=>Math.abs((a[0]+b[0])/2-x)<.64&&a[2]>1.915&&a[2]<2);
    const arch=local.filter(q=>q.at(-1)==='#533526');
    assert.equal(arch.length,4);
    for(const [i,[a,b,c,d,n]] of arch.entries()){
      assert.deepEqual(n,[0,0,1]);
      assert.ok(a[0]<b[0]&&d[0]<c[0]&&a[1]<d[1]);
      if(!i)continue;
      const [, ,prevR,prevL]=arch[i-1];
      assert.ok(a[0]<d[0]&&b[0]>c[0]);
      assert.ok(Math.hypot(...a.map((v,j)=>v-prevL[j]))<1e-6);
      assert.ok(Math.hypot(...b.map((v,j)=>v-prevR[j]))<1e-6);
    }
    const bowls=local.filter(q=>q.at(-1)==='#f8e1b9');
    assert.equal(bowls.length,13);
    const blocks=boxes.filter(([,u,y])=>Math.abs(u-x)<.64&&y<2.5);
    const shelves=blocks.filter(b=>b[7]==='#c88d5b');
    assert.equal(shelves.length,3);
    for(const [a,b,c,d] of bowls){
      assert.ok(d[0]>x-.54&&c[0]<x+.54);
      assert.ok(shelves.some(s=>Math.abs(a[1]-s[2]-s[5])<1e-6));
    }
    assert.ok(blocks.length*12+local.length*2<14*12);
    assert.ok(solids.some(([u,z,w,d])=>u===x&&z===1.28&&w===1.27&&d===1.27));
  }
});
