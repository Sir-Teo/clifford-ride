import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {compactLuyi} from '../luyi-compact.js';
import {nineCourt,nineProfile} from '../luyi-nine.js';
import {sixDetails} from '../luyi-six.js';

W.setData(data);
W.prepRoads();
const full=luyiSiteIndex(W.D,W),mobile=compactLuyi(roofs,W).houses;

function build(rows,i){
  const arches=Array.from(rows.values()).filter(row=>row?.roadIndex===i)
    .map(row=>nineCourt(row,W.ground)).filter(g=>g?.right>92);
  const boxes=[],solids=[],pots=[],mesh={};
  sixDetails({...W,box:(...q)=>boxes.push(q),solid:(...q)=>solids.push(q),fits:[],
    buf:m=>mesh[m]??=new W.Buf(),cyl:(m,x,y,z,r,h,c,n,R)=>{
      if(m==='plain'&&R>r)pots.push({x,y,z,r,R});
    }},nineProfile(i),arches);
  const caps=boxes.filter(q=>q[7]==='#f5f3e7');
  const panel=boxes.find(q=>q[7]==='#d3cfc1');
  const {nv,P}=mesh.white;
  const line=boxes.filter(q=>Math.abs(q[3]+77.228)<.002);
  return {caps,pots,solids,panel,line,leaves:P.slice(0,3*nv)};
}

for(const i of [587,591])test('绿怡东路 '+i+' planters sit on the north coping in both profiles',()=>{
  const scene=build(full,i);
  assert.deepEqual(scene,build(mobile,i));
  const {caps,pots,solids,panel,leaves}=scene;
  assert.equal(pots.length,i===587?8:3);
  assert.ok(leaves.length>=pots.length*11*12&&leaves.every(Number.isFinite));
  for(const {x,y,z,r} of pots){
    assert.ok(z<(i===587?-56:-88)&&W.roadGap(x,z)>1);
    assert.ok(caps.some(([,u,v,w,a,b,c])=>Math.abs(x-u)+r<=a/2&&Math.abs(z-w)+r<=c/2&&
      Math.abs(y-v-b)<1e-6));
  }
  if(i===591){
    const [,,y,z,,,d]=panel;
    assert.ok(y>pots[0].y-.25&&Math.abs(z-d/2+91.3)<1e-6);
    assert.ok(solids.some(([x,v,w,h])=>Math.abs(x-pots[0].x)<.01&&w>.3&&Math.abs(v-h/2+91.3)<1e-6));
  }
});

test('the low 六街 line sags between the two shelves with gold tops toward East Road',()=>{
  const {line}=build(full,591);
  const wire=line.filter(q=>q[7]==='#aeafaa');
  assert.equal(wire.length,2);
  assert.ok(wire[0][10]<0&&wire[1][10]>0);
  const tops=line.filter(q=>q[5]===.47);
  assert.equal(tops.length,6);
  assert.equal(new Set(tops.map(q=>q[7])).size,3);
  assert.ok(tops.every(q=>q[1]>=91.67&&q[1]<92.7&&q[2]+q[5]<wire[0][2]));
  assert.ok(line.length<=51);
});
