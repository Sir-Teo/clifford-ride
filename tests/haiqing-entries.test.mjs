import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {compactHaiqing} from '../haiqing.js';
import {haiqingBalconies} from '../haiqing-balconies.js';
import {remainingBlocks} from '../compact-grounds.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
const sites=W.D.haiqing.sites.filter(s=>s.lane.i===469);

function build(tops=roofs){
  const cells={},boxes=[],pane=new T.MeshStandardMaterial();
  const e={...W,tops:[],fits:[],walls:[],night:[],mats:{glass:pane,dquPane:pane},
    buf:m=>cells[m]??=new W.Buf(),box:(...args)=>boxes.push(args)};
  compactHaiqing(e,tops);
  return {...e,cells,boxes};
}

test('only eight matching six-storey 海晴居 shells on 469 use the detailed compact entry',()=>{
  const {tops,walls,boxes,cells,fits,night}=build();
  assert.deepEqual(tops.map(t=>t.haiqing.index),[17,18,19,20,28,29,31,32]);
  assert.equal(remainingBlocks(roofs,tops).length,roofs.length-8);
  assert.ok(tops.every(t=>t.haiqing.lane.i===469));
  assert.equal(walls.length,160);
  assert.equal(night.length,1);
  assert.ok(cells.kyLight.nv>0&&cells.dquPane.nv>0);
  assert.equal(cells.tile.nv,8*20*4);
  assert.equal(cells.walkupIron.nv,8*2*5*7*4);
  const [first]=roofs.filter(r=>remainingBlocks([r],tops).length===0);
  const changed=structuredClone(first);
  changed.p[0][0]+=.01;
  assert.equal(build([changed,{...first,lo:first.lo-.1},{...first,floors:7}]).tops.length,0);
  let vertices=0;
  for(const {P,nv,U} of Object.values(cells)){
    vertices+=nv;
    assert.ok(P.subarray(0,3*nv).every(Number.isFinite));
    assert.ok(U.subarray(0,2*nv).every(Number.isFinite));
    for(let i=0;i<nv;i++)assert.ok(W.inside(estate,P[3*i],P[3*i+2]));
  }
  assert.ok(vertices<66000);
  assert.ok(boxes.length<2100);
  for(const [,x,,z,w,h,d,,yaw] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      assert.ok(W.inside(estate,x+i*w*Math.cos(yaw)+j*d*Math.sin(yaw),z+j*d*Math.cos(yaw)-i*w*Math.sin(yaw)));
  }
  for(const [kind,x,,z] of fits)assert.ok(kind===3&&W.inside(estate,x,z)&&W.roadGap(x,z)>.5);
});

test('projecting leaves clear the lower lights and every AC lands on a bracket',()=>{
  for(const s of sites){
    const fits=[],shelves=[],leaves=[];
    haiqingBalconies({...W,fits,point:(...p)=>p,windowBay(){},
      block(x,y,z,w,h,d){if(w===.96&&h===.096)shelves.push([x,y+h,z])},
      quad(m,p,c){if(c==='#84a6ac'||c==='#88a9a4')leaves.push(p)}
    },{...s,foundation:-2});
    const wide=s.width/2-s.half>8.5;
    assert.equal(shelves.length,wide?24:12);
    assert.ok(leaves.length>0);
    for(const p of leaves){
      const [l,r,t]=p;
      assert.ok(t[1]-l[1]>1&&l[1]>2.95);
      assert.ok(Math.abs(l[2]-r[2])>.45);
    }
    for(const [,u,y] of fits)
      assert.ok(shelves.some(([x,h])=>Math.abs(x-u)<.001&&Math.abs(y-h-.35)<.001));
  }
});
