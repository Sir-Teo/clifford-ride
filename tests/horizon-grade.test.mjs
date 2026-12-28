import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {grid} from '../road-surface.js';
import {restoreMap} from '../map-snapshot.js';
import {bendMesh} from '../horizon-grade.js';
import {shoreEntries} from '../shore-towers.js';
import {horizonPortico} from '../horizon-west.js';
import {towerCourt} from '../horizon-courts.js';

W.setData(raw);
W.prepRoads();
const estate=W.pts(raw.estate[0]),district=W.pts(raw.zones[14][3]);
const r=W.roads[241],b=W.terr.bend;
const prior=(x,z)=>grid(x,z)-b.offset(x,z);

test('the 4.6 m carriageway loses its steep side slope without flattening the descent',()=>{
  const peak=h=>{
    let across=0,along=0,outer=0;
    for(let j=0;j<=143*40;j++){
      const s=36+j/40,[x,z,u,v]=W.at(r,r.len-s);
      const sample=(q,k=0)=>h(x-q*v+k*u,z+q*u+k*v);
      const roll=Math.abs(sample(2.3)-sample(-2.3))/4.6;
      if(s>167){outer=Math.max(outer,roll);continue}
      across=Math.max(across,roll);
      for(const q of [-2.3,-1.6,0,1.6,2.3]){
        const slope=Math.abs(sample(q,.02)-sample(q,-.02))/.04;
        along=Math.max(along,slope);
      }
    }
    return {along,across,outer};
  };
  const before=peak(prior),after=peak(W.ground);
  assert.ok(before.across>.205&&before.along>.139);
  assert.ok(after.across<.018&&after.along<.13&&after.outer<.05);
  const drop=f=>f(...W.at(r,r.len-36))-f(...W.at(r,r.len-167));
  assert.ok(drop(W.ground)>6.8&&Math.abs(drop(prior)-drop(W.ground))<.27);
  for(const road of [r,W.roads[240]])for(let d=0;d<road.len;d+=.25){
    const s=road.len-d;
    if(road===r&&s>22&&s<194)continue;
    const [x,z,u,v]=W.at(road,d);
    for(const n of [-road.w/2,0,road.w/2])assert.equal(b.north.offset(x-n*v,z+n*u),0);
  }
});

test('all changed north bend triangles are inside both boundaries and share the riding height',()=>{
  const geom=W.terrainGeometry(W.terr,W.box),p=geom.attributes.position,idx=geom.index.array;
  const {north:patch,south}=bendMesh(b,grid,W.box,W.terr.nx+1);
  assert.ok(patch.vertices<3000&&patch.indices/3<5300);
  const {garden,breeze,campus,forecourt}=W.terr;
  const last=p.count-1-south.vertices-garden.vertices-breeze.vertices-campus.vertices-forecourt.vertices;
  const first=last-patch.vertices;
  let changed=0,faces=0;
  for(let i=0;i<idx.length;i+=3){
    if(idx[i]<first||idx[i]>=last)continue;
    faces++;
    const xyz=Array.from(idx.subarray(i,i+3),k=>[p.getX(k),p.getY(k),p.getZ(k)]);
    const [x,y,z]=xyz[0].map((v,k)=>(v+xyz[1][k]+xyz[2][k])/3);
    assert.ok(Math.abs(W.ground(x,z)-y)<.000004);
    if(xyz.every(([a,,c])=>!b.offset(a,c))){
      assert.ok(Math.abs(prior(x,z)-y)<.000004);
      continue;
    }
    changed++;
    for(const [a,,c] of xyz){
      assert.ok(W.inside(estate,a,c)&&W.inside(district,a,c));
      assert.ok(a>1329&&c>211&&c<313);
    }
  }
  geom.dispose();
  assert.ok(changed>3800&&faces<5400);
});

test('the three entrances, court links and roundel stay above every crossed grid edge',()=>{
  const towers=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
    .filter(t=>t.lobby.north);
  assert.equal(towers.length,3);
  let samples=0;
  function check(a,b){
    for(const k of [p=>p[0],p=>p[2],p=>p[0]+p[2]]){
      const i=k(a),j=k(b);
      for(let n=Math.floor(Math.min(i,j))+1;n<Math.max(i,j);n++){
        const [x,y,z]=a.map((v,l)=>v+(b[l]-v)*(n-i)/(j-i));
        assert.ok(y>grid(x,z)+.001,[x,y,z,grid(x,z)].join());
        samples++;
      }
    }
  }
  const buf=m=>({quad(a,b,c,d,N){
    if(m!=='plain'||N[1]!==1)return;
    check(a,b);check(b,c);check(c,d);check(d,a);check(a,c);
  }});
  const env={...W,walls:[],buf,box(){},cyl(){}};
  for(const {lobby:e} of towers){
    horizonPortico(env,e);
    towerCourt(env,e,[],[]);
    for(let u=-3.25;u<3.26;u+=.05)for(const d of [0,1,2.15]){
      const h=grid(e.x+e.dx*u-e.dz*d,e.z+e.dz*u+e.dx*d);
      assert.ok(h<e.base);
    }
  }
  assert.ok(samples>2800);
});

test('the Pages elevation sampler reconstructs the same terrain across the full bend',()=>{
  const samples=[];
  for(let d=22;d<=194;d+=.11){
    const [x,z,u,v]=W.at(r,r.len-d);
    for(const q of [-5,-2.3,0,2.3,4.5]){
      const X=x-v*q,Z=z+u*q;
      samples.push([X,Z,W.ground(X,Z)]);
    }
  }
  try{
    restoreMap(structuredClone(map));
    for(const [x,z,h] of samples)assert.equal(W.ground(x,z),h);
  }finally{W.setData(raw);W.prepRoads()}
});
