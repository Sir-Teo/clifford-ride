import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {fitYue,yuePoint,yueApproach} from '../yue-site.js';
import {hupanEnv} from '../hupan-kit.js';
import {seg} from '../navigation.js';
import {towerIndex,towerWall} from '../compact-towers.js';
import {compactShanFronts,shanFront,shanWalls} from '../shan-fronts.js';
import {shanSites} from '../shan-site.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),district=W.pts(data.zones[4][3]);
const sources=[5439,5440,5441,5442,5445,5446,5447,5449,5450,5451];
const fitted=shanSites.filter(s=>sources.includes(s.source)).map(s=>fitYue(s,W.ground));
const match=towerIndex(W.D),blocks=roofs.slice();
function context(){
  const mesh={},parts=[],walls=[];
  const env={D:W.D,ground:W.ground,mats:{},walls,rng:W.rng,lin:W.lin,
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>parts.push(p)};
  return {env,mesh,parts,walls};
}
const full=context(),compact=context();
compactShanFronts(compact.env,blocks);
for(const site of shanSites){
  const s=fitYue(site,W.ground),local=hupanEnv(full.env,s);
  shanWalls(s)?.(local,s);
  shanFront(local,s);
}

test('Only ten matched render shells stop at six floors. Navigation and the roof table keep seven',()=>{
  const ids=blocks.flatMap((t,i)=>t===roofs[i]?[]:[i]);
  assert.equal(ids.length,10);
  assert.deepEqual(ids.map(i=>match(blocks[i]).s.source),sources);
  for(const i of ids){
    const t=blocks[i],s=match(t).s;
    assert.equal(t.p,roofs[i].p);
    assert.equal(t.floors,7);
    assert.ok(Math.abs(roofs[i].top-roofs[i].lo-21.48)<.011);
    const uv=towerWall(match(t),t,0,1,1,t.lo-1,t.lo).uv;
    assert.ok(Math.abs(uv[2][1]-6)<1e-6);
    assert.ok(Math.abs(t.top-fitYue(s,W.ground).base-17.76)<1e-6);
  }
  const fake=structuredClone(roofs[ids[0]]);
  fake.p[0][1]+=.014;
  const fresh=context();
  compactShanFronts(fresh.env,[fake,{...roofs[ids[0]],floors:6},...blocks]);
  assert.equal(fresh.parts.length,0);
  assert.equal(fresh.walls.length,0);
  assert.equal(fitted.filter(s=>s.glazed).length,6);
  assert.equal(Object.keys(compact.env.mats).join(),'yueGuard');
  assert.equal(compact.env.mats.yueGuard.map,null);
  assert.equal(compact.mesh.yueGuard.nv,4*(6*4+4*5)*8*2);
  assert.equal(compact.parts.filter(p=>p[0]==='white'&&p[4]===.104&&p[5]===.088).length,10);
  assert.ok(compact.mesh.dquPane.nv>1200);
  assert.ok(compact.mesh.dquFoliage.nv>2000);
  assert.equal(compact.mesh.dquFoliage.nv,full.mesh.dquFoliage.nv);
});

test('Every crest, bracket, balcony pot and wall stays inside the estate and district',()=>{
  function check(x,y,z){
    assert.ok(Number.isFinite(y));
    assert.ok(x< -1195&&W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
    assert.ok(Math.hypot(x+1313,z-120.7)>18.8);
  }
  for(const {parts,mesh} of [compact,full]){
    for(const [,x,y,z,w,h,d,,t=0] of parts){
      assert.ok([w,h,d].every(v=>Number.isFinite(v)&&v>0));
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        check(x+u*Math.cos(t)+v*Math.sin(t),y,z-u*Math.sin(t)+v*Math.cos(t));
    }
    for(const {P,U,I,nv,ni} of Object.values(mesh)){
      for(let j=0;j<nv;j++){
        check(P[3*j],P[3*j+1],P[3*j+2]);
        assert.ok(Number.isFinite(U[2*j])&&Number.isFinite(U[2*j+1]));
      }
      for(let j=0;j<ni;j++)assert.ok(I[j]<nv);
    }
    const vertices=parts.length*24+Object.values(mesh).reduce((n,b)=>n+b.nv,0);
    assert.ok(vertices<(mesh===compact.mesh?100000:26000));
  }
});

test('The compact garden walls follow exactly the original collision lines. Ten approaches remain clear',()=>{
  assert.deepEqual(compact.walls,full.walls);
  assert.equal(full.walls.length,140);
  assert.equal(full.mesh.walkupIron.nv,140*4);
  const {walls}=full;
  const key=(a,b)=>[a,b].map(p=>p.map(v=>v.toFixed(6)).join()).sort().join();
  const actual=new Set(walls.map(e=>key(e.slice(0,2),e.slice(2))));
  for(const s of fitted){
    const a=s.bow+.05,w=s.width/2-.06-a,n=Math.ceil(w/2.15);
    for(const sign of [-1,1])for(const side of [-1,1]){
      const point=i=>yuePoint(s,side*(a+i*w/n),sign*(s.depth/2+2.12));
      for(let i=0;i<n;i++)assert.ok(actual.has(key(point(i),point(i+1))));
    }
    const {edge}=yueApproach(s,W.ground);
    for(let u=-1;u<=1;u+=.5)for(let v=s.sill;v<=edge(u);v+=.25){
      const p=yuePoint(s,u*s.entry,v*s.entry);
      assert.ok(walls.every(e=>seg(...p,e.slice(0,2),e.slice(2))[0]>.65));
    }
  }
  for(const e of walls)for(const i of [0,2])assert.ok(W.roadGap(e[i],e[i+1])>4.5);
});
