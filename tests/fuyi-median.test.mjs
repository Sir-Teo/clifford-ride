import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {fuyiMedian,inFuyiMedian,atFuyiBed} from '../fuyi-median.js';
import {fuyiBlocked} from '../fuyi.js';

W.setData(data);
W.prepRoads();
const plants=new W.Buf(),walls=[],boards=[],parts=[];
fuyiMedian({...W,buf:()=>plants,walls,box:(...p)=>parts.push(p),sign:(...p)=>boards.push(p)});

test('three trimmed beds leave both hospital drives and the crossing at road 67 clear',()=>{
  assert.ok(plants.ni>2000&&plants.ni<7000);
  assert.equal(walls.filter(([x,z,X,Z])=>z===Z&&Math.abs(x-X)>3).length,6);
  for(const [x,z,X,Z] of walls){
    for(const t of [0,.25,.5,.75,1]){
      const a=x+t*(X-x),b=z+t*(Z-z);
      assert.ok(W.roadGap(a,b)>.5);
      assert.ok(inFuyiMedian(a,b));
      assert.ok(atFuyiBed(a,b));
    }
  }
  for(const id of [609,613,67]){
    const r=W.roads[id];
    for(let d=0;d<r.len;d+=.5){
      const [x,z]=W.at(r,d);
      assert.equal(atFuyiBed(x,z),false);
    }
  }
  const removed=W.D.items.filter(([x,z,k])=>inFuyiMedian(x/10,z/10)&&fuyiBlocked({x:x/10,z:z/10,k}));
  assert.ok(removed.length>100&&removed.every(t=>t[2]<3));
  for(let i=0;i<plants.nv;i++){
    const [x,y,z]=plants.P.subarray(i*3,i*3+3);
    assert.ok(y-W.ground(x,z)<1.12);
    assert.ok(W.roadGap(x,z)>.5);
  }
});

test('the bilingual directory stands on the middle island, facing the retail side',()=>{
  assert.equal(boards.length,1);
  const [,x,y,z,a,w,h,options]=boards[0];
  assert.ok(Math.sin(a)<-.9&&W.roadGap(x,z)>1.5);
  assert.ok(z>-703&&z< -699&&y-W.ground(x,z)>2.5);
  assert.ok(parts.length>=2&&w>1&&h>3);
  const text=[];
  const g=new Proxy({fillText:t=>text.push(t)},{get:(o,k)=>o[k]??(()=>{})});
  options.draw(g,180,460);
  for(const label of ['祈福医院','急诊科','门诊','住院','停车场入口','OUTPATIENT'])
    assert.ok(text.includes(label));
});

test('a mismatched street survey skips the median',()=>{
  const roads=W.roads.with(649,{...W.roads[649],w:8});
  fuyiMedian({roads,buf:()=>assert.fail('stale survey')});
});
