import test from 'node:test';
import assert from 'node:assert/strict';
import {fitCqu,cquSites,cquPoint} from '../cqu-site.js';
import {terraceHatch} from '../cqu-roofs.js';
import {cquBlock} from '../cqu-block.js';
import {rng,lin} from '../world.js';

test('C区 terrace margins meet the centre with continuous UVs and the hatch rims face out and up',()=>{
  let total=0;
  for(const s of fitCqu(cquSites,()=>0)){
    if(s.pitched)continue;
    const [x,z]=cquPoint(s,0,terraceHatch(s));
    const corners=new Map();
    let area=0,sides=0,bevels=0,slabs=0;
    const buf=m=>({quad(a,b,c,d,n,uv){
      const p=[a,b,c,d];
      if(m==='lane'&&Math.abs(a[1]-s.base-9.36)<1e-6){
        assert.ok(n[1]>.999);
        slabs++;
        for(const [i,[u,,v]] of p.entries()){
          const key=u+','+v,[U,,V]=p[(i+1)%4];
          if(corners.has(key))assert.deepEqual(uv[i],corners.get(key));
          corners.set(key,uv[i]);
          area+=((v-z)*(U-x)-(u-x)*(V-z))/2;
        }
      }
      if(m!=='metal'||!p.every(([u,y,v])=>Math.abs(u-x)<.62&&Math.abs(v-z)<.62&&y>s.base+9.36))return;
      if(Math.abs(n[1])<1e-6){
        sides++;
        assert.ok((a[0]-x)*n[0]+(a[2]-z)*n[2]>0);
      }else if(n[1]<.999){
        bevels++;
        assert.ok(n[1]>0);
      }
    }});
    cquBlock({mats:{bquTile:{}},buf,box(){},rng,lin,fits:[]},s);
    assert.deepEqual([slabs,corners.size,sides,bevels],[5,8,4,4]);
    assert.ok(Math.abs(area-s.width*10.86)<.0001);
    total++;
  }
  assert.equal(total,498);
});
