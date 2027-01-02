// The exercise yard north of the six south courts.
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {academyLift} from '../academy-site.js';
import {yard,courtTop,yardSteps,yardLevel,ladders,arches,parallels,barYard,barYardBlocks} from '../school-bar-yard.js';

W.setData(data);W.prepRoads();
const level=yardLevel(W.ground);
const height=(x,z)=>W.ground(x,z)+(academyLift(x,z,W.ground,0,0,W.D.academy.west)??0);
const blocks=[];
barYardBlocks((x,z,w,d)=>blocks.push({x,z,w,d}));
const clear=(x,z,r=.3)=>blocks.every(b=>Math.abs(x-b.x)>b.w/2+r||Math.abs(z-b.z)>b.d/2+r);

test('the yard lies level with the courts and the bars stand inside it',()=>{
  for(const x of [360,378,397])for(const z of [-399,-392,-385.2])assert.ok(Math.abs(height(x,z)-level)<1e-6);
  assert.ok(yard.s<courtTop&&courtTop-yard.s<1);
  for(const {x,X=x,z,Z} of [...ladders,...arches,...parallels]){
    assert.ok(x>yard.l+.8&&X<yard.r-.3&&z>yard.n+.8&&Z<yard.s-.8);
  }
  for(const b of blocks)assert.ok(b.w>0&&b.d>0);
});

test('a walker crosses from the courts to the steps and down to the street path',()=>{
  const at=(i,j)=>[358.5+i*.1,-406+j*.1],start=[Math.round((380-358.5)*10),Math.round((-384.4+406)*10)];
  const seen=new Set([start.join()]),queue=[start];
  let down=false,west=false;
  while(queue.length){
    const [i,j]=queue.pop(),[x,z]=at(i,j),h=height(x,z);
    if(z<-405.5&&x>395.9&&x<397.8)down=true;
    if(x<360&&z<-392)west=true;
    for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const k=[i+u,j+v],[X,Z]=at(...k);
      if(X<358.5||X>399||Z<-406||Z>-384.3||seen.has(k.join())||!clear(X,Z))continue;
      if(Math.abs(height(X,Z)-h)>.25)continue;
      seen.add(k.join());queue.push(k);
    }
  }
  assert.ok(down,'steps');assert.ok(west,'far corner');
  assert.ok(level-height(396.8,yardSteps.foot-.2)>2);
});

test('nobody can step off the high north side',()=>{
  for(let x=yard.l+.2;x<yardSteps.l-.4;x+=.1)assert.ok(!clear(x,yard.n-.1,.25));
});

for(const compact of [false,true])test('geometry stays light and finite, compact='+compact,()=>{
  let tris=0;const noop=()=>{};
  const finite=a=>assert.ok(a.flat(3).every(v=>typeof v!=='number'||Number.isFinite(v)));
  barYard({compact,ground:W.ground,lin:W.lin,walls:[],mats:{},night:[],solid:noop,rng:W.rng,
    box:(m,...a)=>{finite(a);tris+=12},cyl:(m,x,y,z,r,h,c,n=12)=>{finite([x,y,z,r,h]);tris+=4*n},
    beam:(m,...a)=>{tris+=12},ball:noop,
    patch:()=>({geometry:{attributes:{position:{count:0}},computeBoundingSphere:noop}}),
    buf:()=>({quad:(...a)=>{finite(a.slice(0,5));tris+=2},v:noop,tri:()=>tris++})});
  assert.ok(tris<(compact?13000:21000));
});
