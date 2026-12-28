import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {buildLobby,lobbyIndex} from '../tower-entry.js';
import {parkLift} from '../horizon-parking.js';
import {shoreEntries,onShoreWalk} from '../shore-towers.js';
import {horizonPortico,horizonGarden,horizonLift} from '../horizon-west.js';
import {northLobby,lobbyTerrace} from '../horizon-bend.js';
import {towerCourt,courtLift} from '../horizon-courts.js';

W.setData(raw);
W.prepRoads();
const estate=W.pts(raw.estate[0]),district=W.pts(raw.zones[14][3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
const point=(e,u,d)=>[e.x+u*e.dx-d*e.dz,e.z+u*e.dz+d*e.dx];
const towers=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
  .filter(t=>t.lobby.north).sort((a,b)=>a.lobby.z-b.lobby.z);

test('the surveyed north bend uses three street-facing pairs in both profiles',()=>{
  const entry=lobbyIndex(W.D,W.roads,W);
  assert.deepEqual(towers.map(t=>t.name),['13座','12座','11座']);
  for(const [j,{name,p,lo,top,lobby:e}] of towers.entries()){
    const id=[1147,1145,1146][j],edge=[9,9,6][j];
    const full=entry(id,p,lo);
    assert.equal(northLobby(name,p,id),edge);
    assert.equal(northLobby(name,p,id+1),-1);
    assert.equal(northLobby(name,p.toReversed()),-1);
    assert.equal(e.edge,edge);
    assert.equal(full.edge,edge);
    assert.ok(full.north&&full.horizon&&e.horizon);
    assert.equal(lo,[29.41,27.45,25.68][j]);
    assert.ok(Math.abs(top-lo-54.1)<.002);
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%p.length];
      for(let k=0;k<=100;k++)inside(x+(X-x)*k/100,z+(Z-z)*k/100);
    }
  }
});

test('five guarded terrace points clear the thresholds and preserve the bend grade',()=>{
  assert.equal(W.D.shore.north,true);
  const before=W.terr.H.slice();
  assert.equal(lobbyTerrace(W.terr,[-2350,2350,-1900,1900]),false);
  assert.deepEqual(W.terr.H,before);
  for(const [x,z] of [[1358,260],[1382,284],[1394,284],[1418,296],[1430,296]]){
    inside(x,z);
    for(let u=-12;u<=12;u+=.5)for(let v=-12;v<=12;v+=.5)
      assert.ok(W.inside(estate,x+u,z+v));
  }
  const r=W.roads[241],half=r.w/2;
  for(const s of [-half,0,half]){
    let prev;
    for(let d=0;d<r.len;d+=.25){
      const [x,z,u,v]=W.at(r,d),X=x-s*v,Z=z+s*u,h=W.ground(X,Z);
      if(x>1340&&x<1450&&z>225&&z<318){
        inside(X,Z);
        assert.ok(Math.abs(h-prev)*4<.141);
        assert.ok(Math.abs(W.ground(x-v*half,z+u*half)-W.ground(x+v*half,z-u*half))/r.w<.207);
      }
      prev=h;
    }
  }
});

test('doors, seating, palms and herb beds are on the garden side of the kerb',()=>{
  const items=[],scooters=[],walls=[],glass=[];
  let tris=0;
  for(const {lobby:e} of towers){
    const letters=new Map([[e.name,[[0,0],[1,0],[1,1],[0,1]]]]);
    const box=(m,x,y,z,w,h,d,c,a=0)=>{
      tris+=12;
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
        const X=x+Math.cos(a)*u+Math.sin(a)*v,Z=z-Math.sin(a)*u+Math.cos(a)*v;
        inside(X,Z);
        assert.ok(W.roadGap(X,Z)>.09,[e.name,X,Z].join());
      }
      if(m==='lobbyGlass'){
        assert.ok(y>W.ground(x,z)&&h>2.2);
        glass.push((x-e.x)*e.dx+(z-e.z)*e.dz);
      }
    };
    const buf=m=>({quad(a,b,c,d,n,uv){
      tris+=2;
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        assert.ok(W.roadGap(x,z)>.10);
        if(m==='plain')assert.ok(!towers.some(t=>W.inside(t.p,x,z)));
      }
      if(m==='blockNumber')assert.deepEqual(uv,letters.get(e.name));
    }});
    const cyl=(m,x,y,z,r,h)=>{inside(x,z);assert.ok(W.roadGap(x,z)>r);tris+=40};
    const scene={...W,buf,box,cyl,walls};
    buildLobby(e,box,buf,letters,W.ground);
    horizonPortico(scene,e);
    horizonGarden(scene,e,items,scooters);
    towerCourt(scene,e,items,scooters);
    const panes=glass.slice(-4).sort((a,b)=>a-b);
    assert.deepEqual(panes.map(x=>+x.toFixed(3)),[-2.431,-1.335,1.335,2.431]);
  }
  assert.equal(glass.length,12);
  assert.equal(scooters.length,3);
  for(const {x,z,s} of scooters){
    const c=Math.cos(s),a=Math.sin(s);
    for(const u of [-.412,.412])for(const v of [-.972,.972]){
      const X=x+c*u+a*v,Z=z-a*u+c*v;
      inside(X,Z);
      assert.equal(parkLift(X,Z,W.ground),0);
      assert.ok(!towers.some(t=>W.inside(t.p,X,Z)));
    }
  }
  assert.ok(tris<11000,tris);
  for(const {x,z} of [...items,...scooters]){inside(x,z);assert.ok(W.roadGap(x,z)>.9)}
  for(const [x,z,X,Z] of walls)for(let j=0;j<=20;j++){
    const a=x+(X-x)*j/20,b=z+(Z-z)*j/20;
    inside(a,b);
    assert.ok(W.roadGap(a,b)>.7);
  }
});

test('every portico and garden approach ends on the near kerb, including the short walk at 13座',()=>{
  for(const {lobby:e} of towers){
    const c=e.court;
    for(const [u,d] of e.outline){
      assert.ok(Math.abs(W.roadGap(...point(e,u,d))-.124)<.001);
      assert.equal(horizonLift(e,...point(e,u*.999,d-.02)),.065);
      assert.equal(horizonLift(e,...point(e,u*.999,d+.02)),0);
    }
    const lift=(u,d)=>courtLift(e,...point(e,u,d),W.ground);
    for(const [i,d] of c.edge.entries()){
      const u=c.m+(i-.5)*1.72;
      assert.ok(Math.abs(W.roadGap(...point(e,u,d))-.127)<.001);
      assert.equal(lift(c.m+(i-.5)*1.71,d-.05),.072);
      assert.equal(lift(c.m+(i-.5)*1.71,d+.05),0);
    }
    for(let d=c.a+.01;d<Math.min(...c.edge);d+=.1){
      assert.ok(onShoreWalk(...point(e,c.m,d)));
      assert.ok(lift(c.m,d)>=.072);
    }
    if(c.walk){
      assert.equal(lift(21.836,8.302),.065);
      assert.equal(lift(21.836,12),.044);
      assert.equal(lift(21.836,14.4),0);
    }
    if(e.name==='11座')for(let j=0;j<8;j++){
      assert.equal(lift(8.445,.522+.82*j),.067);
      assert.equal(lift(8.445,.84+.82*j),0);
    }
  }
});
