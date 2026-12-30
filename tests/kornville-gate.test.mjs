import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {gardenPoint,fitKangyi,oldKangyiPlant} from '../kangyi-site.js';
import {kangyiHouse} from '../kangyi-house.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {gardenGate,sideGate,sideGateLift} from '../kornville-gate.js';
import {northEnd} from '../kornville-north.js';
import {courtLift} from '../fuyi-court.js';
import {roadIndex,seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{nearRoad}=roadIndex(roads),estate=W.pts(data.estate[0]);
const blocks=[],solids=[],batches={};
sideGate({...W,solid:(...p)=>solids.push(p),box:(...p)=>blocks.push(p),
  cyl:(m,x,y,z,r,h)=>blocks.push([m,x,y,z,2*r,h,2*r]),buf:k=>batches[k]??=new W.Buf()});
const inside=(x,z)=>assert.ok(x>=-546&&x<=-496&&z>=398&&z<=438&&W.inside(estate,x,z),[x,z].join());

test('closed garden gate sits between the piers, off the boulevard and beyond the last 1094 approach',()=>{
  for(const x of [-546,-496])for(const z of [398,438]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>459);
  }
  for(const [,x,y,z,w,h,d,c,t=0] of blocks)for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])
    inside(x+a*Math.cos(t)+b*Math.sin(t),z+b*Math.cos(t)-a*Math.sin(t));
  for(const b of Object.values(batches))for(let i=0;i<b.nv;i++)inside(b.P[i*3],b.P[i*3+2]);
  const [gate]=solids.filter(([x,z,w,d])=>d>5);
  assert.deepEqual(gate,[-504.32,425.1,.168,5.04]);
  const [x,z]=roads[1094].p.at(-1);
  assert.deepEqual([x,z],[-514.2,425.1]);
  assert.ok(gate[0]-x>9.8&&z===gate[1]);
  const joints=solids.flatMap(([x,z,w,d,t=0])=>[-.5,.5].map(s=>w>d?
    [x+s*w*Math.cos(t),z-s*w*Math.sin(t)]:[x,z+s*d]));
  for(const [x,z] of [...joints,northEnd]){
    assert.ok(nearRoad(x,z).e>4);
    const matches=joints.filter(([u,v])=>Math.hypot(x-u,z-v)<.01).length;
    assert.equal(matches,z<403||z>436?1:2,[x,z].join());
  }
});

test('the C/D leaf tops have openwork on both faces, the other two gates keep solid plates',()=>{
  for(const plain of [false,true]){
    const b=new W.Buf(),boxes=[];
    gardenGate({buf:()=>b,box:(...a)=>boxes.push(a),solid(){},ground:()=>0,lin:W.lin},
      -504.32,425.1,2.52,0,plain);
    const count=[0,0];
    for(let i=0;i<b.nv;i+=4){
      const [x,y,z]=b.P.slice(i*3,i*3+3);
      assert.ok(Math.abs(x+504.32)<.06&&Math.abs(z-425.1)<2.29);
      if(y<1.55){
        assert.ok(Math.abs(z-425.1)<.62&&y>1.39);
        count[+(b.N[4*i]>0)]++;
      }
    }
    assert.deepEqual(count,plain?[0,0]:[48,48]);
    assert.ok(boxes.length*12+b.ni/3<=(plain?1000:1636));
  }
});

