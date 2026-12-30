import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {fitKangyi,gardenPoint,oldKangyiPlant} from '../kangyi-site.js';
import {kangyiHouse} from '../kangyi-house.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {cornerGarden} from '../kornville-corner.js';
import {exitFurniture} from '../fuyi-span.js';
import {seg,roadIndex} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,estate=W.pts(data.estate[0]),{nearRoad}=roadIndex(roads);
const meshes={},blocks=[],solids=[],balls=[];
const W1={...W,mats:{kyGlobe:{}},buf:k=>meshes[k]??=new W.Buf(),
  box:(...p)=>blocks.push(p),ball:(...p)=>balls.push(p),solid:(...p)=>solids.push(p),
  cyl:(m,x,y,z,r,h)=>blocks.push([m,x,y,z,2*r,h,2*r])};
cornerGarden(W1);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&(
  x>=-541&&x<=-496&&z>=350&&z<=385||
  x>=-502.2&&x<=-501.925&&z>=349.1&&z<=349.7||
  x>=-500.9&&x<=-499.45&&z>=347.1&&z<=348.6
),[x,z].join());
const distance=(X,Z,[x,z,w,d,t=0])=>Math.hypot(
  Math.max(0,Math.abs((X-x)*Math.cos(t)-(Z-z)*Math.sin(t))-w/2),
  Math.max(0,Math.abs((X-x)*Math.sin(t)+(Z-z)*Math.cos(t))-d/2));

test('the return follows the inner side of the one-way exit, leaving the booth, signs and trees clear',()=>{
  for(const x of [-541,-496])for(const z of [350,385]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>508);
  }
  for(const [,x,y,z,w,h,d,c,t=0] of [...blocks,...balls.map(([m,x,y,z,r])=>[m,x,y,z,2*r,2*r,2*r])])
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])inside(x+a*Math.cos(t)+b*Math.sin(t),z+b*Math.cos(t)-a*Math.sin(t));
  for(const b of Object.values(meshes))for(let i=0;i<b.nv;i++)inside(b.P[i*3],b.P[i*3+2]);
  const trees=D.items.filter(t=>t[2]<2).map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!oldKangyiPlant(t));
  trees.push(...kangyiTrees(D.kangyi.sites,roads));
  const trunks=trees.filter(p=>p.k<2&&p.x< -497&&p.x>=-537&&p.z>=355&&p.z<383);
  const old=[];
  exitFurniture({...W1,sign(){},solid:(...p)=>old.push(p)});
  for(const q of solids){
    const [x,z,w,d,t=0]=q;
    for(let j=-5;j<=5;j++)for(const v of [-.5,.5]){
      const X=x+j*w*.1*Math.cos(t)+v*d*Math.sin(t),Z=z-j*w*.1*Math.sin(t)+v*d*Math.cos(t);
      assert.ok(nearRoad(X,Z).e>2);
      for(const b of old)assert.ok(distance(X,Z,b)>.45);
    }
    for(const p of trunks)assert.ok(distance(p.x,p.z,q)>.55);
  }
  assert.equal(D.items.filter(([x,z,k])=>k===2&&x===-5053&&z>=3733&&z<=3799).length,7);
});

test('all twelve bays meet, with one globe, one hydrant and no repeat of the exit furniture',()=>{
  const fence=solids.filter(([x,z,w,d])=>d===.455);
  assert.equal(fence.length,12);
  let a=-504.32,b=381.55;
  for(const [x,z,w,d,t] of fence){
    const u=w/2*Math.cos(t),v=-w/2*Math.sin(t);
    assert.ok(Math.hypot(x-u-a,z-v-b)<.002);
    a=x+u;b=z+v;
  }
  assert.ok(Math.hypot(a+526.42,b-357.79)<.002);
  assert.equal(solids.filter(([x,z,w,d])=>w===.42&&d===.29).length,1);
  assert.equal(balls.filter(([m,,,z])=>z>360&&z<361&&m==='kyGlobe').length,1);
  const stale={...D,roads:D.roads.with(474,[7,10,0,0,'',[-5091,3494]])};
  cornerGarden({...W1,D:stale,solid:()=>assert.fail('changed rear lane')});
});

for(const compact of [true,false])test('the enclosed east gallery and swing on the A end are distinct in '+(compact?'compact':'full'),()=>{
  for(const i of [27,28]){
    const s=fitKangyi(D.kangyi.sites[i],W.ground),a=s.width/2;
    const lights=[],caps=[],panes=[],boxes=[];
    kangyiHouse({...W,block:(...p)=>boxes.push(p),quad:(m,p)=>{if(m==='tile')caps.push(p)},
      windowBay:(...p)=>panes.push(p),ball:(...p)=>lights.push(p),point:(...p)=>p},s,compact);
    assert.equal(caps.length,i===28?3:0);
    assert.equal(lights.filter(p=>p[5]==='#a93020').length,i===28?2:0);
    assert.equal(panes.filter(([u,y,v,w,h,n])=>n===5&&u>a).length,i===28?1:0);
    if(i===27)continue;
    const [pad]=solids;
    assert.equal(boxes.filter(([u,y,v,w,h,d])=>d===2.07&&w===.056).length,5);
    for(const [u,y,v] of boxes)if(u>a&&y<2.4){
      const [x,z]=gardenPoint(s,u,v);
      inside(x,z);
      assert.ok(distance(x,z,pad)<.065);
    }
    assert.ok(Math.max(...caps.flat().map(p=>p[0]))>a+2.5);
    for(const [u,y,v] of caps.flat()){
      const [x,z]=gardenPoint(s,u,v);
      inside(x,z);
      assert.ok(x>s.x&&s.base+y-W.ground(x,z)>2.68);
    }
  }
});
