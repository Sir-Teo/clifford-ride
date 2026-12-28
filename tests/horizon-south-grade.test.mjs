import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {grid} from '../road-surface.js';
import {restoreMap} from '../map-snapshot.js';
import {horizonGrade,bendMesh} from '../horizon-grade.js';
import {shoreEntries} from '../shore-towers.js';
import {horizonPortico} from '../horizon-west.js';
import {southCourt} from '../horizon-south.js';
import {exitPlan,mouth} from '../horizon-south-drive.js';

W.setData(raw);W.prepRoads();
const {D,terr,roads,ground}=W,r=roads[241],b=terr.bend;
const zone=W.pts(D.zones[14][3]),estate=W.pts(D.estate[0]);
const before=(x,z)=>ground(x,z)-b.south.offset(x,z);
function point(s){
  const [x,z,u,v]=W.at(r,s);
  return (n,d=0)=>[x+v*n+u*d,z-u*n+v*d];
}

test('the tilt across the whole 7座 entrance eases without a step in the approach',()=>{
  function check(start,end,h){
    let roll=0,along=0,bank=0;
    for(let s=start;s<end;s+=.01){
      const p=point(s);
      roll=Math.max(roll,Math.abs(h(...p(2.3))-h(...p(-2.3)))/4.6);
      for(const t of [-2.3,-1.6,0,1.6,2.3]){
        along=Math.max(along,Math.abs(h(...p(t,.01))-h(...p(t,-.01)))/.02);
        bank=Math.max(bank,Math.abs(h(...p(t+.01))-h(...p(t-.01)))/.02);
      }
    }
    return {roll,along,bank};
  }
  const approach=check(263,329,ground),prior=check(263,329,before);
  assert.ok(prior.roll>.14&&approach.roll<.03&&approach.bank<.031&&approach.along<.025);
  const old=check(330,349,before),core=check(330,349,ground);
  assert.ok(old.roll>.152&&core.roll<.029&&core.along<.023&&core.bank<.031);
  const entrance=check(343.356,350.953,ground);
  assert.ok(entrance.roll<.04&&entrance.bank<.045);
  assert.ok(check(317,363,ground).along<.085);
  const shifted=structuredClone(r.p);
  shifted[22][0]+=.1;
  assert.ok(!horizonGrade(before,shifted).south.delta.some(Boolean));
});

test('the gate road, the cart pad and all garage deck samples retain their heights',()=>{
  for(const i of [240,241,242]){
    const road=roads[i];
    for(let d=0;d<road.len;d+=.08){
      if(road===r&&d>251.86&&d<363.09)continue;
      const [x,z,u,v]=W.at(road,d);
      for(let k=-10;k<=10;k++){
        const n=k*road.w/20;
        assert.equal(b.south.offset(x+v*n,z-u*n),0,[i,d,n].join());
      }
    }
  }
  const {p,w,L,height}=exitPlan;
  for(let j=-12;j<=12;j++){
    const u=j*w/12;
    for(let d=mouth(u);d<L+.03;d+=.047){
      assert.equal(b.south.offset(...p(u,d)),0);
      assert.equal(height(u,d,ground),height(u,d,before));
    }
  }
});

test('the southern mesh stays inside both boundaries and shares the exact road sampler',()=>{
  const g=W.terrainGeometry(terr,W.box),p=g.attributes.position,idx=g.index.array;
  const {south}=bendMesh(b,grid,W.box,terr.nx+1);
  const last=p.count-1-terr.garden.vertices-terr.breeze.vertices-terr.campus.vertices-terr.forecourt.vertices;
  const first=last-south.vertices;
  assert.ok(south.vertices<1850&&south.indices/3<3320);
  let count=0,changed=0;
  for(let i=0;i<idx.length;i+=3){
    if(idx[i]<first||idx[i]>=last)continue;
    const xyz=Array.from(idx.subarray(i,i+3),v=>[p.getX(v),p.getY(v),p.getZ(v)]);
    count++;
    const [x,y,z]=xyz[0].map((v,j)=>(v+xyz[1][j]+xyz[2][j])/3);
    assert.ok(Math.abs(ground(x,z)-y)<.000004);
    if(xyz.every(([a,,c])=>!b.south.offset(a,c))){
      assert.ok(Math.abs(before(x,z)-y)<.000004);
      continue;
    }
    for(const [a,,c]of xyz){
      assert.ok(a>=1280&&a<=1384&&c>=401&&c<=453);
      assert.ok(W.inside(estate,a,c)&&W.inside(zone,a,c));
    }
    changed++;
  }
  g.dispose();
  assert.equal(changed,2379);
  assert.equal(count,3336);
});

test('both entrances, the cross walk and the shared garden spur stay clear of every crossed grid plane',()=>{
  const pair=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
    .filter(t=>[6,7].includes(t.lobby.south));
  let count=0;
  const check=(a,b)=>{
    for(const project of [q=>q[0],q=>q[2],q=>q[0]+q[2]]){
      const l=project(a),r=project(b);
      for(let k=Math.floor(Math.min(l,r))+1;k<Math.max(l,r);k++){
        const [x,y,z]=a.map((v,i)=>v+(b[i]-v)*(k-l)/(r-l));
        assert.ok(y>ground(x,z)+.035,[x,y,z].join());
        count++;
      }
    }
  };
  const buf=m=>({quad(a,b,c,d,n){
    if(m==='plain'&&n[1]===1){
      check(a,b);check(b,c);check(c,d);check(d,a);check(a,c);
    }
  }});
  const env={...W,walls:[],buf,box(){},cyl(){}};
  for(const {lobby:e}of pair){
    horizonPortico(env,e);
    southCourt(env,e,[],[]);
  }
  assert.ok(count>7400);
});

test('the Pages map and the rider use the same southern bend height',()=>{
  const probes=[];
  for(let s=250;s<365;s+=.113){
    const p=point(s);
    for(const t of [-4.78,-2.3,0,2.3,3.67,5.6,7.6]){
      const q=p(t);
      probes.push([...q,ground(...q)]);
    }
  }
  try{
    restoreMap(structuredClone(map));
    for(const [x,z,h] of probes)assert.equal(W.ground(x,z),h);
  }finally{W.setData(raw);W.prepRoads()}
});
