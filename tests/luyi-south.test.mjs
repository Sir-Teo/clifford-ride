import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {compactLuyi,rowWall} from '../luyi-compact.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {firstCourt,firstGardens,pairWalk} from '../luyi-one.js';
import {southWall} from '../luyi-south-plan.js';
import {southRooms,southCover,southLintel} from '../luyi-south.js';
import {qingluPlan} from '../qinglu-elevation.js';

W.setData(data);
W.prepRoads();
const {ground,D}=W,full=luyiSiteIndex(D,W),compact=compactLuyi(roofs,W);
const polys=[D.estate[0],D.zones.find(z=>z[0]==='祈福新邨绿怡居')[3]].map(p=>W.pts(p));
const homes=[...full.values()].filter(t=>t.south);
const check=([x,y,z])=>{
  assert.ok(Number.isFinite(y)&&W.roadGap(x,z)>4.7,[x,y,z].join());
  for(const p of polys)assert.ok(W.inside(p,x,z),[x,y,z].join());
};

test('the two sides of each stair match the original rings and keep their own doors',()=>{
  assert.deepEqual(homes.map(t=>t.south.id),[457,460,479,481,483,485,486,487,489,494,495,496]);
  let n=0,selected=0;
  for(const [roof,t] of compact.houses){
    if(!t.south)continue;
    n++;
    const {id,side,inner,outer,e,wing}=t.south;
    assert.deepEqual(t,full.get(D.buildings[id]));
    const panels=qingluPlan(roof.p,{luyi:t});
    for(const [i,edge] of [[inner,e],[outer,wing]]){
      if(i<0)continue;
      const expected=roof.p[(i+Number(side<0))%roof.p.length];
      assert.deepEqual([edge.x,edge.z],expected);
      assert.equal(rowWall(t,i,75),null);
      assert.equal(panels[i].southFront,southWall(t,i));
      if(panels[i].southFront)selected++;
      else assert.equal(id,496);
      assert.ok(panels[i].cells.every(s=>s==='solid'||s==='stair'));
    }
    assert.equal(panels.flatMap(p=>p.cells).filter(c=>c==='stair').length,1);
    assert.equal(panels[t.door.edge].cells[t.door.bay],'stair');
    for(const p of polys)for(const [x,z] of roof.p)assert.ok(W.inside(p,x,z));
  }
  assert.deepEqual([n,selected],[12,17]);
  const buildings=D.buildings.slice(),record=buildings[481]=buildings[481].slice();
  record[4]=record[4].slice();
  record[4][0]--;
  const stale=luyiSiteIndex({...D,buildings},W);
  assert.ok(!stale.get(record)?.south&&!stale.get(buildings[485])?.south);
});

test('balconies, sheets, railings and the cover stay in the courts and off the door steps',()=>{
  let faces=0,boxes=0,cloth=0,panels=0,owner;
  const fits=[],lit=new Set();
  function corner(p){
    check(p);
    if(owner&&p[1]<owner.door.y+2.13)
      assert.ok(Math.abs(p[0]-owner.door.x)>1.01,[owner.south.id,p].join());
  }
  const env={ground,fits,box(m,x,y,z,w,h,d,c,a=0){
    assert.ok(w>0&&d>0&&h>0&&Number.isFinite(y));
    boxes++;
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      corner([x+u*Math.cos(a)+v*Math.sin(a),y,z+v*Math.cos(a)-u*Math.sin(a)]);
  },buf:m=>({quad(a,b,c,d,n,uv,tint,id){
    for(const p of [a,b,c,d])corner(p);
    const [x,y,z]=b.map((q,i)=>q-a[i]),[X,Y,Z]=c.map((q,i)=>q-a[i]);
    assert.ok((y*Z-z*Y)*n[0]+(z*X-x*Z)*n[1]+(x*Y-y*X)*n[2]>0,[m,a,b,c].join());
    if(m==='dquPane'){
      assert.ok(Number.isInteger(id)&&!lit.has(id));
      lit.add(id);
    }
    if(m==='cloth')cloth++;
    if(m==='courtScreen')panels++;
    faces++;
  }})};
  for(const t of homes){
    owner=t;
    southRooms(env,t);
    if(t.south.side<0)southLintel(env,t.south.x,t.base,t.south.x< -40?73.93:74.56);
  }
  owner=null;
  southCover(env);
  for(const [model,x,y,z] of fits){
    assert.equal(model,3);
    check([x,y,z]);
  }
  assert.deepEqual([lit.size,cloth,panels,fits.length],[162,46,39,38]);
  assert.ok(boxes*24+faces*4<20000,[boxes,faces].join());
});

test('all twelve private branches are clear of the opposite street’s return walls',()=>{
  const walls=[],stairs=[];
  firstGardens({...W,mats:{},fits:[],buf:()=>new W.Buf(),cyl:()=>{},solid:(...v)=>walls.push(v),
    box(m,x,y,z,w,h,d){if(w===3.19&&h===12.74)stairs.push([x,z,d])}},[...full.values()]);
  assert.equal(stairs.length,6);
  for(const t of homes){
    const g=firstCourt(t,ground),[x,z,d]=stairs.find(([x])=>x===g.x);
    assert.ok(z-d/2<t.south.e.z&&z+d/2>t.south.e.z);
    let left=Infinity,right=-Infinity;
    pairWalk({quad(a,b,c,d){
      const lo=Math.min(a[0],c[0]),hi=Math.max(a[0],c[0]);
      const top=Math.min(a[2],c[2]),bottom=Math.max(a[2],c[2]);
      if(Math.abs(top-(g.z-3.091))<1e-5){
        left=Math.min(lo,left);
        right=Math.max(hi,right);
      }
      for(const [X,Z,w,D] of walls)
        assert.ok(hi<=X-w/2||lo>=X+w/2||bottom<=Z-D/2||top>=Z+D/2,
          [t.south.id,lo,hi,top,bottom,X,Z,w,D].join());
    }},g,ground);
    assert.ok(left<=g.e.x&&right>=g.e.x);
    assert.ok(left<=g.x+.862&&right>=g.x-.862);
  }
});
