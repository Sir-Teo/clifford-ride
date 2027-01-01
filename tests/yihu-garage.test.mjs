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

test('the two rows of paint and inset border face the approach and fit the blue board',()=>{
  const [X,Z]=p(3.914,.139),[x,z]=p(3.914,-.861);
  const front=new T.Vector3(x-X,0,z-Z),marks=[];
  let board;
  yihuGarage({ground,walls:[],box(m,x,y,z,w,h,d,c){
    if(c==='#143a6f')board={y,w,h};
  },buf:()=>({quad(a,b,c,d,n){
    if(front.dot(new T.Vector3(...n))>.999&&Math.hypot(a[0]-X,a[2]-Z)<.46)
      marks.push([a,b,c,d].map(q=>new T.Vector3(...q)));
  }})},[],false);
  assert.equal(marks.length,4+2*7*5);
  const origin=new T.Vector3(X,board.y,Z);
  for(const [a,b,c,d] of marks){
    assert.ok(b.clone().sub(a).cross(d.clone().sub(a)).dot(front)>0);
    for(const v of [a,b,c,d]){
      v.sub(origin);
      assert.ok(Math.abs(front.dot(v))<1e-7);
      assert.ok(Math.hypot(v.x,v.z)<board.w/2&&v.y>0&&v.y<board.h);
    }
  }
  const strokes=marks.filter(([a,,c])=>a.distanceTo(c)<.1);
  for(const side of [-1,1])
    assert.equal(strokes.filter(([a])=>side*(a.y-board.h/2)>.05).length,35);
});

test('both overhanging caps meet at the grade break and expose the shaded underside',()=>{
  const [X,Z]=p(0,0),[x,z]=p(0,1),spans=[];
  const local=([a,h,b])=>[Math.abs((a-X)*(z-Z)-(b-Z)*(x-X)),(a-X)*(x-X)+(b-Z)*(z-Z),h];
  yihuGarage({ground,walls:[],box(){},buf:()=>({quad(a,b,c,d,n){
    if(Math.abs(n[1])<.98||Math.hypot(c[0]-a[0],c[2]-a[2])<8)return;
    const [A,B,D]=[a,b,d].map(v=>new T.Vector3(...v));
    assert.ok(B.sub(A).cross(D.sub(A)).normalize().dot(new T.Vector3(...n))>.99999);
    const pts=[a,b,c,d].map(local);
    const us=pts.map(q=>q[0]),ss=pts.map(q=>q[1]);
    assert.ok(Math.abs(Math.min(...us)-3.035)<1e-6&&Math.abs(Math.max(...us)-3.473)<1e-6);
    spans.push([Math.min(...ss),Math.max(...ss),Math.sign(n[1])].map(v=>Math.round(v*10)/10||0));
  }})},[],false);
  const half=[[0,9,1],[0,9,-1],[9,L,1],[9,L,-1]];
  assert.deepEqual(spans.sort(),half.concat(half).sort());
});

test('the drain has two rows of open slots divided by a continuous raised spine',()=>{
  const [X,Z]=p(0,0),[x,z]=p(0,1),verts=[];
  yihuGarage({ground,walls:[],box(){},buf:m=>({quad(a,b,c,d,n){
    if(m==='lane')assert.ok(Math.abs(Math.hypot(...n)-1)<1e-8);
    const s=(a[0]-X)*(x-X)+(a[2]-Z)*(z-Z);
    if(m!=='plain'||s<.06||s>.402||n[1]<.95)return;
    assert.ok(Math.abs(Math.hypot(...n)-1)<1e-8);
    verts.push(...a,...b,...c,...a,...c,...d);
  }})},[],false);
  assert.equal(verts.length/9,142);
  const grate=new T.BufferGeometry();
  grate.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  const hit=probe(new T.Mesh(grate));
  const gap=(u,s)=>hit(u,s).point.y-y(u,s);
  for(let i=0;i<66;i++){
    const u=3.08*(i/33-1);
    for(const s of [.15,.31]){
      const bar=gap(u+.004,s),slot=gap(u+.046,s);
      assert.ok(bar>slot+.004&&slot>.008);
      const shoulder=gap(u+.014,s);
      assert.ok(i%6?shoulder<bar-.004:Math.abs(shoulder-bar)<.001);
    }
    for(const s of [.071,.231,.392])assert.ok(gap(u+.046,s)>.022);
  }
});
