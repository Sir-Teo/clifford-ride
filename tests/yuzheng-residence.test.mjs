import assert from 'node:assert/strict';
import test from 'node:test';
import {Buf,rng} from '../world.js';
import {westCampus} from '../yuzheng-site.js';
import {makeYuzhengResidence} from '../yuzheng-residence.js';
import {makeYuzhengForecourt} from '../yuzheng-forecourt.js';

const {A,B,base}=westCampus;
function make(build){
  const groups={},walls=[],tops=[];
  const buf=m=>groups[m]??=new Buf();
  build({buf,walls,tops,rng,mats:{}},westCampus);
  return {groups,walls,tops};
}
const pair=make(makeYuzhengResidence),court=make(makeYuzhengForecourt);
function vertices(b,fn){
  for(let i=0;i<b.nv;i++)fn(b.P[i*3],b.P[i*3+1],b.P[i*3+2]);
}

test('The residence uses the two traced rings and keeps an open passage between them',()=>{
  const edges=p=>p.map(([x,z],i)=>[x,z,...p[(i+1)%p.length]]);
  assert.deepEqual(pair.walls,[...edges(A),...edges(B)]);
  assert.deepEqual(pair.tops.map(t=>t.p),[A,B]);
  assert.deepEqual(pair.tops.map(t=>t.floors),[8,13]);
  const [low,high]=pair.tops;
  assert.ok(low.top-base>28&&low.top-base<30);
  assert.ok(high.top-base>46&&high.top-base<48);
  for(const b of Object.values(pair.groups))vertices(b,(x,y,z)=>{
    assert.ok(x<=-1404||x>=-1386);
    assert.ok(y>=9.99&&y<high.top+2.1);
    assert.ok(z>=-56.5&&z<=-9.5);
  });
  // The north facade on the lower bar has six pairs of rooms on seven levels.
  let windows=0;
  vertices(pair.groups.dquPane,(x,y,z)=>{if(x< -1404&&z< -50)windows++});
  assert.equal(windows,4*6*2*7);
});

test('The reflecting basin and planting leave a continuous wheelchair and bike route to the lobby',()=>{
  assert.equal(court.walls.length,16);
  assert.equal(court.groups.yzPool.nv,4);
  vertices(court.groups.pave,(x,y,z)=>assert.ok(Math.abs(y-base+.02)<.001));
  for(const b of Object.values(court.groups))vertices(b,(x,y,z)=>{
    assert.ok(x>=-1384&&x<=-1352&&z>=-60&&z<=-9);
    assert.ok(y>=10);
  });
  for(const [x,z,X,Z] of court.walls){
    assert.ok(Math.max(x,X)<-1356.9);
    assert.ok(Math.max(z,Z)<-44.7);
  }
});

test('Batched architecture and planting stay within budget and have no collapsed or repeated triangles',()=>{
  const triangles=new Set();
  for(const {groups} of [pair,court])for(const b of Object.values(groups)){
    b.orient();
    vertices(b,(x,y,z)=>assert.ok(Number.isFinite(x+y+z)));
    for(let i=0;i<b.ni;i+=3){
      const [a,c,d]=b.I.subarray(i,i+3);
      assert.ok(a<b.nv&&c<b.nv&&d<b.nv);
      const p=j=>b.P.subarray(3*j,3*j+3);
      const delta=j=>p(j).map((x,k)=>x-p(a)[k]);
      const [x,y,z]=delta(c),[u,v,w]=delta(d);
      const [nx,ny,nz]=b.N.subarray(a*4,a*4+3);
      assert.ok((y*w-z*v)*nx+(z*u-x*w)*ny+(x*v-y*u)*nz>1e-5);
      const key=[p(a),p(c),p(d)].sort().join(';');
      assert.ok(!triangles.has(key));
      triangles.add(key);
    }
  }
  assert.ok(triangles.size<43000);
});

test('Six separate jets stay inside the basin and return to its surface',()=>{
  const {yzPool:pool,yzSpray:spray}=court.groups;
  const stations=new Set();
  const [x0,y,z0]=pool.P;
  const z1=pool.P[5],x1=pool.P[6];
  const scale=(z1-z0)/(pool.U[3]-pool.U[1]);
  let falling=0,beads=0;
  for(let i=0;i<spray.nv;i++){
    const [x,h,z]=spray.P.subarray(i*3,i*3+3);
    const phase=spray.U[i*2];
    if(phase>=2){
      // Max horizontal range = flight time times horizontal speed.
      const reach=.49*.58+.01;
      assert.ok(x>x0+reach&&x<x1-reach&&z>z0+reach&&z<z1-reach);
      beads++;
    }else{
      assert.ok(x>x0&&x<x1&&z>z0&&z<z1);
      if(phase===0){
        const u=(z-z0)/scale+pool.U[1];
        assert.ok(Math.abs(u-Math.round(u))<.02);
        assert.ok(Math.abs(x-x0+pool.U[0])<.015);
        stations.add(Math.round(u));
      }
      if(phase===1){
        assert.ok(Math.abs(h-y)<.009);
        falling++;
      }
    }
  }
  assert.deepEqual([...stations],[0,1,2,3,4,5]);
  assert.equal(falling,6*5*5);
  assert.equal(beads,6*31*6);
});

test('care entrance sconces light the threshold without altering the common material',async()=>{
  const {MeshStandardMaterial}=await import('../lib/three.module.min.js');
  const mats={pave:new MeshStandardMaterial(),foyer:new MeshStandardMaterial()};
  const groups={},env={buf:m=>groups[m]??=new Buf(),walls:[],tops:[],mats,night:[],rng};
  makeYuzhengResidence(env,westCampus);
  makeYuzhengForecourt(env,westCampus);
  assert.ok(mats.yzBarrier.transparent&&!mats.yzBarrier.depthWrite);
  assert.ok(groups.yzSconce.nv===8*20);
  assert.notEqual(mats.pave,mats.yzLanding);
  for(const key of ['yzLanding','yzSconce','yzBrass','yzFoyer']){
    assert.equal(mats[key].emissiveIntensity,0);
    assert.ok(env.night.some(([m,n])=>m===mats[key]&&n>0));
  }
  const b=groups.yzLanding;
  let lit=0,unlit=0;
  for(let i=0;i<b.nv;i++){
    assert.ok(Math.abs(b.P[3*i+1]-base+.02)<.001);
    if(b.C[4*i+3]>0)lit++;else unlit++;
  }
  assert.ok(lit>0&&unlit>0);
});
