import test from 'node:test';
import assert from 'node:assert/strict';
import {Object3D,Vector3} from '../lib/three.module.min.js';
import {placeGardenMelons} from '../finds.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {lobbyIndex,buildLobby} from '../tower-entry.js';
import {shoreEntries,onShoreWalk} from '../shore-towers.js';
import {southLobby,southLift,southCourt} from '../horizon-south.js';
import {horizonPortico,horizonLift} from '../horizon-west.js';

W.setData(raw);
W.prepRoads();
const estate=W.pts(raw.estate[0]),district=W.pts(raw.zones[14][3]);
const towers=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
  .filter(t=>t.lobby.south).sort((a,b)=>a.lobby.x-b.lobby.x);
const point=(e,u,d)=>[e.x+u*e.dx-d*e.dz,e.z+u*e.dz+d*e.dx];
const inside=(x,z)=>{
  assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
  assert.ok(W.roadGap(x,z)>.119,[x,z].join());
};

test('5, 6 and 7 face the interior of the same street in full and compact',()=>{
  const road=W.roads[241];
  let sampled=0;
  for(let d=0;d<road.len;d+=.25){
    const [x,z,dx,dz]=W.at(road,d);
    if(x<1240||x>1426||z<361||z>470)continue;
    for(const w of [-road.w/2,0,road.w/2]){
      const p=[x-w*dz,z+w*dx];
      assert.ok(W.inside(estate,...p)&&W.inside(district,...p));
    }
    sampled++;
  }
  assert.ok(sampled>750);
  const full=lobbyIndex(W.D,W.roads,W);
  assert.deepEqual(towers.map(t=>t.name),['5座','6座','7座']);
  for(const [j,{name,p,lo,top,lobby:e}] of towers.entries()){
    const id=[1153,1151,1152][j];
    assert.equal(southLobby(name,p,id),[6,9,6][j]);
    assert.equal(southLobby(name,p,id+1),-1);
    assert.equal(southLobby(name,p.toReversed()),-1);
    assert.equal(southLobby(name,p),e.edge);
    const t=full(id,p,lo);
    assert.ok(t.horizon&&e.horizon);
    assert.deepEqual([t.x,t.z,t.depth,t.south,t.y],[e.x,e.z,1.82,j+5,e.y]);
    assert.ok(Math.abs(e.apron-[4.82,4.62,10.14][j])<.01);
    assert.ok(Math.abs(top-lo-54.1)<.001);
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%p.length];
      for(let k=0;k<=100;k++)inside(x+(X-x)*k/100,z+(Z-z)*k/100);
    }
    for(const [u,d] of e.outline){
      assert.ok(Math.abs(W.roadGap(...point(e,u,d))-.124)<.001);
      assert.equal(horizonLift(e,...point(e,u*.999,d-.02)),.065);
      assert.equal(horizonLift(e,...point(e,u*.999,d+.02)),0);
    }
  }
});

test('three risers and two sets of double doors below paired balconies and four bay stacks',()=>{
  const items=[],walls=[],scooters=[];
  let tris=0,steps=0,doors=0,rooms=0,rails=0,walks=0;
  for(const {lobby:e,top} of towers){
    const uv=new Map([[e.name,[[0,0],[0,1],[1,1],[1,0]]]]);
    const box=(m,x,y,z,w,h,l,c,a=0)=>{
      assert.ok(w>0&&l>0&&h>0&&Number.isFinite(y));
      tris+=12;
      for(const u of [-w/2,w/2])for(const d of [-l/2,l/2])
        inside(x+u*Math.cos(a)+d*Math.sin(a),z-u*Math.sin(a)+d*Math.cos(a));
      if(m==='lobbyGlass'){
        assert.ok(y>W.ground(x,z));
        doors++;
      }
      if(w===6.702){
        const d=(z-e.z)*e.dx-(x-e.x)*e.dz+l/2;
        for(const u of [-3.3,0,3.3])assert.ok(y+h>W.ground(...point(e,u,d))+.12);
        steps++;
      }
    };
    const buf=m=>({quad(a,b,c,d,n,tex,tint,id){
      tris+=2;
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        assert.ok(Number.isFinite(y)&&y<=top+.001);
      }
      if(m==='blockNumber')assert.equal(tex,uv.get(e.name));
      if(m==='foyer')rails++;
      if(m==='dquPane'){
        assert.ok(id>=0&&id<=65535);
        rooms++;
      }
      if(m!=='plain'||n[1]!==1||a[1]>e.base+4)return;
      for(const t of [[a,b,c],[c,d,a]]){
        const [x,y,z]=t[0].map((v,i)=>(v+t[1][i]+t[2][i])/3);
        const lift=horizonLift(e,x,z)||southLift(e,x,z);
        assert.ok(onShoreWalk(x,z));
        assert.ok(x>1280&&x<1394&&z>393&&z<450);
        assert.ok(!towers.some(t=>W.inside(t.p,x,z)),[x,z].join());
        assert.ok(lift>0&&Math.abs(y-W.ground(x,z)-lift)<.024,[x,z,y,lift].join());
        walks++;
      }
    }});
    const cyl=(m,x,y,z,r,h,c,n)=>{inside(x,z);tris+=4*n};
    const env={...W,box,buf,cyl,walls};
    buildLobby(e,box,buf,uv,W.ground);
    horizonPortico(env,e);
    southCourt(env,e,items,scooters);
  }
  assert.deepEqual([doors,steps,rooms,rails],[12,9,45*14,45*6]);
  assert.equal(scooters.length,4);
  for(const {x,z} of [...items,...scooters]){
    inside(x,z);
    assert.ok(W.roadGap(x,z)>.8);
    assert.ok(!towers.some(t=>W.inside(t.p,x,z)),[x,z].join());
  }
  for(const [x,z,X,Z] of walls)for(let j=0;j<=20;j++)
    assert.ok(W.roadGap(x+(X-x)*j/20,z+(Z-z)*j/20)>.71);
  assert.ok(tris<13000&&walks>1500,[tris,walks].join());
});

test('the melon tray keeps its discovery and rests on the grass beside 6',()=>{
  const e=towers[1].lobby;
  const original={x:1334.15072,z:419.61657};
  assert.equal(horizonLift(e,original.x,original.z),.065);
  const tray={...original,id:'smelonKnock first',k:'melon',m:new Object3D()};
  const other={k:'melon',x:1339,z:418};
  const props=[{...other},{...original,k:'peel'},tray];
  placeGardenMelons(props,W.ground);
  assert.equal(props[2].id,'smelonKnock first');
  assert.deepEqual(props.slice(0,2),[other,{...original,k:'peel'}]);
  assert.deepEqual(tray.home.slice(0,3),tray.m.position.toArray());
  for(const u of [-.65,.65])for(const d of [-.4,.4]){
    const {x,y,z}=tray.m.localToWorld(new Vector3(u,.005,d));
    inside(x,z);
    assert.equal(horizonLift(e,x,z)||southLift(e,x,z),0);
    assert.ok(W.roadGap(x,z)>.8);
    assert.ok(Math.abs(y-W.ground(x,z))<.015);
  }
});
