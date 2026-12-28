import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {fitHaiqing,haiqingBlocked} from '../haiqing-site.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {northEntry} from '../haiqing-service.js';
import {palmCar} from '../haiqing-palm-plan.js';
import {address,gardenPlants} from '../haiqing-north.js';
import {compactHaiqing} from '../haiqing.js';
import {haiqingPools} from '../haiqing-park.js';
import {seg} from '../navigation.js';
import {remainingBlocks} from '../compact-grounds.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {D,ground}=W,all=D.haiqing.sites,sites=all.filter(northEntry);
const rest=new Set(remainingBlocks(roofs,sites));
const pane=new T.MeshStandardMaterial(),cells={},boxes=[];
const env={...W,tops:[],fits:[],walls:[],night:[],mats:{glass:pane,dquPane:pane},
  buf:m=>cells[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
compactHaiqing(env,roofs.filter(t=>!rest.has(t)));
const pos=(s,u,v)=>[s.x+u*s.fz+v*s.fx,s.z-u*s.fx+v*s.fz];
const gap=(x,z)=>Math.min(...env.walls.map(e=>seg(x,z,e.slice(0,2),e.slice(2))[0]));
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[3][3]),pools=haiqingPools();
function check(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
  assert.ok(!pools.some(p=>W.inside(p,x,z)));
  assert.ok(W.roadGap(x,z)>.1);
}

test('the seven north gardens and lanterns are entirely within 海晴居 and clear of water and roads',()=>{
  assert.equal(data.zones[3][0],'海晴居');
  assert.deepEqual(sites.map(s=>s.index),[6,7,8,9,10,11,12]);
  assert.equal(env.tops.length,7);
  assert.equal(env.walls.length,7*(20+6));
  assert.equal(cells.tile.nv,588);
  assert.equal(cells.walkupIron.nv,4312);
  assert.ok(cells.dquFoliage.nv>5000);
  assert.equal(boxes.filter(a=>a[4]===.776).length,14);
  let vertices=0;
  for(const {P,nv,U,I,ni} of Object.values(cells)){
    vertices+=nv;
    assert.ok(P.subarray(0,3*nv).every(Number.isFinite));
    assert.ok(U.subarray(0,2*nv).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++)check(P[i*3],P[i*3+2]);
  }
  assert.ok(vertices<95000&&boxes.length<2160);
  for(const [,x,,z,w,h,d,,yaw] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      check(x+i*w*Math.cos(yaw)+j*d*Math.sin(yaw),z+j*d*Math.cos(yaw)-i*w*Math.sin(yaw));
  }
  for(const [kind,x,,z] of env.fits){
    check(x,z);
    assert.equal(kind,3);
  }
});

test('only the two numbered lintels and their distinct inner flights match the close views',()=>{
  for(const home of all){
    const ink=[];
    address((m,p)=>{if(m==='metal')ink.push(p)},home,2.61);
    assert.equal(ink.length,home.index===6?27:home.index===7?6:0);
  }
  for(const home of sites){
    const s=fitHaiqing(home,ground),b=s.depth/2;
    const {door,gate,flights,stops,floor,terrace}=entryLevels(s,ground);
    assert.equal(flights[1][4],s.index===6?1:2);
    assert.equal(flights[3][4],0);
    for(const [u,,v] of stops){
      const [x,z]=pos(s,u,v);
      assert.ok(Math.abs(gardenEntryLift(x,z,all,ground)-.155)<1e-5);
    }
    for(const u of [-1.22,-.65,0,.65,1.22]){
      let last;
      for(let v=door+.872;v<s.reach-.15;v+=.05){
        const [x,z]=pos(s,u,v),lift=gardenEntryLift(x,z,all,ground);
        assert.ok(gap(x,z)>(Math.abs(u)>.65 ? .16 : .72));
        assert.ok(lift>.15);
        const h=ground(x,z)+lift;
        if(last!==undefined)assert.ok(Math.abs(h-last)<.03);
        last=h;
      }
    }
    for(let v=b;v<=gate;v+=.16)for(let u=.4-s.width/2;u<s.width/2-.4;u+=.22)
      assert.ok(terrace+.023-floor(u,v)>.18);
  }
  for(const r of [457,458,466].map(i=>W.roads[i]))for(let d=0;d<r.len;d+=.13){
    const [x,z]=W.at(r,d);
    assert.equal(gardenEntryLift(x,z,all,ground),0);
  }
});

test('the north gardens do not overlap other plots and fourteen northern and two eastern shrubs leave the walks clear',()=>{
  for(const s of sites){
    const {gate}=entryLevels(fitHaiqing(s,ground),ground);
    // Include the fence and every gate walk to the road in a single
    // conservative rectangle, accounting for the angled kerb.
    const a=s.width/2,b=s.depth/2;
    assert.ok(gate>b&&gate<s.reach);
    for(const t of all)if(s!==t){
      const proj=t.p.map(([x,z])=>[(x-s.x)*s.fz-(z-s.z)*s.fx,(x-s.x)*s.fx+(z-s.z)*s.fz]);
      assert.ok(proj.every(([u])=>u< -a)||proj.every(([u])=>u>a)||
        proj.every(([,v])=>v>s.reach+.19)||proj.every(([,v])=>v< -b));
    }
  }
  const plants=gardenPlants(data.items),moved=plants.filter((t,i)=>t!==data.items[i]);
  assert.equal(moved.length,16);
  assert.equal(plants.length,data.items.length);
  assert.deepEqual(gardenPlants(plants),plants);
  for(const [i,t] of plants.entries())if(t!==data.items[i]){
    assert.equal(t[2],2);
    assert.deepEqual(t.slice(2),data.items[i].slice(2));
    for(const q of [t,data.items[i]]){
      const [X,Z,k,S]=q,x=X/10,z=Z/10;
      check(x,z);
      assert.ok(!haiqingBlocked({x,z,k,s:S/100}));
    }
    // Four shrubs behind the service parking now line the palm bed.
    const p=new Map([[-6368,-6212],[-6407,-6223],[-6429,-6236],[-6453,-6247]]).get(t[0]);
    assert.ok(D.items.some(([x,z,k])=>k===2&&x===(p??t[0])&&z===(p?1391:t[1])));
  }
  for(const [X,Z,k,S] of D.items){
    const x=X/10,z=Z/10,s=S/100;
    if(x< -781||x> -515||z<117||z>146||haiqingBlocked({x,z,k,s}))continue;
    if(k===4&&palmCar(x,z)){
      // The long side is parallel to these walls. Sample both flanks
      // beyond the mirrors and the full length of each parking pad.
      for(let u=-2.9;u<=2.91;u+=.1)for(const v of [-1.18,1.18])
        assert.ok(gap(x+u*Math.sin(s)+v*Math.cos(s),z+u*Math.cos(s)-v*Math.sin(s))>.17,[x,z]);
    }else assert.ok(gap(x,z)>(k===4?3.1:k===2?s+.16:1.1),[x,z,k]);
  }
});
