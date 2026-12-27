import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {compactLuyi,rowWall} from '../luyi-compact.js';
import base from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(base);W.prepRoads();
const {houses,blocksItem}=compactLuyi(roofs,W);

test('the compact 绿怡居 match requires the ordered footprint and floor count',()=>{
  assert.equal(houses.size,348);
  const [t]=houses.keys();
  const variants=[{...t,floors:3},{...t,flat:false},{...t,p:t.p.slice().reverse()}];
  assert.equal(compactLuyi(variants,W).houses.size,0);
  const dropped=base.items.filter(([x,z,k])=>blocksItem({x:x/10,z:z/10,k}));
  assert.equal(dropped.length,6);
  assert.ok(dropped.every(q=>q[2]===2));
});

test('one door per plan, aligned with the pitched entry, with no glazing on party walls',()=>{
  let count=0;
  for(const [t,plan] of houses){
    let doors=0;
    for(const [i,side] of plan.edges.entries()){
      const face=rowWall(plan,i,77);
      if(side.kind==='party'){
        assert.equal(face,null);count++;
      }
      if(!face)continue;
      const [[a],[b]]=face.uv;
      for(let u=a+.125;u<b;u+=.25)if(((u%1)+1)%1===.375){
        assert.equal(plan.door.edge,i);
        const f=(u-a)/(b-a),[x,z]=t.p[i],[X,Z]=t.p[(i+1)%t.p.length];
        assert.ok(Math.hypot(plan.door.x-x-(X-x)*f,plan.door.z-z-(Z-z)*f)<.01);
        doors++;
      }
    }
    assert.equal(doors,1);
  }
  assert.equal(count,582);
});
