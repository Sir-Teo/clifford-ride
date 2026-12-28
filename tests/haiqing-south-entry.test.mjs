import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {fitHaiqing,haiqingBlocked} from '../haiqing-site.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {southEntry,southEntryApron} from '../haiqing-service.js';
import {compactHaiqing} from '../haiqing.js';
import {seg} from '../navigation.js';
import {remainingBlocks} from '../compact-grounds.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {D,ground}=W,all=D.haiqing.sites;
const sites=all.filter(southEntry),rest=new Set(remainingBlocks(roofs,sites));
const pane=new T.MeshStandardMaterial(),cells={},boxes=[];
const env={...W,tops:[],fits:[],walls:[],night:[],mats:{glass:pane,dquPane:pane},
  buf:m=>cells[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
compactHaiqing(env,roofs.filter(t=>!rest.has(t)));
const pos=(s,u,v)=>[s.x+u*s.fz+v*s.fx,s.z-u*s.fx+v*s.fz];
const gap=(x,z)=>Math.min(...env.walls.map(e=>seg(x,z,e.slice(0,2),e.slice(2))[0]));
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[3][3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));

test('six matching 海晴居 sections, including balcony ironwork, lamps and hood tiles, stay within both boundaries',()=>{
  assert.equal(data.zones[3][0],'海晴居');
  assert.deepEqual(sites.map(s=>s.index),[64,65,66,67,68,69]);
  assert.equal(env.tops.length,6);
  assert.equal(env.walls.length,6*(20+6));
  assert.equal(cells.tile.nv,504);
  assert.equal(cells.walkupIron.nv,3696);
  assert.ok(cells.dquFoliage.nv>1800);
  assert.equal(boxes.filter(a=>a[4]===.776).length,12);
  let vertices=0;
  for(const {P,nv,U,I,ni} of Object.values(cells)){
    vertices+=nv;
    assert.ok(P.subarray(0,3*nv).every(Number.isFinite));
    assert.ok(U.subarray(0,2*nv).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++)inside(P[i*3],P[i*3+2]);
  }
  assert.ok(vertices<77000&&boxes.length<1850);
  for(const [,x,,z,w,h,d,,yaw] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      inside(x+i*w*Math.cos(yaw)+j*d*Math.sin(yaw),z+j*d*Math.cos(yaw)-i*w*Math.sin(yaw));
  }
  for(const [kind,x,,z] of env.fits){
    inside(x,z);
    assert.ok(kind===3&&W.roadGap(x,z)>.5);
  }
});

test('both patio slabs clear the ground and both wheel tracks reach every recessed door',()=>{
  for(const home of sites){
    const s=fitHaiqing(home,ground),b=s.depth/2;
    const {door,gate,porch,stops,floor,terrace}=entryLevels(s,ground);
    for(const side of [-1,1])for(let v=b;v<=gate-.14;v+=.1)for(let u=1.43;u<s.width/2-.4;u+=.5)
      assert.ok(porch+.023+(terrace-porch)*(gate-.14-v)/(gate-.14-b)-floor(side*u,v)>.18);
    for(const [u,,v] of stops){
      const [x,z]=pos(s,u,v);
      assert.ok(Math.abs(gardenEntryLift(x,z,all,ground)-.155)<1e-5);
    }
    for(const u of [-1.22,-.65,0,.65,1.22]){
      let last;
      for(let v=door+.872;v<s.reach-.12;v+=.05){
        const [x,z]=pos(s,u,v),lift=gardenEntryLift(x,z,all,ground);
        assert.ok(gap(x,z)>(Math.abs(u)>.65 ? .16 : .72));
        assert.ok(lift>.15);
        const h=ground(x,z)+lift;
        if(last!==undefined)assert.ok(Math.abs(h-last)<.03);
        last=h;
      }
    }
  }
  for(let d=0;d<W.roads[459].len;d+=.1){
    const [x,z]=W.at(W.roads[459],d);
    assert.equal(gardenEntryLift(x,z,all,ground),0);
  }
});

test('avoid the generated bin pair across gate 65 and leave existing vehicles and plants clear',()=>{
  assert.ok(southEntryApron(-757.83,317.3,all));
  assert.ok(!southEntryApron(-762,317.3,all));
  assert.ok(!southEntryApron(-757.83,305.7,all));
  for(const [X,Z,k,S] of D.items){
    const x=X/10,z=Z/10,s=S/100;
    if(x< -793||x> -640||z<314||z>333||haiqingBlocked({x,z,k,s}))continue;
    assert.ok(gap(x,z)>(k===4?3.1:k===2?s+.12:1.1),[x,z,k]);
  }
});
