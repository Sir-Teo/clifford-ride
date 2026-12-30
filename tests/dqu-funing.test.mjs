import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {mapPlans} from '../ride-charts.js';
import {archCourt,threeStoreyD} from '../dqu-courts.js';
import {funingCourt,funingWalls} from '../dqu-funing.js';
import {dquSiteIndex} from '../dqu-site.js';
import {compactDquCourts} from '../dqu-street.js';
import {dquBuilding} from '../dqu-elevation.js';
import {dquWalks} from '../dqu-walks.js';

W.setData(raw);
W.prepRoads();
const homes=[...dquSiteIndex(W.D,W).values()].filter(funingCourt);
const ids=[1325,1330,1333,1334,1335,1340,1343,1344];
const bounds=W.pts(raw.estate[0]),district=W.pts(raw.zones[13][3]);
const inside=(x,z)=>assert.ok(W.inside(bounds,x,z)&&W.inside(district,x,z),[x,z].join());
const close=(x,y)=>assert.ok(Math.abs(x-y)<.006,[x,y].join());

test('eight sections inside D区 keep the right cross street, floor count and compact silhouette',()=>{
  assert.deepEqual(homes.map(t=>t.members[0]),ids);
  const plans=mapPlans(W);
  for(const [i,v] of homes.entries()){
    const {p,base,door:e}=v;
    assert.ok(threeStoreyD(v)&&!archCourt(v));
    assert.equal(v.roadIndex,[708,708,709,709,709,709,4,4][i]);
    assert.equal(Math.sign(e.nz),[-1,-1,1,1,-1,-1,1,1][i]);
    assert.equal(map.D.floorsByRoof[plans.indexOf(W.D.buildings[ids[i]])],3);
    const row=roofs.find(t=>t.p.join()===p.join());
    assert.ok(row.flat&&row.floors===3);
    close(row.lo,base);close(row.top,base+10.03);
    assert.ok(!funingCourt({...v,roadIndex:48}));
    assert.ok(!funingCourt({...v,p:[[p[0][0]+1,p[0][1]],...p.slice(1)]}));
    for(const [j,[x,z]] of p.entries()){
      const [u,w]=p[(j+1)%4];
      for(let k=0;k<=80;k++)inside(x+(u-x)*k/80,z+(w-z)*k/80);
    }
  }
});

test('both renderers have three-storey vents, the staggered end shelves and the Seventeenth Street laundry',()=>{
  const expected={1325:[0,1],1334:[0,1],1335:[0,2],1344:[1]},full=[];
  for(const v of homes){
    const bi=v.members[0],{p,base}=v;
    const cells={},buf=m=>cells[m]??=new W.Buf(),fits=[];
    dquBuilding(v,{...W,bi,base,lo:Math.min(...p.map(q=>W.ground(...q)))-.6,buf,fits});
    full.push(...fits);
    const vents=fits.filter(([k,x])=>k===3&&x<1178.4);
    assert.deepEqual(vents.map(([,,y])=>Math.floor((y-base)/3.1)),expected[bi]||[]);
    for(const [,x,y,z] of vents){
      const side=v.edges.find(e=>e.kind==='side');
      const percent=v.door.nz>0?.646:.354;
      close(side.dx*(x-side.x)+side.dz*(z-side.z),side.length*percent);
      close((y-base)%3.1,2.41);
    }
    for(const {P,nv} of Object.values(cells))for(let j=0;j<nv;j++){
      const [x,y,z]=P.subarray(3*j,3*j+3);
      inside(x,z);
      assert.ok(y<base+10.031);
    }
    assert.equal(cells.dquPane.nv,27*4);
    if(bi===1325)assert.equal(cells.cloth.nv,16);
  }
  const render=rows=>{
    const cells={},buf=m=>cells[m]??=new W.Buf(),tops=[],fits=[];
    compactDquCourts({...W,tops,fits,walls:[],mats:{dquEntry:true},box(){},buf},rows);
    return {fits,tops,cells};
  };
  const rows=homes.map(v=>roofs.find(t=>t.p.join()===v.p.join()));
  const {tops,fits,cells}=render(rows);
  assert.deepEqual(tops.map(t=>t.dqu.members[0]),ids);
  assert.deepEqual(fits,full);
  assert.equal(cells.dquPane.nv,8*27*4);
  const moved=rows.map(t=>({...t,lo:t.lo+.02}));
  assert.equal(render(moved).tops.length,0);
});

test('all eight gates have uninterrupted paving, including the gap in the parallel row at 1340',()=>{
  const parallel=W.D.dquCourts.parallel;
  assert.ok(parallel.some(([x,z])=>x===12043&&z===375));
  assert.ok(!parallel.some(([x])=>x===12011));
  for(const dqu of homes){
    const quads=[];
    dquWalks([{dqu}],{...W,items:W.D.items,bays:W.D.bays,
      buf:()=>({quad:(...p)=>quads.push(p.slice(0,4))})});
    assert.ok(quads.length,dqu.members.join());
    for(const [x,,z] of quads.flat())inside(x,z);
    for(const [x,,z] of [quads.at(-3)[3],quads.at(-1)[2]])
      close(W.roadGap(x,z),W.roads[dqu.roadIndex].s?2.04:.13);
  }
});

test('two planted beds follow the downhill verge, with solid yard walls and no intrusion into the walkway',()=>{
  const walls=[],beds=[],props=[];
  const box=(...args)=>props.push(args);
  const site={...W,walls,box,cyl:box,buf:()=>({quad:(...p)=>beds.push(p.slice(0,4))})};
  funingWalls(site);
  assert.deepEqual(walls.slice(0,2),[[1178,11.6,1178,16],[1178.3,52.8,1178.3,57.1]]);
  assert.equal(walls.length,3);
  for(const [,x,y,z] of props){
    assert.ok(Number.isFinite(y));
    inside(x,z);
  }
  for(const [x,z,X,Z] of walls){
    for(const [a,b] of [[x,z],[X,Z]]){
      inside(a,b);
      assert.ok(a>1176.9&&W.roadGap(a,b)>2.75);
    }
  }
  assert.ok(beds.length>=120);
  for(const [x,y,z] of beds.flat()){
    assert.ok(x>=1176.91);
    assert.ok(Math.abs(y-W.ground(x,z))<.34);
    inside(x,z);
  }
  const trees=W.D.items.filter(([x,z,k])=>x===11773&&k===0&&z>0&&z<678);
  assert.equal(trees.length,8);
  for(const [x,z] of trees)assert.ok(W.roadGap(x/10,z/10)>3);
  funingWalls({...site,D:{...W.D,buildings:[]}});
  assert.equal(walls.length,3);
});

import {funingSill} from '../dqu-funing.js';

test('five containers stand on the west ledge clear of the entry and the first screen joint',()=>{
  const surfaces=[];
  funingSill({quad:(...args)=>surfaces.push(args)},(x,y,z)=>[x,y,z],-1,0,1.28,.846,1.96);
  assert.equal(surfaces.length,13*6+10);
  const points=surfaces.flatMap(p=>p.slice(0,4));
  for(const [x,y,z] of points){
    assert.ok(x>1.28&&x<2.78);
    assert.ok(y>=.846&&y<=1.187);
    assert.ok(Math.abs(z-1.96)<.247/2);
  }
  close(Math.max(...points.map(p=>p[1])),1.186);
  assert.equal(surfaces.filter(p=>p[4][1]===1).length,10);
});
