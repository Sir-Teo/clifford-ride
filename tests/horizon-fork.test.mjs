import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries,onShoreWalk} from '../shore-towers.js';
import {courtLift} from '../horizon-courts.js';
import {walks,forkLift,branchPoint,forkGarden} from '../horizon-fork.js';
import {gardenReturn} from '../horizon-returns.js';
import {segmentDistance} from '../navigation.js';

W.setData(raw);
W.prepRoads();
const {ground,lin,D}=W;
const zone=W.pts(D.zones[14][3]),estate=W.pts(D.estate[0]);
const entries=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)});
const blocks=entries.filter(t=>t.floors===17);
const e=blocks.find(t=>t.name==='12座').lobby;
const point=(u,d)=>[e.x+u*e.dx-d*e.dz,e.z+u*e.dz+d*e.dx];

function build(){
  let tris=0,lights=0,samples=0;
  const walls=[],items=[],deck=[];
  function inside(x,z){
    assert.ok(W.inside(zone,x,z)&&W.inside(estate,x,z));
    assert.ok(blocks.every(t=>!W.inside(t.p,x,z)));
    assert.ok(W.roadGap(x,z)>6.7);
  }
  const buf=m=>({quad(a,b,c,d,n,uv,rgb){
    for(const [x,y,z] of [a,b,c,d]){
      inside(x,z);
      assert.ok(Number.isFinite(y));
    }
    const v=p=>new T.Vector3(...p);
    for(const [q,r] of [[b,c],[c,d]])
      assert.ok(v(q).sub(v(a)).cross(v(r).sub(v(a))).dot(v(n))>1e-8);
    if(n[1]===1)deck.push(...a,...b,...c,...a,...c,...d);
    tris+=2;
  }});
  function cyl(m,x,y,z,r,h,c,n){
    assert.ok(Number.isFinite(y+h));
    if(m==='shoreLens')lights++;
    for(let k=0;k<n;k++){
      const a=k*2*Math.PI/n;
      inside(x+r*Math.cos(a),z+r*Math.sin(a));
    }
    tris+=4*n;
  }
  forkGarden({ground(x,z){samples++;return ground(x,z)},lin,buf,cyl,walls},e,items);
  for(const {x,z,lift} of items){
    inside(x,z);
    if(lift>2)continue; // canopy
    const u=(x-e.x)*e.dx+(z-e.z)*e.dz,d=(z-e.z)*e.dx-(x-e.x)*e.dz;
    for(const v of [-.38,0,.38])assert.equal(forkLift(u+v,d),0);
  }
  assert.equal(lights,2);
  assert.equal(walls.length,48);
  assert.ok(tris<1900,tris);
  assert.ok(samples<1200,samples);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(deck,3));
  const mesh=new T.Mesh(g),ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  return {walls,level(x,z){
    ray.ray.origin.set(x,55,z);
    return ray.intersectObject(mesh)[0]?.point.y;
  }};
}

test('all three branches share the street approach, clear the lamps and support the bicycle',()=>{
  const {walls,level}=build();
  assert.equal(walks.length,4);
  for(const b of walks){
    for(const k of [.1,.432,.5,.568,.9]){
      let prev;
      for(let i=0;i<100;i++){
        const [u,d]=branchPoint(b,(i+.5)/100,k),[x,z]=point(u,d);
        const lift=courtLift(e,x,z,ground),y=level(x,z);
        assert.ok(onShoreWalk(x,z));
        assert.ok(lift>=.044&&lift<=.312);
        assert.ok(Math.abs(ground(x,z)+lift-y)<.009,[x,z,lift,ground(x,z),y].join());
        if(prev)assert.ok(Math.abs(y-prev)<.054);
        if(k>.4&&k<.6)
          assert.ok(walls.every(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))>.625));
        prev=y;
      }
    }
  }
  for(const b of walks.slice(1)){
    const [u,d]=branchPoint(b,0);
    for(const offset of [-.005,.005])assert.equal(forkLift(u,d+offset),.044);
    const [U,D]=branchPoint(b,1);
    assert.equal(forkLift(U,D-.113),0);
  }
});

test('the 13座 incline ends on its diagonal sill and follows both sides independently',()=>{
  const b=walks[3];
  for(let i=1;i<100;i++){
    const t=i/100;
    const [u,d]=branchPoint(b,1,t);
    assert.equal(forkLift(u,d),.044);
    assert.equal(forkLift(u,d-.00001),0);
    for(const side of [0,1]){
      const [x,z]=branchPoint(b,t,side);
      assert.equal(forkLift(x,z),.044);
      const sign=side?1:-1;
      assert.equal(forkLift(x-sign*.001,z),.044);
      assert.equal(forkLift(x+sign*.001,z),0);
    }
  }
});

for(const compact of [false,true])test('both side walks meet their service openings, compact='+compact,()=>{
  for(const [name,i,b] of [['12座',11,walks[1]],['13座',7,walks[3]]]){
    const {p,lo,top}=blocks.find(t=>t.name===name);
    const [x,z]=point(...branchPoint(b,.9999));
    const y=ground(x,z)+courtLift(e,x,z,ground);
    let matched=0;
    const buf=m=>({quad(a,b,c,d){
      if(m!=='plain'||Math.abs(c[1]-b[1]-2.129)>.001)return;
      const [X,Y,Z]=a.map((v,k)=>(v+b[k])/2);
      assert.ok(Math.hypot(x-X,z-Z)<.035,[x,z,X,Z].join());
      assert.ok(Math.abs(y-Y)<.015,[y,Y].join());
      matched++;
    }});
    assert.ok(gardenReturn({ground,lin,buf},name,p,i,lo,top,compact));
    assert.equal(matched,1);
  }
});
