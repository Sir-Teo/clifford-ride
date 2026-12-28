import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {courtLift,courtStep} from '../fuyi-court.js';
import {fifthStops} from '../fuyi-fifth.js';
import {roadIndex,seg} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {laneMarks} from '../road-markings.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{roadH}=roadIndex(roads);
const estate=W.pts(data.estate[0]);
const inside=(x,z)=>assert.ok(x>=-512&&x<=-455&&z>=640&&z<=677&&W.inside(estate,x,z),[x,z].join());
const posts=[],words=[],boxes=[],batches={};
const g=new Proxy({fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})});
fifthStops({...W,solid:(...t)=>posts.push(t),buf:k=>batches[k]??=new W.Buf(),
  box:(...b)=>boxes.push(b),cyl:(m,x,y,z,r,h,c,n,w=r)=>{
    const b=Math.max(r,w);inside(x-b,z-b);inside(x+b,z+b);
  },sign:(_,x,y,z,ry,w,h,opt)=>{
    inside(x,z);assert.equal(ry,Math.PI/2);opt.draw(g,1,1);
  }});

test('both 5号站 boarding points, projections and all posts stay off the carriageways inside Qifu',()=>{
  for(const x of [-512,-455])for(const z of [640,677]){
    inside(x,z);
    for(const [i,a] of estate.entries())assert.ok(seg(x,z,a,estate[(i+1)%estate.length])[0]>229);
  }
  for(const [,x,,z,w,,d] of boxes){
    const r=Math.hypot(w,d)/2;
    inside(x-r,z-r);inside(x+r,z+r);
  }
  for(const b of Object.values(batches))for(let i=0;i<b.nv;i++)inside(b.P[3*i],b.P[3*i+2]);
  assert.deepEqual(words,['5号站']);
  const feet=posts.filter(([,z,w])=>w===.14);
  assert.equal(feet.length,4);
  assert.ok(feet.every(([x,z])=>courtLift(x,z)===.26));
  assert.equal(boxes.filter((b)=>b[6]===4.03).length,10);
  assert.equal(posts.filter(([,z,w])=>w===.15).length,3);
  const markers=posts.filter(([,z,w])=>w===.322);
  assert.equal(markers.length,8);
  assert.equal(markers.filter(([x])=>x< -490).length,4);
  assert.ok(markers.every(([x,z])=>courtLift(x,z)===.148));
  assert.equal(batches.plain.nv,8*4);
  for(const [x,z,w,d] of posts){
    for(const [p,q,r] of roadH.get(x,z))if(r.c<8)
      assert.ok(seg(x,z,p,q)[0]>r.w/2+Math.hypot(w,d)/2);
    for(const [X,Z,,a] of D.fuyiCourt.cars){
      const u=x-X/10,v=z-Z/10,c=Math.cos(a/100),s=Math.sin(a/100);
      assert.ok(Math.abs(u*c-v*s)>1.05+(w*Math.abs(c)+d*Math.abs(s))/2||
        Math.abs(u*s+v*c)>2.55+(w*Math.abs(s)+d*Math.abs(c))/2,[x,z,X,Z].join());
    }
  }
});

test('the two boarding zones retain a walking line by the lamps and through the open shelter',()=>{
  const cars=D.fuyiCourt.cars.filter(t=>t[1]>6500&&t[1]<6750);
  assert.equal(cars.length,7);
  assert.equal(cars.filter(t=>Math.abs(t[3])===157).length,5);
  assert.deepEqual(cars.filter(t=>D.qiBays.paint.get(t).samplePaint),[[-4704,6649,4,314]]);
  assert.ok(!D.items.some(([x,z,k])=>k===4&&x===-4717&&z===6628));
  const lamps=D.items.filter(([x,z,k])=>x>=-5000&&x< -4600&&z>6440&&z<6700&&k===3);
  assert.equal(lamps.length,2);
  for(const [x,z] of lamps)assert.equal(courtLift(x/10,z/10),.26);
  for(const x of [-499.12,-467.99])for(let z=648.26;z<=665.69;z+=.15){
    assert.equal(courtLift(x,z),.26);
    for(const [a,b,w,d] of posts)assert.ok(Math.abs(x-a)>w/2+.62||Math.abs(z-b)>d/2+.62);
    for(const [a,b] of lamps)assert.ok(Math.hypot(x-a/10,z-b/10)>.7);
  }
  for(const [id,a,b] of [[649,1523,1547],[224,165,188]])
    assert.ok(laneMarks(roads[id]).every(([start,end])=>start>b||end<a));
});

for(const compact of [true,false])test('lane joints and stop approaches carry both kerb tapers in '+(compact?'compact':'full'),()=>{
  const X=[],Z=[],heights=[],scene=new T.Scene();
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  for(const [id,a,b] of [[649,1500.2,1547.8],[224,164.8,198.1],[224,108.2,161.8],[649,1546.8,1580.1],[649,1587.7,1611.1]]){
    for(let d=a;d<=b;d+=.17){
      const [x,z,u,v]=W.at(roads[id],d),step=courtStep(id,d);
      for(const side of [1,-1])for(const j of [-.02,.025,.12,.67]){
        const o=side*(4.7+(side>0?step:0)+j);
        // The silver car now stops before the flush villa gate apron.
        const apron=id===649&&side>0&&d>1599&&d<1608;
        X.push(x-v*o);Z.push(z+u*o);heights.push(j<=0||side===-1||apron?.148:j<.17?.27:.26);
      }
    }
  }
  const y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,Y] of y.entries()){
    const x=X[i],z=Z[i],h=Y-W.ground(x,z);
    assert.ok(Math.abs(h-heights[i])<.025,[x,z,h,heights[i]].join());
  }
});
