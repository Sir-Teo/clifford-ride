import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {estateWalkers} from '../estate-life.js';
import {mingjiaLift} from '../mingjia.js';
import {grassShoulders} from '../mingjia-verges.js';
import {roadIndex,roadLift} from '../navigation.js';

W.setData(data);
W.prepRoads();
const index=roadIndex(W.roads).roadH;
const estate=W.pts(data.estate[0]);
const height=(x,z)=>W.ground(x,z)+Math.max(roadLift(index,x,z,W.roadY),mingjiaLift(x,z,W.ground));
test('both grass shoulders meet the road edge and grade to bare earth across the walking line',()=>{
  const b=new W.Buf();
  grassShoulders({...W,buf:()=>b});
  assert.equal(b.ni,24);
  for(let i=0;i<b.nv*3;i+=3){
    const [x,y,z]=b.P.subarray(i,i+3);
    assert.ok(W.inside(estate,x,z));
    assert.ok(Math.abs(height(x,z)-y)<.022,[x,z,y,height(x,z)].join());
  }
  for(const [a,c,X,Z] of [[894.45,-537,901,-537],[924.3,-504.9,925.71,-513.64]]){
    for(const side of [-.35,0,.35]){
      const length=Math.hypot(X-a,Z-c),u=(X-a)/length,v=(Z-c)/length;
      let last;
      for(let d=0;d<=length;d+=.02){
        const x=a+d*u-v*side,z=c+d*v+u*side,y=height(x,z);
        if(last!=null)assert.ok(Math.abs(y-last)<.012,[x,z,y-last].join());
        last=y;
      }
    }
  }
});

test('the adult and child face each other on the west landing and leave the through route open',()=>{
  const pair=estateWalkers(W.D,v=>v).filter(o=>o.path.area==='mingjia');
  assert.equal(pair.length,2);
  assert.equal(pair.filter(o=>o.s<.8).length,1);
  for(const {path:{x,z,h,day,dry},chat} of pair){
    const other=pair.find(o=>o.path.x!==x).path;
    assert.ok(day&&dry&&chat);
    assert.ok((other.x-x)*Math.sin(h)+(other.z-z)*Math.cos(h)>1);
    const t=21.3*Math.PI/180;
    assert.ok((x-960)*Math.cos(t)+(z+572)*Math.sin(t)>-39);
    assert.ok(Math.abs(height(x,z)-47.2)<.001);
  }
});
