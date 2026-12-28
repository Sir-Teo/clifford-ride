import {southWall} from '../luyi-south-plan.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {tenthBay} from '../luyi-ten-frame.js';
import {luyiDoors} from '../luyi-doors.js';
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
  const dropped=W.D.items.filter(([x,z,k])=>blocksItem({x:x/10,z:z/10,k}));
  assert.deepEqual(dropped,[]);
});

test('one door per plan, aligned with the pitched entry, with no glazing on party walls',()=>{
  let count=0;
  for(const [t,plan] of houses){
    assert.equal(plan.edges[plan.door.edge].kind,'front');
    let doors=0;
    for(const [i,side] of plan.edges.entries()){
      const face=rowWall(plan,i,77);
      if(side.kind==='party'){
        assert.equal(face,null);count++;
      }
      if(tenthBay(plan,i)||southWall(plan,i)){
        assert.equal(face,null);
        if(i!==plan.door.edge)continue;
        const {x,z,nx,nz}=plan.door;
        luyiDoors([{luyi:plan}],{...W,buf:()=>new W.Buf(),box(m,X,Y,Z){
          if(m==='lobbyGlass'){
            assert.ok(Math.hypot(X-x-nx*.06,Z-z-nz*.06)<.001);
            doors++;
          }
        }});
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
