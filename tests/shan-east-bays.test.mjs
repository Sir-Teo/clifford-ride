import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {shanSites,shanWalks} from '../shan-site.js';
import {shanGardens,shanBlocked} from '../shan-gardens.js';
import {shanBays} from '../shan-parking.js';
import {hupanEnv} from '../hupan-kit.js';
import {yuePoint,yueApproach,fitYue} from '../yue-site.js';
import {shanFront,shanWalls,compactShanFronts} from '../shan-fronts.js';
import {towerIndex,towerWall} from '../compact-towers.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),district=W.pts(data.zones[4][3]);
const sites=shanSites.filter(s=>s.row.startsWith('e'));
const fitted=sites.map(s=>fitYue(s,W.ground));
const match=towerIndex(W.D);
function draw(sites,compact){
  const blocks=roofs.slice(),parts=[],mesh={},walls=[];
  const env={D:{shan:{sites}},ground:W.ground,lin:W.lin,rng:W.rng,mats:{},walls,
    box:(...a)=>parts.push(a),buf:k=>mesh[k]??=new W.Buf()};
  if(compact)compactShanFronts(env,blocks);
  else for(const site of sites){
    const s=fitYue(site,W.ground),local=hupanEnv(env,s);
    shanWalls(s)(local,s);
    shanFront(local,s);
  }
  return {blocks,parts,mesh,walls,mats:env.mats};
}
const full=draw(sites,false),compact=draw(sites,true);
const gap=(x,z)=>Math.min(...full.walls.map(e=>seg(x,z,e.slice(0,2),e.slice(2))[0]));

test('The sixteen east fronts include three traced apartments with no previous source record',()=>{
  const all=draw(shanSites,true);
  const changed=all.blocks.filter((b,i)=>b!==roofs[i]).map(b=>match(b).s);
  assert.equal(changed.length,38);
  assert.deepEqual(changed.filter(s=>s.x> -1190),sites);
  assert.deepEqual(sites.map(s=>s.source),[null,5431,5432,5433,5437,5438,5443,5444,
    null,null,5456,5457,5462,5463,5466,5467]);
  assert.equal(fitted.filter(s=>s.glazed).length,8);
  assert.deepEqual(Object.keys(compact.mats),['yueGuard']);
  assert.equal(compact.mats.yueGuard.map,null);
  const rows=compact.blocks.flatMap((b,i)=>b===roofs[i]?[]:[i]);
  assert.equal(rows.length,16);
  for(const [i,j] of rows.entries()){
    const t=compact.blocks[j],s=fitted[i];
    assert.equal(t.p,roofs[j].p);
    assert.equal(match(t).s.index,s.index);
    assert.equal(t.floors,7);
    assert.equal(t.lo,s.base);
    assert.ok(Math.abs(t.top-s.base-17.76)<1e-8);
    assert.ok(Math.abs(roofs[j].top-roofs[j].lo-21.48)<.011);
    const {uv}=towerWall(match(t),t,0,1,1,t.lo-.2,t.lo);
    assert.ok(Math.abs(uv[2][1]-6)<1e-8);
  }
  assert.equal(compact.mesh.yueGuard.nv,4*(8*2*(4*8+5*8)+1)); // 16 homes plus one sash.
  assert.equal(full.mesh.yueGuard.nv,4);
  assert.equal(full.mesh.dquFoliage.nv,compact.mesh.dquFoliage.nv);
});

