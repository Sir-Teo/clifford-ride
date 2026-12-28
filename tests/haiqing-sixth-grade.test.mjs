import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {grid} from '../road-surface.js';
import {restoreMap} from '../map-snapshot.js';
import {sixthGrade} from '../haiqing-sixth-grade.js';
import {annexRing} from '../haiqing-annex-plan.js';

W.setData(data);
W.prepRoads();
const {ground}=W,walk=W.roads[460];
const polygons=[data.estate[0],data.zones[3][3]].map(W.pts);
const inside=(x,z)=>assert.ok(polygons.every(p=>W.inside(p,x,z)),[x,z].join());
const near=(a,b,t=.00001)=>assert.ok(Math.abs(a-b)<t,[a,b].join());

test('海晴六街 keeps its climb with a shallow fall across the tracks and grass margins',()=>{
  assert.equal(walk.n,'海晴六街');
  assert.ok(W.terr.sixth);
  assert.equal(sixthGrade(grid,data),undefined);
  assert.equal(sixthGrade((x,z)=>grid(x,z)+1,W.D),undefined);
  const [a,b]=walk.p[0],[c,d]=walk.p.at(-1);
  near(ground(a,b),grid(a,b));
  near(ground(c,d),grid(c,d));
  near(ground(c,d)-ground(a,b),6.9725);
  let old=0;
  for(let s=0;s<walk.len;s+=.025){
    const [x,z,u,v]=W.at(walk,s);
    const cross=(f,w)=>Math.abs(f(x-v*w,z+u*w)-f(x+v*w,z-u*w))/(2*w);
    old=Math.max(old,cross(grid,1.5));
    near(ground(x,z),grid(x,z),.008);
    assert.ok(cross(ground,1.5)<(s<14?.10:.035));
    assert.ok(cross(ground,2.026)<(s<14?.10:.049));
    for(const w of [-2.026,-1.5,-.65,0,.65,1.5,2.026]){
      const X=x-v*w,Z=z+u*w;
      inside(X,Z);
      near(ground(X+.04*u,Z+.04*v),ground(X,Z),.04*.124);
    }
  }
  assert.ok(old>.136);
});

test('no change to the adjacent roads, parking, annex or six neighbouring buildings',()=>{
  const same=(x,z)=>assert.equal(ground(x,z),grid(x,z));
  for(const i of [457,473,474]){
    const r=W.roads[i];
    for(let s=0;s<r.len;s+=.1){
      const [x,z,u,v]=W.at(r,s);
      if(x< -900||x> -775||z<285||z>331)continue;
      for(let t=-r.w/2;t<=r.w/2+.001;t+=.1)same(x-t*v,z+t*u);
    }
  }
  const rings=[annexRing,...[49,50,51,61,62,63].map(i=>W.D.haiqing.sites[i].p)];
  for(const p of rings)for(const [j,[x,z]] of p.entries()){
    const [X,Z]=p[(j+1)%p.length];
    for(let t=0;t<=1;t+=.01)same(x+t*(X-x),z+t*(Z-z));
  }
  let cars=0;
  for(const [X,Z,k,b] of W.D.items){
    const x=X/10,z=Z/10;
    if(k!==4||x< -891||x> -783||z<293||z>323)continue;
    const sin=Math.sin(b/100),cos=Math.cos(b/100);
    for(let l=-2.65;l<=2.651;l+=.05)for(let w=-1.25;w<=1.251;w+=.05)
      same(x+l*sin+w*cos,z+l*cos-w*sin);
    cars++;
  }
  assert.ok(cars>=5);
});

test('all fine terrain triangles are in 海晴居 and agree with both the bike and the map',()=>{
  const mesh=W.terrainGeometry(W.terr,W.box),p=mesh.attributes.position,ids=mesh.index.array;
  const samples=[];
  for(let j=0;j<ids.length;j+=3){
    const k=ids[j],x=p.getX(k),z=p.getZ(k);
    if(x< -886||x> -790||z<296||z>320)continue;
    const q=Array.from(ids.subarray(j,j+3),i=>[p.getX(i),p.getY(i),p.getZ(i)]);
    const [X,Y,Z]=q[0].map((u,i)=>(u+q[1][i]+q[2][i])/3);
    if(X< -886||X> -790||Z<296||Z>320)continue;
    near(ground(X,Z),Y);
    samples.push([X,Y,Z]);
    for(const [a,,b] of q)inside(a,b);
  }
  mesh.dispose();
  assert.equal(samples.length,2048);
  try{
    restoreMap(structuredClone(map));
    for(const [x,y,z] of samples)near(ground(x,z),y);
  }finally{W.setData(data);W.prepRoads()}
});

for(const compact of [false,true])test('both tracks clear the new bank without a false crest in '+(compact?'compact':'full'),()=>{
  const roads=[...W.roads];
  for(const key of ['pave','plain','road','lane','paint','kerb','laneIron','haiqingLawn'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,walk);
  try{
    W.makeRoads([],compact);
    const {P,I,ni}=W.buf('pave',-795,305);
    let seen=0;
    for(let j=0;j<ni;j+=3){
      const [a,b,c]=Array.from(I.subarray(j,j+3),k=>P.subarray(k*3,k*3+3));
      if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))<.000001)continue;
      seen++;
      for(let u=0;u<=1;u+=.125)for(let v=0;v<=1-u;v+=.125){
        const at=k=>a[k]+u*(b[k]-a[k])+v*(c[k]-a[k]);
        const h=at(1)-ground(at(0),at(2));
        assert.ok(h>.059&&h<.145);
      }
    }
    assert.ok(seen>=600);
  }finally{W.flush(new T.Scene());W.roads.splice(0,W.roads.length,...roads)}
});
