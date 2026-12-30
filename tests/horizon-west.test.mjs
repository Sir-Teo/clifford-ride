import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {buildLobby,lobbyIndex} from '../tower-entry.js';
import {parkLift} from '../horizon-parking.js';
import {shoreEntries} from '../shore-towers.js';
import {horizonWest,horizonPortico,horizonGarden,horizonLift} from '../horizon-west.js';

W.setData(data);
W.prepRoads();
const district=W.pts(data.zones[14][3]),estate=W.pts(data.estate[0]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
const towers=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
  .filter(t=>t.lobby.horizon&&!t.lobby.north&&!t.lobby.east&&!t.lobby.south).sort((a,b)=>a.lobby.z-b.lobby.z);
const point=(e,u,d)=>[e.x+u*e.dx-d*e.dz,e.z+u*e.dz+d*e.dx];

test('only the west faces of 天湖居 1, 2 and 3 have a two-door colonnade in both profiles',()=>{
  const find=lobbyIndex(W.D,W.roads,W);
  assert.deepEqual(towers.map(t=>t.name),['1座','2座','3座']);
  const west=[1148,1150,1149];
  for(const [i,{p,lo,top,lobby:e}] of towers.entries()){
    assert.equal(e.edge,9);
    assert.ok(horizonWest(e.name,p));
    assert.ok(!horizonWest(e.name,[...p].reverse()));
    assert.ok(!horizonWest('5座',p));
    assert.equal(find(west[i],p,lo).horizon,true);
    assert.equal(find(west[i],p,lo).edge,9);
    assert.ok(Math.abs(top-lo-54.1)<.003);
    for(const [j,[x,z]] of p.entries()){
      const [X,Z]=p[(j+1)%p.length];
      for(let k=0;k<=80;k++)inside(x+(X-x)*k/80,z+(Z-z)*k/80);
    }
  }
  const r=W.roads[241];
  for(let d=0;d<r.len;d+=.2){
    const [x,z,u,v]=W.at(r,d);
    for(const m of [-r.w/2,0,r.w/2]){
      assert.ok(W.inside(estate,x-m*v,z+m*u));
      if(x<1300&&z>258&&z<364)inside(x-m*v,z+m*u);
    }
  }
});

test('six doors and their fanlights sit between two white piers and above the apron',()=>{
  const glass=[],scooters=[],items=[],walls=[],fixtures=[];
  let triangles=0;
  for(const {lobby:e} of towers){
    const letters=new Map([[e.name,[[0,0],[1,0],[1,1],[0,1]]]]);
    let arcs=0,bands=0,joints=0;
    const box=(m,x,y,z,w,h,d)=>{
      triangles+=12;
      if(w===.979&&h===.019)bands++;
      inside(x,z);
      assert.ok(w>0&&h>0&&d>0);
      if(m==='lobbyGlass'){
        assert.ok(y>W.ground(x,z)&&h>2.2);
        glass.push((x-e.x)*e.dx+(z-e.z)*e.dz);
      }
      if(m==='foyer'&&h>1.5)fixtures.push([x,z]);
    };
    const buf=m=>({quad(a,b,c,d,n,uv){
      triangles+=2;
      if(m==='white')joints++;
      if(m==='metal'&&Math.abs(a[1]-b[1])<.04&&Math.abs(a[0]-b[0])<.04&&Math.abs(a[2]-b[2])<.04){
        arcs++;
        for(const [x,y,z] of [a,b,c,d]){
          const u=(x-e.x)*e.dx+(z-e.z)*e.dz;
          const r=Math.hypot(Math.abs(u)-1.883,y-(e.sill??e.y+.327)-3.386);
          assert.ok(Math.min(Math.abs(r-.502),Math.abs(r-.539))<.00001);
        }
      }
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        if(m==='plain'||m==='pave'){
          assert.ok(Math.abs(y-W.ground(x,z)-.065)<.001);
          assert.ok(W.roadGap(x,z)>.10);
        }
      }
      if(m==='blockNumber')assert.deepEqual(uv,letters.get(e.name));
    }});
    const scene={...W,ground:W.ground,buf,box,cyl:(m,x,y,z,r,h)=>{inside(x,z);triangles+=40},walls};
    buildLobby(e,box,buf,letters,W.ground);
    horizonPortico(scene,e);
    horizonGarden(scene,e,items,scooters);
    assert.equal(arcs,e.name==='3座'?40:0);
    assert.equal(bands,e.name==='2座'?10:12);
    assert.equal(joints,20);
    const panes=glass.slice(-4).sort((a,b)=>a-b);
    assert.deepEqual(panes.map(x=>Number(x.toFixed(3))),[-2.431,-1.335,1.335,2.431]);
  }
  assert.equal(glass.length,12);
  assert.equal(fixtures.length,6);
  assert.equal(scooters.length,10);
  assert.ok(triangles<8500,triangles);
  for(const {x,z} of [...items,...scooters]){inside(x,z);assert.ok(W.roadGap(x,z)>.41)}
  for(const [x,z,X,Z] of walls)for(let j=0;j<=20;j++){
    const a=x+(X-x)*j/20,b=z+(Z-z)*j/20;
    inside(a,b);
    assert.ok(W.roadGap(a,b)>.59);
  }
});

test('stone paving follows all three oblique kerbs and the ride surface ends with it',()=>{
  for(const {lobby:e} of towers){
    assert.equal(e.outline.length,17);
    if(e.name==='1座'){
      assert.equal(e.stair.length,5);
      // The separate flight is now part of the planted north/south walks.
      assert.equal(horizonLift(e,...point(e,8.71,5.5)),0);
      assert.ok(parkLift(...point(e,8.71,4.5),W.ground)>.4);
      assert.equal(horizonLift(e,...point(e,8.71,6.99)),0);
    }
    for(const [u,d] of e.outline){
      const gap=W.roadGap(...point(e,u,d));
      assert.ok(Math.abs(gap-.124)<.001,gap);
      const s=u*.999;
      for(const v of [1.8,d-.02])assert.equal(horizonLift(e,...point(e,s,v)),.065);
      assert.equal(horizonLift(e,...point(e,s,d+.02)),0);
    }
    assert.equal(horizonLift(e,...point(e,4.1,2.15)),0);
    assert.equal(horizonLift(e,...point(e,0,1.52)),0);
  }
});
