import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {individualSites,hongfuSite,atLuyi25} from '../hongfu-site.js';
import {sceneBuildings} from '../hupan-site.js';

W.setData(data);
W.prepRoads();
const ring=W.pts(data.buildings[1904][4]);

test('The two site plans apply independently to the original map outlines',()=>{
  const d=W.D,items=sceneBuildings(d);
  assert.equal(d.luyi25,data.buildings[843]);
  assert.equal(d.hongfu,data.buildings[1904]);
  assert.ok(items.includes(d.hongfu)&&items.includes(d.luyi25));
  for(const [i,k] of [[843,'luyi25'],[1904,'hongfu']]){
    const copy={...data,buildings:data.buildings.with(i,data.buildings[39])};
    const result=individualSites(copy,{...W.terr,H:W.terr.H.slice()},W.box,W.pts);
    assert.ok(!result[k]);
    assert.ok(result[i===843?'hongfu':'luyi25']);
  }
  assert.deepEqual(data.items.filter(([x,z,k])=>atLuyi25({x:x/10,z:z/10,k})).map(t=>t[2]).sort(),[0,2]);
});

test('Removal of soil affects no triangles beyond the construction fence',()=>{
  const {nx,step}=W.terr,H=Float32Array.from(data.terrain.h,v=>v/20),before=H.slice();
  individualSites(data,{...W.terr,H},W.box,W.pts);
  let count=0;
  for(const [i,y] of H.entries())if(y!==before[i]){
    count++;
    const x=W.box[0]+(i%nx)*step,z=W.box[2]+Math.floor(i/nx)*step;
    assert.ok(y<before[i]&&W.roadGap(x,z)>16);
    for(const a of [-step,step])for(const b of [-step,step])
      assert.ok(W.inside(ring,x+a,z+b));
  }
  assert.ok(count>=12&&count<30);
});

test('Hoardings, diagonals, the crane and its suspended hook are finite and off the road',()=>{
  const B=new W.Buf(),boxes=[];
  const {top,lo}=hongfuSite({
    ground:W.ground,lin:W.lin,box:(...b)=>boxes.push(b),buf:()=>B,cyl(){}
  },ring);
  assert.ok(top>60&&lo<29);
  assert.ok(boxes.some(([,x,y,z,w,h])=>h>31&&y<W.ground(x,z)+1.5));
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0&&y+h<top+1);
    assert.ok(W.roadGap(x,z)>1);
  }
  for(let j=0;j<B.nv;j++){
    const [x,y,z]=B.P.subarray(3*j,3*j+3);
    assert.ok(W.inside(ring,x,z)&&y>W.ground(x,z));
  }
  assert.ok(boxes.length*12+B.ni/3<14500);
});