test('the rear grass bank keeps the 26 cm pavement and clears a 50 ms sprint step',()=>{
  const height=(x,z)=>W.ground(x,z)+(courtLift(x,z)||sideGateLift(x,z));
  const turf=batches.terrain;
  assert.equal(turf.ni,30);
  for(let k=0;k<turf.ni;k+=3){
    const [a,b,c]=Array.from(turf.I.slice(k,k+3),i=>turf.P.slice(i*3,i*3+3));
    for(let i=1;i<8;i++)for(let j=1;j<8-i;j++){
      const [x,y,z]=a.map((v,n)=>v+(b[n]-v)*i/8+(c[n]-v)*j/8);
      assert.ok(Math.abs(y-height(x,z))<.006,[x,y,z].join());
    }
  }
  for(const z of [423.1,423.767,424.387,425.007,425.273,426.6]){
    assert.equal(courtLift(-500.42,z),.26);
    assert.equal(courtLift(-497.25,z),.148);
    for(let i=0;i<600;i++){
      const x=-503.44+i*.01;
      assert.ok(Math.abs(height(x,z)-height(x+.27,z))<.12,[x,z].join());
    }
  }
  const [,x,y,z,,h]=blocks.find(([m,,,,w])=>m==='metal'&&w===.622);
  assert.ok(Math.abs(height(x,z)-y-h)<1e-6);
  assert.equal(sideGateLift(x+.36,z),0);
});

test('the nine stones have separate grass joints and the sloped apron follows rider height',()=>{
  const stones=blocks.filter(([m,x,y,z,w,h])=>m==='plain'&&w===.31);
  assert.equal(stones.length,9);
  for(const [,x,y,z,w,h,d] of stones){
    assert.ok(Math.abs(W.ground(x,z)+sideGateLift(x,z)-y-h)<1e-6);
    for(const a of [-1,1])assert.equal(sideGateLift(x+a*(w/2+.02),z),0);
    for(const a of [-1,1])assert.equal(sideGateLift(x,z+a*(d/2+.02)),0);
  }
  const batch=batches.pave;
  for(let i=0;i<batch.ni;i+=3){
    if(batch.N[batch.I[i]*4+1]===0)continue;
    const f=Array.from(batch.I.slice(i,i+3),k=>batch.P.slice(3*k,3*k+3));
    for(let j=1;j<=8;j++)for(let k=1;k<10-j;k++){
      const [x,y,z]=f[0].map((v,n)=>v+(f[1][n]-v)*j/10+(f[2][n]-v)*k/10);
      assert.ok(Math.abs(W.ground(x,z)+sideGateLift(x,z)-y)<.006);
    }
  }
  const plants=D.items.filter(t=>t[2]<3).map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!oldKangyiPlant(t));
  plants.push(...kangyiTrees(D.kangyi.sites,roads));
  for(const {x,z,k} of plants)if(x>=-515&&x< -500&&z>421&&z<430){
    assert.equal(sideGateLift(x,z),0);
    if(k<2)assert.ok(Math.hypot(Math.max(0,x+504.32,-514.19-x),Math.max(0,Math.abs(z-425.1)-1.91))>.55);
  }
});

for(const compact of [true,false])test('only the last C home has the small east cover and extra window in '+(compact?'compact':'full'),()=>{
  for(const i of [76,77]){
    const s=fitKangyi(D.kangyi.sites[i],W.ground),panes=[],clay=[],boxes=[];
    kangyiHouse({...W,block:(...b)=>boxes.push(b),quad:(m,p)=>{if(m==='tile')clay.push(p);},
      windowBay:(...p)=>panes.push(p),ball(){},point:(...p)=>p},s,compact);
    assert.equal(clay.length,i===77?3:0);
    assert.equal(panes.some(([u,y,v,w,h,n,c,d])=>n===2&&y<1&&d===2),i===77);
    if(i===77){
      const pipe=boxes.find(([u,y,v,w])=>w===.088&&v===1.61);
      const gutter=boxes.find(([u,y,v,w])=>w===.084&&Math.abs(y-2.768)<.001);
      assert.ok(pipe[1]+pipe[4]>gutter[1]&&Math.abs(gutter[2]+gutter[5]/2-pipe[2])<pipe[5]/2);
    }
    for(const [u,y,v] of clay.flat()){
      const [x,z]=gardenPoint(s,u,v);
      inside(x,z);
      assert.ok(x>s.x&&s.base+y-W.ground(x,z)>2.68);
    }
  }
});
