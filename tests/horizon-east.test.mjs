import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {lobbyIndex,buildLobby} from '../tower-entry.js';
import {shoreEntries,onShoreWalk} from '../shore-towers.js';
import {eastLobby,eastHall,eastLift} from '../horizon-east.js';

W.setData(raw);
W.prepRoads();
const district=W.pts(raw.zones[14][3]),estate=W.pts(raw.estate[0]);
const inside=(x,z)=>{
  assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
  assert.ok(W.roadGap(x,z)>.119,[x,z].join());
};
const towers=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
  .filter(t=>t.lobby.east).sort((a,b)=>a.lobby.z-b.lobby.z);
const point=(e,u,d)=>[e.x+e.dx*u-e.dz*d,e.z+e.dz*u+e.dx*d];

test('only the three interior east façades use the new entrances in either mode',()=>{
  assert.deepEqual(towers.map(t=>t.name),['10座','9座','8座']);
  const full=lobbyIndex(W.D,W.roads,W);
  for(const [i,{name,p,lo,lobby:e}] of towers.entries()){
    const bi=[1144,1142,1143][i],edge=[9,2,13][i];
    assert.equal(e.edge,edge);
    assert.equal(eastLobby(name,p,bi),e.east);
    assert.equal(eastLobby(name,p,bi+1),undefined);
    assert.equal(eastLobby(name,p.toReversed()),undefined);
    const entry=full(bi,p,lo);
    assert.equal(entry.edge,e.edge);
    assert.equal(entry.x,e.x);
    assert.equal(entry.z,e.z);
    assert.equal(entry.sill,e.sill);
    assert.equal(entry.east.shift,[0,-9.45,9.45][i]);
    for(const [j,[x,z]] of p.entries()){
      const [X,Z]=p[(j+1)%p.length];
      for(let k=0;k<=128;k++)inside(x+(X-x)*k/128,z+(Z-z)*k/128);
    }
  }
  const [,a,b]=towers.map(t=>t.lobby);
  const span=Math.hypot(a.x-b.x,a.z-b.z);
  assert.ok(span>17.5&&span<17.65);
});

test('both porch styles, stairs, glass panes and stone strips clear the road',()=>{
  const items=[],scooters=[],walls=[];
  let panes=0,lights=0,posts=0,tris=0,steps=0,paths=0,walks=0;
  for(const {lobby:e} of towers){
    const letters=new Map([[e.name,[[0,0],[0,1],[1,1],[1,0]]]]);
    const box=(m,x,y,z,w,h,l,c,a=0)=>{
      tris+=12;
      assert.ok(w>0&&h>0&&l>0&&Number.isFinite(y));
      for(const u of [-w/2,w/2])for(const d of [-l/2,l/2])
        inside(x+u*Math.cos(a)+d*Math.sin(a),z-u*Math.sin(a)+d*Math.cos(a));
      if(m==='lobbyGlass'){
        assert.ok(y>W.ground(x,z));
        assert.equal(y,e.sill);
        panes++;
      }
      if(c==='#a5d9db')lights++;
      if(w===6.69&&h===.031)steps++;
    };
    const buf=m=>({quad(a,b,c,d,N,uv){
      tris+=2;
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        assert.ok(Number.isFinite(y));
      }
      if(m==='blockNumber')assert.equal(uv,letters.get(e.name));
      if((m!=='plain'&&m!=='yihuBond')||N[1]!==1)return;
      for(const t of [[a,b,c],[c,d,a]]){
        const [x,y,z]=t[0].map((v,i)=>(v+t[1][i]+t[2][i])/3);
        assert.ok(x>1418&&x<1486&&z>304&&z<425);
        const h=W.ground(x,z),rise=eastLift(e,x,z,W.ground);
        assert.ok(y>h+.049);
        assert.ok(rise>0&&Math.abs(y-h-rise)<.023,[x,z,y-h,rise].join());
        paths++;
      }
    }});
    const cyl=(m,x,y,z,r,h,c,n)=>{
      inside(x,z);
      tris+=n*4;
      if(r===.049)posts++;
    };
    buildLobby(e,box,buf,letters,W.ground);
    eastHall({...W,box,buf,cyl,walls},e,items,scooters);
    for(const [u,d] of e.outline){
      assert.ok(Math.abs(W.roadGap(...point(e,u,d))-.126)<.0002);
      assert.ok(eastLift(e,...point(e,u*.999,d-.03),W.ground)>0);
      assert.equal(eastLift(e,...point(e,u*.999,d+.03),W.ground),0);
      assert.ok(onShoreWalk(...point(e,u*.999,d-.03)));
    }
    if(e.walks){
      for(const part of e.walks)for(const [j,d] of part.edge.entries()){
        const u=part.a+(part.b-part.a)*j/(part.edge.length-1);
        assert.ok(Math.abs(W.roadGap(...point(e,u*Math.sign(e.east.shift),d))-.126)<.0002);
        walks++;
      }
    }else{
      assert.equal(e.stones.length,2);
      for(const {u,count} of e.stones)for(let i=0;i<count;i++){
        assert.equal(eastLift(e,...point(e,u,.4+i*.667),W.ground),.074);
        assert.equal(eastLift(e,...point(e,u,.72+i*.667),W.ground),0);
      }
    }
  }
  assert.deepEqual([panes,lights,steps,posts],[12,24,3,6]);
  assert.ok(tris<11500&&paths>2200&&walks>90,[tris,paths,walks].join());
  assert.equal(scooters.length,6);
  for(const {x,z} of [...items,...scooters]){
    inside(x,z);
    assert.ok(W.roadGap(x,z)>1);
  }
  for(const [x,z,X,Z] of walls)for(let i=0;i<=24;i++)
    assert.ok(W.roadGap(x+(X-x)*i/24,z+(Z-z)*i/24)>.55);
});
