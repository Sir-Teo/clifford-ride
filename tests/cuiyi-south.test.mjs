import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {courtEntrances} from '../cuiyi-sixteen-gates.js';
import {cuiyiSouthProfile,cuiyiSouthLine,cuiyiSouthSite,cuiyiSouthCut,cuiyiSouthLift,
  cuiyiSouthGarden,compactCuiyiSouth,cuiyiSouth} from '../cuiyi-south.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
function site(){
  const mesh={},boxes=[],solids=[];
  return {...W,mesh,boxes,solids,tops:[],walls:[],night:[],fits:[],mats:{},
    buf:m=>mesh[m]??=new W.Buf(),box:(...q)=>boxes.push(q),cyl:(...q)=>boxes.push(q),
    solid:(...q)=>solids.push(q)};
}
const compact=site();
compactCuiyiSouth(compact,roofs);
const items=cuiyiSouth(compact,true);
const full=site();
full.tops=compact.tops.map(({cuiyi,p,lo,walkup})=>({cuiyi,p,lo,walkup}));
const detailed=cuiyiSouth(full,false);

test('the two south shoulders are confined to the original junctions in 祈福新邨',()=>{
  assert.equal(cuiyiSouthSite(W.D),W.D);
  assert.deepEqual(items,detailed);
  assert.equal(compact.tops.length,28);
  assert.equal(new Set(compact.tops.map(t=>t.p.join())).size,28);
  const alternate=site();
  alternate.D=data;
  assert.deepEqual(cuiyiSouth(alternate,true),[]);
  compactCuiyiSouth(alternate,roofs);
  assert.equal(alternate.tops.length,0);
  const other=[-1300,-4913,994,-4926];
  assert.equal(cuiyiSouthLine(595,other),other);
  assert.equal(cuiyiSouthLine(594,other),other);
  assert.equal(cuiyiSouthLift(0,-430),0);
  assert.equal(cuiyiSouthLift(0,-340),0);
  assert.ok(!cuiyiSouthCut(0,-308,598));
  for(const {mesh,boxes} of [compact,full]){
    for(const b of Object.values(mesh))for(let i=0;i<3*b.nv;i+=3){
      assert.ok(Number.isFinite(b.P[i+1])&&W.inside(estate,b.P[i],b.P[i+2]));
    }
    for(const [,x,y,z,w,h] of boxes)assert.ok(w>0&&h>0&&Number.isFinite(y)&&W.inside(estate,x,z));
  }
});

for(const i of [595,596]){
  const s=cuiyiSouthProfile(i),r=W.roads[i],path=i===595?579:578;
  const atSite=t=>Math.abs(t.z-s.axis(t.x))<8;
  const cars=items.filter(t=>t.k===4&&atSite(t));
  const trees=items.filter(t=>t.k===0&&atSite(t));
  test(s.name+' has a continuous north verge, with openings at each flight of steps',()=>{
    assert.ok(s.fitted(r));
    assert.deepEqual([r.p[0],r.p.at(-1)],W.pts(data.roads[i][5]));
    for(let d=0;d<r.len;d+=.25){
      const [x,z]=W.at(r,d);
      assert.ok(Math.abs(s.axis(x)-z)<1e-6);
      assert.ok(W.inside(estate,x,z));
    }
    for(const [X,Z,k] of W.D.items){
      const x=X/10,z=Z/10;
      if(k>2||x< -121||x>93||!atSite({x,z}))continue;
      assert.ok(W.roadGap(x,z)>.36&&!cuiyiSouthLift(x,z),[x,z,k,W.roadGap(x,z)].join());
    }
    const homes=compact.tops.filter(t=>t.cuiyi.roadIndex===path);
    assert.deepEqual(homes.map(t=>t.bi),i===595?[77,78,79]:[63,64,65]);
    assert.ok(homes.every(t=>t.walkup.nz>0&&t.cuiyi.courtEdge!=null&&t.cuiyi.courtEdge!==t.walkup.edge));
    const check=site();
    check.tops=compact.tops;
    const entries=courtEntrances(check,s.axis,s.edge,i);
    assert.equal(entries.length,14);
    assert.equal(entries.filter(t=>t.walkup.nz>0).length,7);
    for(const {walkup:e} of entries){
      assert.ok(cuiyiSouthGarden(e.x-1,e.z,e.x+1,e.z));
      assert.ok(cuiyiSouthCut(e.x,e.z,i));
      assert.ok(e.depth>1.65&&e.depth<9);
      for(const [a,b,x,z] of compact.walls){
        const u=(a+x)/2,v=(b+z)/2;
        if((v-e.z)*e.nz<=.02||(v-e.z)*e.nz>e.depth)continue;
        assert.ok(Math.abs(e.x-u)-Math.abs(a-x)/2>1.3,[e.x,e.z,u,v].join());
      }
    }
    for(const {x,z} of trees){
      assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>.39&&!cuiyiSouthLift(x,z));
      for(const [a,b,X,Z] of compact.walls){
        if(x>Math.min(a,X)-.24&&x<Math.max(a,X)+.24)
          assert.ok(z<Math.min(b,Z)-.23||z>Math.max(b,Z)+.23,[x,z,a,b,X,Z].join());
      }
    }
  });
  test(s.name+' supports all four tyres at every bay and keeps the doors and riding line clear',()=>{
    assert.equal(cars.length,30);
    const frames=cars.map(({x,z,s})=>({x,z,c:Math.cos(s),sn:Math.sin(s)}));
    for(const a of frames){
      const {x,z,sn,c}=a;
      assert.ok(cuiyiSouthCut(x,s.axis(x)+2.38,i));
      for(const j of [-1,1])for(const k of [-1,1]){
        const X=x+j*c*1.2+k*sn*2.6,Z=z-j*sn*1.2+k*c*2.6;
        assert.ok(Z-s.axis(X)>.84,[x,z,X,Z].join());
        for(const door of s.south)assert.ok(Math.abs(door-X)>1.05,[x,X,door].join());
        const u=x+j*c*.87+k*sn*1.59,v=z-j*sn*.87+k*c*1.59;
        if(v-s.axis(u)>2.29)assert.equal(cuiyiSouthLift(u,v),W.roadY(7),[u,v,x,z].join());
      }
      for(const b of frames){
        if(b===a)break;
        const radius=(t,u,v)=>1.2*Math.abs(u*t.c-v*t.sn)+2.6*Math.abs(u*t.sn+v*t.c);
        assert.ok([[sn,c],[c,-sn],[b.sn,b.c],[b.c,-b.sn]].some(([u,v])=>
          Math.abs((b.x-x)*u+(b.z-z)*v)>radius(a,u,v)+radius(b,u,v)),[x,b.x].join());
      }
    }
  });
}
