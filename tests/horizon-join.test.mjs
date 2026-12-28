import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries,onShoreWalk} from '../shore-towers.js';
import {courtLift} from '../horizon-courts.js';
import {arms,gardenHeight,joinedCourt} from '../horizon-join.js';
import {segmentDistance} from '../navigation.js';

W.setData(raw);
W.prepRoads();
const {ground,lin,D}=W;
const zone=W.pts(D.zones[14][3]),estate=W.pts(D.estate[0]);
const entries=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)});
const e=entries.find(t=>t.name==='11座'&&t.floors===17).lobby;
const point=(u,d)=>[e.x+u*e.dx-d*e.dz,e.z+u*e.dz+d*e.dx];

test('the 11–12 shared garden stays inside the checkpoints and outside both wings',()=>{
  let tris=0,urns=0,lights=0,stools=0,posts=0;
  const items=[],walls=[];
  function inside(x,z){
    assert.ok(W.inside(zone,x,z)&&W.inside(estate,x,z));
    assert.ok(entries.every(t=>!W.inside(t.p,x,z)));
    assert.ok(W.roadGap(x,z)>2.7);
  }
  const buf=()=>({quad(a,b,c,d,n){
    for(const [x,y,z] of [a,b,c,d]){
      inside(x,z);
      assert.ok(Number.isFinite(y));
    }
    const v=p=>new T.Vector3(...p);
    for(const [q,r] of [[b,c],[c,d]])
      assert.ok(v(q).sub(v(a)).cross(v(r).sub(v(a))).dot(v(n))>1e-8);
    tris+=2;
  }});
  function box(m,x,y,z,w,h,d,c,a){
    assert.ok(Number.isFinite(y+h));
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      inside(x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v);
    if(m==='shoreLens')lights++;
    if(m==='metal')posts++;
    tris+=12;
  }
  function cyl(m,x,y,z,r,h,c,n,R=r){
    for(let k=0;k<n;k++){
      const a=k*2*Math.PI/n;
      inside(x+Math.max(r,R)*Math.cos(a),z+Math.max(r,R)*Math.sin(a));
    }
    if(r===.228)stools++;
    if(r===.221)urns++;
    tris+=4*n;
  }
  joinedCourt({ground,lin,buf,box,cyl,walls},e,items);
  for(const {x,z,lift} of items){
    inside(x,z);
    assert.ok(Number.isFinite(lift));
  }
  assert.deepEqual({urns,lights,stools,posts},{urns:3,lights:2,stools:8,posts:28});
  assert.equal(walls.length,27);
  assert.ok(tris<4200);
});

test('both inclined walks meet the old deck, clear the seats and end against guard walls',()=>{
  const items=[],walls=[],points=[];
  const buf=()=>({quad(a,b,c,d,n){
    if(n[1]===1)points.push(...a,...b,...c,...a,...c,...d);
  }});
  joinedCourt({ground,lin,buf,box(){},cyl(){},walls},e,items);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const mesh=new T.Mesh(g),ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  assert.equal(arms.length,2);
  for(const arm of arms)for(const delta of [-.105,0,.105]){
    const centre=arm+delta;
    let last;
    for(let d=3.41;d> -9.17;d-=.033){
      // Pass 40 cm toward the middle of the deck to clear the seats.
      const u=centre+Math.sign(19-arm)*.405*Math.max(0,Math.min(1,(d+5.06)/.88));
      const [x,z]=point(u,d),h=ground(x,z)+courtLift(e,x,z,ground);
      assert.ok(onShoreWalk(x,z));
      assert.ok(Math.abs(gardenHeight(e,u,d,ground)-h)<.002);
      if(last)assert.ok(Math.abs(h-last)<.006);
      last=h;
      if(d> -8.48)assert.ok(walls.every(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))>.64));
      if(d> -1.16)continue;
      ray.ray.origin.set(x,55,z);
      const y=ray.intersectObject(mesh)[0]?.point.y;
      assert.ok(Math.abs(h-y)<.025,[x,z,h,y].join());
    }
    assert.ok(walls.some(w=>segmentDistance(...point(centre,-9.17),w.slice(0,2),w.slice(2))<.001));
    assert.equal(courtLift(e,...point(centre,-9.25),ground),0);
  }
  assert.equal(courtLift(e,...point(19,-6),ground),0);
});
