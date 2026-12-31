import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {frontageIndex} from '../compact-frontages.js';
import {bquApproaches,bquAprons,bquGate} from '../bqu-gardens.js';

W.setData(data);
W.prepRoads();
const match=frontageIndex(W.D,roofs);
const front=new Map();
for(const roof of roofs){
  const row=match(roof);
  if(roof.terrace&&row)front.set(row.s,roof.p.slice(2,4));
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,[a,b].join());

for(const name of ['aqu','bqu'])test(name+' compact ramps overlap every terrace and preserve both kerb corners',()=>{
  const {sites}=W.D[name],bins={};
  bquAprons({...W,buf:m=>bins[m]??=new W.Buf()},sites);
  const {entries}=bquApproaches(sites,W.ground);
  const {nv,P}=bins.pave;
  assert.equal(nv,8*sites.length);
  for(const s of sites){
    const {s:site,start,end,surface,centre}=entries[s.index];
    assert.equal(site,s);
    const depth=(x,z)=>(z-s.z-(x-s.x)*s.slope)*s.side;
    for(const [x,z] of front.get(s))assert.ok(depth(x,z)>start&&depth(x,z)<start+.07);
    const {half}=bquGate(s);
    for(const [j,side] of [[0,-1],[1,-1],[2,1],[3,1],[4,-1],[5,-1],[6,1],[7,1]]){
      const i=s.index*24+j*3,u=centre+side*half;
      const v=j===0||j===3?start:j===5||j===6?
        (s.apron?s.apron(u):s.kerb(u)-(s.road===4?2.1:0)):end;
      near(P[i],s.x+u);
      near(depth(P[i],P[i+2]),v);
      near(P[i+1],surface(u,v));
    }
  }
});