test('Every new corner, frame and patio remains in the eastern residential interior',()=>{
  const check=(x,y,z)=>{
    assert.ok(Number.isFinite(y)&&x> -1182&&W.inside(estate,x,z)&&W.inside(district,x,z),[x,y,z].join());
    assert.ok(W.roadGap(x,z)>3.25);
  };
  for(const {parts,mesh} of [compact,full]){
    for(const [,x,y,z,w,h,d,,t=0] of parts){
      assert.ok([w,h,d].every(q=>q>0&&Number.isFinite(q)));
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        check(x+u*Math.cos(t)+v*Math.sin(t),y,z-u*Math.sin(t)+v*Math.cos(t));
    }
    for(const {P,U,I,nv,ni} of Object.values(mesh)){
      for(let i=0;i<nv;i++){
        check(P[i*3],P[i*3+1],P[i*3+2]);
        assert.ok(Number.isFinite(U[i*2])&&Number.isFinite(U[i*2+1]));
      }
      for(let i=0;i<ni;i++)assert.ok(I[i]<nv);
    }
    const vertices=parts.length*24+Object.values(mesh).reduce((n,b)=>n+b.nv,0);
    assert.ok(vertices<(mesh===compact.mesh?165000:51000));
  }
});

test('Six recessed courts have paired corner stacks and a clear central gap',()=>{
  const rows=[4,9,15,24,30,36];
  assert.deepEqual(compact.walls,full.walls);
  // 152 garden panels, one new meter and two returns on 五街,
  // the 三街 shade wall, and 36 edges on the utility projections.
  assert.equal(full.walls.length,152+3+1+36);
  assert.equal(full.mesh.dquPane.nv,rows.length*6*2*3*4);
  for(const s of fitted.filter(s=>rows.includes(s.index))){
    const a=s.width/2,c=a-s.cut;
    for(let u=c+1;u<a;u+=.05)assert.ok(gap(...yuePoint(s,-u,0))>.94);
    for(const d of [-1,1]){
      const v=d*(s.well-.822);
      for(const u of [c+.325,a-1.244])assert.ok(gap(...yuePoint(s,-u,v))<.0001);
    }
  }
  for(const {parts} of [compact,full]){
    const units=parts.filter(p=>p[4]===.384&&p[5]===.532);
    assert.equal(units.length,18);
    for(const [,x,y,z] of units){
      const s=fitted.find(s=>[4,9,15].includes(s.index)&&Math.abs(z-s.z)<1);
      assert.ok(s&&Math.abs(x-s.x+s.width/2-s.cut+.201)<.03);
      const offset=(y-s.base)%2.96;
      assert.ok(offset>2.45||offset<.15);
    }
  }
});

test('The vented canopy lands inside the private return. All public approaches remain clear',()=>{
  const s=fitted.find(s=>s.source===5437);
  for(const {parts} of [compact,full]){
    const deck=parts.find(p=>Math.abs(p[4]-4.867)<.001&&p[5]===.062);
    const posts=parts.filter(p=>p[4]===.075&&p[5]===2.257);
    assert.equal(posts.length,4);
    for(const [,x,y,z] of posts){
      assert.ok(Math.abs(deck[2]+deck[5]-y)<1e-8&&y>W.ground(x,z));
      assert.ok(gap(x,z)>.6&&z>42&&z<47&&x<s.x-s.bow);
    }
  }
  for(const w of shanWalks.filter(w=>w.up.startsWith('e')))
    for(let x=w.kerb(w.z);x<w.x;x+=.2)assert.ok(gap(x,w.z)>3);
  for(const s of fitted){
    const {edge}=yueApproach(s,W.ground);
    for(let v=s.sill;v<edge(0);v+=.2)assert.ok(gap(...yuePoint(s,0,s.entry*v))>1.48);
  }
  for(const [x,z] of shanBays())assert.ok(gap(x/10,z/10)>3.05);
  const auto=shanGardens(shanSites,W.roads,W.D.items);
  const moved=auto.filter(t=>t.x> -1180&&t.x< -1174&&t.z>40.5&&t.z<41.35);
  assert.equal(moved.length,4);
  for(const t of auto){
    assert.ok(!shanBlocked(t,shanSites));
    assert.ok(gap(t.x,t.z)>(t.k===2?.55*t.s:.44));
  }
  for(const [X,Z,k,r] of W.D.items){
    const x=X/10,z=Z/10;
    if(k>2||x< -1185||x> -1127||shanBlocked({x,z,k,s:r/100},shanSites))continue;
    assert.ok(gap(x,z)>(k===2?.006*r:.44));
  }
});
