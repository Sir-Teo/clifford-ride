import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import roofs from '../data/compact.json' with {type:'json'};
import data from '../data/world.json' with {type:'json'};
import {seg} from '../navigation.js';
import {compactCuiyiEast} from '../cuiyi-east.js';
import {compactSixteen,sixteenAxis,sixteenEdge} from '../cuiyi-sixteen.js';
import {sixteenEntrances} from '../cuiyi-sixteen-gates.js';
import {sixteenHood} from '../cuiyi-sixteen-west.js';
import {steppingX} from '../cuiyi-stepping.js';
import {casementWing} from '../cuiyi-casements.js';
import {eastPatio,pebbleGarden} from '../cuiyi-sixteen-terraces.js';

W.setData(data);
W.prepRoads();
const areas=[data.estate[0],data.zones[34][3]].map(W.pts);
const inside=(x,z)=>areas.every(p=>W.inside(p,x,z));
const dist=(p,x,z)=>Math.min(...p.map((a,i)=>seg(x,z,a,p[(i+1)%p.length])[0]));
function model(){
  const mesh={},boxes=[],cylinders=[];
  return {...W,mesh,boxes,cylinders,mats:{},walls:[],tops:[],fits:[],night:[],solid(){},sign(){},
    box:(...a)=>boxes.push(a),cyl:(...a)=>cylinders.push(a),buf:m=>mesh[m]??=new W.Buf()};
}
const compact=model();
compactCuiyiEast(compact,roofs);
compactSixteen(compact,roofs);
const runtime=model();
runtime.tops=compact.tops;
const doors=sixteenEntrances(runtime,sixteenAxis,sixteenEdge);
const owners=[43,44,45,46,50,51,52,53];

test('All fourteen street fronts carry the ceramic hood. The other entrances still face 576',()=>{
  assert.equal(doors.length,14);
  for(const {p,cuiyi,walkup:e} of doors){
    assert.equal(sixteenHood(p,cuiyi,e),true);
    assert.equal(sixteenHood(p,{...cuiyi,roadIndex:599},e),false);
    assert.equal(sixteenHood(p,cuiyi,{...e,bay:7}),false);
    assert.deepEqual(e.hits,[]);
  }
  for(const i of owners){
    const {p,walkup:e,cuiyi}=compact.tops.find(t=>t.bi===i);
    assert.deepEqual(p,doors.find(t=>t.p.join()===p.join()).p);
    assert.equal(sixteenHood(p,cuiyi,e),![50,51,52].includes(i));
    for(const [x,z] of p){
      assert.ok(inside(x,z));
      assert.ok(dist(areas[0],x,z)>375&&dist(areas[1],x,z)>13.6);
    }
  }
});

test('Both graphics modes keep the patterned terrace, folding rack, blue privacy cloth and pebble bed behind the kerb',()=>{
  const wings=[],check=(x,y,z)=>{
    assert.ok(Number.isFinite(y)&&inside(x,z));
    assert.ok(W.roadGap(x,z)>.86,[x,z].join());
    assert.ok(Math.abs(x-steppingX(z))>1.58,[x,z].join());
  };
  const pos=q=>new Set(Array.from({length:q.nv},(_,j)=>q.P.subarray(3*j,3*j+3).join()));
  const frames=[compact,runtime].map(t=>pos(t.mesh.white));
  for(const {p,walkup:e,lo} of doors){
    const {edge,x,z,nz}=e;
    if(x< -28||x<0&&nz<0||x>0&&x<30)continue;
    const mid=z+nz*Math.min(2.12,Math.abs(z-sixteenAxis(x))-(nz===1?2.3:sixteenEdge(x))-.96);
    for(const s of [-1,1]){
      const i=(edge+s*2*nz+p.length)%p.length,a=p[i],b=p[(i+1)%p.length],wing=casementWing(a,b);
      if(wing==='se50'||!wing&&s===-1)continue;
      const u=x+s*1.54,v=s>0?Math.max(...p.map(q=>q[0]))-.21:Math.min(...p.map(q=>q[0]))+.21;
      const t=model();
      if(wing)eastPatio(t,wing,lo,mid,u,v,z,a,b);
      else pebbleGarden(t,lo,mid,u,v,z);
      wings.push(wing||'pebbles');
      assert.equal(t.walls.length,2);
      for(const wall of t.walls){
        for(const scene of [compact,runtime])assert.ok(scene.walls.some(w=>w.join()===wall.join()));
        assert.ok(Math.abs(wall[0]-x)>1.53);
      }
      for(const q of Object.values(t.mesh))for(let j=0;j<3*q.nv;j+=3)check(...q.P.subarray(j,j+3));
      for(const k of pos(t.mesh.white))for(const frame of frames)assert.ok(frame.has(k));
      for(const [,a,y,b,w,h,d] of t.boxes){
        assert.ok(w>0&&h>0&&d>0);
        for(const A of [-w/2,w/2])for(const B of [-d/2,d/2])check(a+A,y,b+B);
      }
      if(wing==='ne44'){
        assert.equal(t.mesh.cloth.nv,7*4);
        const post=t.boxes.find(([m,x,y,z,w])=>m==='metal'&&w===.026);
        assert.ok(post[2]+post[5]>lo+2.91);
      }
      if(!wing)assert.equal(t.cylinders.length,6);
    }
  }
  assert.deepEqual(wings.sort(),['ne43','ne44','nw43','nw44','pebbles','se51','sw50','sw51']);
  for(const t of [runtime,compact]){
    const blue=t.boxes.filter(([m,,,,,h])=>m==='white'&&h===.824);
    assert.equal(blue.length,64);
    for(const [,x,y,z,w,h] of blue){
      check(x,y,z);
      assert.ok(x>65&&x<76.71&&z> -491.06&&z< -490.95);
      assert.ok(y+h-W.ground(x,z)<1.2);
    }
  }
});

test('The upper condenser in the northeast corner sits above a lower louvre. The laundry awning stays below its two openings',()=>{
  const t=compact.tops.find(t=>t.bi===43);
  const unit=compact.fits.find(([k,x,y,z])=>k===3&&Math.abs(x-(91.9-3.927))<.001&&Math.abs(z+503.256)<.001);
  assert.ok(unit);
  assert.ok(Math.abs(unit[2]-t.lo-3.041)<.001);
  const y=compact.tops.find(t=>t.bi===50).lo;
  const covered=compact.fits.filter(([k,x,,z])=>k===3&&x>84.4&&x<91.5&&Math.abs(z+488.844)<.001);
  assert.equal(covered.length,4);
  for(const f of covered)assert.ok(f[2]-.35>y+2.59);
});
