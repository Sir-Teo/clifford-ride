import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {parkingHeights} from '../parking-pose.js';
import {fitAqu,aquSites} from '../aqu-site.js';

// Compare the Funing pass in isolation. The later loading yard pass
// blends into its eastern edge, so a disabled Funing pass alone is no
// longer the source DEM there. Restore the complete scene below.
const yard=(1226+2350)/12+(-592+1900)/12*392;
const base={...data,terrain:{...data.terrain,h:data.terrain.h.with(yard,487)}};
const reference=(1130+2350)/12+(-280+1900)/12*392;
W.setData({...data,terrain:{...data.terrain,h:base.terrain.h.with(reference,0)}});
const before=W.terr.H;
before[reference]=935/20;
W.setData(base);
const isolated=W.terr.H;
W.setData(data);
W.prepRoads();
const current=W.terr.H,roads=W.roads.slice();

test('Funing is local to the eastern slope and runs before the A terraces are fitted',()=>{
  assert.equal(data.terrain.h[reference],935);
  let n=0;
  for(let i=0;i<isolated.length;i++){
    if(isolated[i]===before[i])continue;
    const x=i%392*12-2350,z=Math.floor(i/392)*12-1900;
    const tunnel=x>=962&&x<=1118&&z>=-652&&z<=-496;
    assert.ok(tunnel||x>=770&&x<=1286&&z>=-580&&z<=-28);
    assert.equal(before[i],Math.fround(data.terrain.h[i]/20));
    assert.ok(Math.abs(isolated[i]-before[i])<11);
    n++;
  }
  assert.equal(n,619); // Includes the added Sixth Street shoulder at (926, −400).
  const fitted=fitAqu(aquSites,W.ground);
  for(const s of W.D.aqu.sites){
    assert.equal(s.base,fitted[s.index].base);
    assert.equal(s.foundation,fitted[s.index].foundation);
    if(s.westBase!=null)assert.ok(Math.abs(s.westBase-s.base)<1);
  }
});

test('the east bend loses its side tilt and the climbing streets still meet it',()=>{
  function peak(H,id,start,end){
    W.terr.H=H;
    const road=roads[id];
    let cross=0,slope=0;
    for(let d=start;d<=end;d+=.25){
      const [x,z,u,v]=W.at(road,d);
      const h=(a,b)=>W.ground(x+u*a+v*b,z+v*a-u*b);
      cross=Math.max(cross,Math.abs(h(0,road.w/2)-h(0,-road.w/2))/road.w);
      slope=Math.max(slope,Math.abs(h(2,0)-h(-2,0))/4);
    }
    return {cross,slope};
  }
  try{
    const bore=peak(current,567,321,410);
    assert.ok(bore.cross<.018&&bore.slope<.105);
    assert.ok(peak(before,567,321,410).slope>.18);
    for(const [id,a,b,old,limit] of [[48,42,584,.27,.021],[689,85,240,.16,.09],
      [567,430,565,.17,.07],[687,336,458,.32,.14]]){
      assert.ok(peak(before,id,a,b).cross>old);
      assert.ok(peak(current,id,a,b).cross<limit);
    }
    for(const [id,start] of [[690,130],[691,150],[259,640],[703,620],[261,620]]){
      const {slope}=peak(current,id,start,roads[id].len);
      assert.ok(slope>.08&&slope<.17);
      assert.ok(slope<peak(before,id,start,roads[id].len).slope);
    }
  }finally{W.terr.H=current}
});

for(const compact of [true,false])test('no terrain through the bends or side streets in '+(compact?'compact':'full'),()=>{
  const streets=[[48,0],[174,450],[689,10],[567,244],[268,0],[692,0],[672,0],
    [687,300],[690,90],[691,120],...[251,259,261,699,700,701,702,703].map(id=>[id,580])];
  for(const key of ['road','lane','kerb','pave','plain','paint'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,...streets.map(([id])=>roads[id]));
  W.makeRoads([],compact);
  const scene=new T.Scene();
  W.flush(scene);
  const X=[],Z=[];
  for(const [id,start] of streets){
    const r=roads[id];
    for(let d=start;d<r.len;d+=.25){
      const [x,z,u,v]=W.at(r,d);
      for(let a=-r.w/2+.15;a<r.w/2-.13;a+=.2){
        X.push(x+v*a);Z.push(z-u*a);
      }
    }
  }
  const Y=parkingHeights(X,Z,scene,{lane:W.mats.lane,road:W.mats.road},W.ground);
  assert.ok(Y.every((y,i)=>y-W.ground(X[i],Z[i])>.01));
});
