import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {hupanSites,fitHupan} from '../hupan-site.js';
import {poolTone} from '../hupan-basins.js';
import {shadeBounds,poolside} from '../hupan-poolside.js';
import {hupanTrees} from '../hupan-trees.js';

W.setData(data);
W.prepRoads();
const sites=hupanSites.map(s=>fitHupan(s,W.ground));
const east=sites.filter(s=>s.front<0);

test('south of 716 the rectangular pool leaves the north bank free and the next curves north',()=>{
  const [open,blue,mint]=east.slice(6,9);
  assert.equal(open.pool,null);
  assert.equal(blue.pool.p.length,4);
  assert.ok(shadeBounds(blue)[3]<blue.pool.bounds[1]-.5);
  assert.ok(blue.pool.bounds[3]>blue.z+6);
  assert.notEqual(poolTone(blue),poolTone(mint));
  const inside=(x,v)=>W.inside(mint.pool.p,x,mint.z+v);
  assert.ok(inside(203,1)&&!inside(203,-4));
  assert.ok(!inside(217,1)&&inside(217,-4));
});

test('both shades clear the water, crowns and cross path, with the step rail inside the basin',()=>{
  const mesh=new W.Buf(),walls=[];
  let treads=0;
  const rail=[];
  for(const s of sites){
    const w=walls.length,v=mesh.nv;
    poolside({buf:m=>{assert.equal(m,'plain');return mesh},lin:W.lin,walls},s);
    if(s.front>0||![6,7].includes(s.index)){
      assert.equal(mesh.nv,v);
      assert.equal(walls.length,w);
      continue;
    }
    assert.equal(walls.length-w,4);
    const [l,n,r,d]=shadeBounds(s);
    for(const t of hupanTrees([s])){
      const dist=Math.hypot(Math.max(l-t.x,t.x-r,0),Math.max(n-t.z,t.z-d,0));
      assert.ok(dist>[4.35,3.05,.86][t.k]*t.s+.14);
    }
    for(let i=v;i<mesh.nv;i++){
      const [x,y,z]=mesh.P.subarray(3*i,3*i+3);
      const h=y-s.base-s.deck;
      assert.ok(x>s.back+4&&x<s.outer&&Math.abs(z-s.z)<s.pitch/2-.5&&h>-.001&&h<2.8);
      if(s.pool&&W.inside(s.pool.p,x,z)){
        const [a,c]=s.pool.bounds;
        if(z>c+3.95){
          assert.ok(z<c+4.02&&x>a&&x<a+2.9);
          rail.push([x-a,h]);
          continue;
        }
        assert.ok(h>.05&&h<.07);
        treads++;
      }
    }
  }
  assert.equal(treads,28);
  assert.equal(rail.length,12);
  // The deck end intersects both coping heights. The free end crosses
  // the water plane beyond the last painted tread.
  for(const [x,h] of rail){
    if(x<.16)assert.ok(h<.058);
    else if(x<.5)assert.ok(h>.73&&h<.79);
    else assert.ok(x>2.8&&Math.abs(h-.033)<.022);
  }
  assert.ok(rail.some(([x,h])=>x>2.8&&h<.033));
  assert.ok(rail.some(([x])=>x<.16));
  assert.ok(mesh.ni/3<200);
});
