import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {cutRamps} from '../hongfu-cut.js';
import {cutMingwang} from '../mingwang-terrace.js';
import {compactTerrain} from '../static-vertices.js';
import {segmentDistance} from '../navigation.js';
import {linkLift,linkClear,drive} from '../yihu-link-plan.js';
import {garagePoint as p,garageRing,garageFloor,onGarage,rail,rampLength as L} from '../yihu-garage-plan.js';
import {yihuGarage} from '../yihu-garage.js';

W.setData(raw);W.prepRoads();
const {ground,D}=W;
const estate=W.pts(D.estate[0]),zone=W.pts(D.zones.find(t=>t[0]==='祈福新邨倚湖湾')[3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
const y=(u,s)=>garageFloor(...p(u,s),ground);

test('the graded ramp starts at the apron, clears both axles along the parapets and ends at the portal',()=>{
  for(const u of [-rail+.05,-1.67,0,1.67,rail-.05]){
    assert.ok(Math.abs(y(u,.001)-ground(...p(u,0))-.128)<.001);
    assert.ok(Math.abs(y(u,L-.01)-19.435)<.002);
    for(let s=.01;s<L;s+=.08){
      const [x,z]=p(u,s);
      inside(x,z);
      assert.ok(!W.inWater(x,z)&&W.roadGap(x,z)>5);
      if(s>=.11)assert.ok(Math.abs(y(u,s)-y(u,s-.08))/.08<.201);
    }
    assert.equal(y(u,-.01),undefined);
    assert.equal(y(u,L+.01),undefined);
  }
  for(const side of [-1,1]){
    assert.equal(y(side*(rail+.05),15),undefined);
    for(let s=1;s<L;s+=1)assert.ok(Math.abs(y(side*(rail-.05),s)-y(side*(rail-1.15),s))<.122);
    for(let i=0;i<=80;i++){
      const t=i/80,a=drive.point(20.41+side*2.8,0),b=p(side*2.2,-.001);
      assert.ok(linkLift(a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t)>=.128);
    }
  }
  for(const [X,Z,k] of D.items)if(onGarage(X/10,Z/10,.75))
    assert.ok(k===2&&linkClear({x:X/10,z:Z/10,k}));
});

function probe(mesh){
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  return (u,s)=>{
    const [x,z]=p(u,s);
    ray.ray.origin.set(x,65,z);
    return ray.intersectObject(mesh)[0];
  };
}

test('the localized cut preserves all other terrain samples, tunnel openings and shoulder UVs',()=>{
  const g=W.terrainGeometry(W.terr,W.box);
  cutMingwang(g,W.terr.step,W.box);
  const {count}=g.attributes.position,old=W.terr.H.slice();
  const ray=probe(new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide})));
  const check=[[-3.5,.25],[3.5,13],[-3.5,25],[0,-.4],[0,L+.5]];
  const before=check.map(q=>ray(...q));
  cutRamps(g,W.tunnel,garageRing);
  assert.deepEqual(old,W.terr.H);
  // Every re-triangulated vertex of this opening, including the
  // original corners of all touched DEM triangles, is inside both rings.
  const a=g.attributes.position;
  let n=0;
  for(let i=count;i<a.count;i++)if(a.getZ(i)>0){
    inside(a.getX(i),a.getZ(i));
    assert.ok(Math.abs(ground(a.getX(i),a.getZ(i))-a.getY(i))<.001);
    n++;
  }
  assert.ok(n>20&&n<150);
  for(const compact of [false,true]){
    if(compact)compactTerrain(g);
    for(const u of [-3.19,0,3.19])for(const s of [.035,7,13.6,22.4,L-.04])
      assert.equal(ray(u,s),undefined);
    for(const [i,q] of check.entries()){
      const hit=ray(...q);
      assert.ok(hit.point.distanceTo(before[i].point)<.001&&hit.uv.distanceTo(before[i].uv)<.0001);
    }
    for(const s of [35,924]){
      const {x,z}=W.tunnel.sample(s);
      const r=new T.Raycaster(new T.Vector3(x,80,z),new T.Vector3(0,-1,0));
      assert.equal(r.intersectObject(new T.Mesh(g)).length,0);
    }
  }
});

for(const compact of [true,false])test('the rendered floor follows both wheel tracks and the walls close the three edges, compact='+compact,()=>{
  const walls=[],items=[],v=[];
  yihuGarage({ground,walls,box(){},buf:m=>({quad(a,b,c,d){
    if(m==='lane')v.push(...a,...b,...c,...a,...c,...d);
  }})},items,compact);
  const deck=new T.BufferGeometry();
  deck.setAttribute('position',new T.Float32BufferAttribute(v,3));
  const hit=probe(new T.Mesh(deck));
  for(let s=.02;s<L;s+=.131)for(const u of [-2.68,-.65,.65,2.68]){
    const value=hit(u,s)?.point.y;
    assert.ok(Math.abs(value-y(u,s))<.012,[u,s,value,y(u,s)].join());
  }
  const gap=(u,s)=>Math.min(...walls.map(w=>segmentDistance(...p(u,s),w.slice(0,2),w.slice(2))));
  for(const dir of [-1,1])for(let s=.01;s<L;s+=.2){
    assert.ok(gap(dir*rail,s)<.001);
    if(s<L-.7)assert.ok(gap(dir*2.5,s)>.69);
  }
  for(let u=-3;u<=3;u+=.1){
    assert.ok(gap(u,L)<.001);
    assert.ok(gap(u,0)>.2);
  }
  for(const {x,z} of items)assert.equal(onGarage(x,z,.8),false);
});
