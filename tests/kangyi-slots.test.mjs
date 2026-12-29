import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {signSites} from '../street-signs.js';
import {roadIndex,seg} from '../navigation.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {diewuSite} from '../diewu-site.js';
import {walkupPlan} from '../diewu-elevation.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {compactKangyi} from '../kangyi-compact.js';
import {sidePocket} from '../kangyi-north.js';
import {kangyiVerge} from '../kangyi-verge.js';
import {streetSlot,slotOpening,slotVerge} from '../kangyi-slots.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap}=W;
const bounds=[W.pts(D.estate[0]),W.pts(D.zones[7][3])];
const within=(x,z)=>assert.ok(bounds.every(p=>W.inside(p,x,z)),x+','+z);
const first=[1022,959,1021],second=[999,1000],ids=[...first,...second];
const homes=ids.map(bi=>{
  const b=D.buildings[bi],p=W.pts(b[4]),diewu=diewuSite(b);
  const matches=roofs.filter(t=>t.p.join()===p.join());
  assert.equal(matches.length,1);
  return {...matches[0],bi,diewu};
});
const mesh={},boxes=[],env={...W,walls:[],tops:[],items:D.items,
  box:(...q)=>boxes.push(q),buf:name=>mesh[name]??=new W.Buf()};
const blocked=planDiewuDoors(homes,env);
compactKangyi(env,homes);
const cut=W.kerbCuts(D.bays),{roadH}=roadIndex(W.roads);

test('The south recess faces its named street even where the shorter path points west or north',()=>{
  assert.deepEqual(D.buildings.flatMap(b=>diewuSite(b)?.slotRow??[]).sort((a,b)=>a-b),ids.toSorted((a,b)=>a-b));
  assert.equal(env.tops.length,ids.length);
  const walls=[];
  for(const {bi,p,diewu:d,walkup:e,top,lo} of homes){
    assert.equal(streetSlot(d.roadIndex-1,p)?.slotRow,bi);
    assert.equal(streetSlot(d.roadIndex,p),undefined);
    assert.equal(streetSlot(d.roadIndex-1,p.toReversed()),undefined);
    assert.equal(d.street,first.includes(bi)?'康怡一街':'康怡二街');
    assert.ok(Math.abs(top-lo-19.6)<.02);
    assert.ok(d.garden&&d.inset&&e.inset&&e.nz>.998);
    assert.equal(e.edge,23);
    assert.ok(e.depth>18&&e.depth<(first.includes(bi)?20:20.3));
    assert.equal(e.hits.length,0);
    const plan=walkupPlan(p,d,e);
    assert.deepEqual(plan[23].cells,['stair']);
    assert.deepEqual(plan[1].cells,['balcony','bay']);
    assert.deepEqual(plan[21].cells,['bay','balcony']);
    assert.deepEqual(plan[11].cells,['bay','balcony','balcony','bay']);
    const pockets=plan.flatMap(w=>w.pocket||[]);
    assert.deepEqual(pockets,[1021,999,1000].includes(bi)?[4,6,7,8,10]:[]);
    kangyiVerge(e,{...env,buf:()=>new W.Buf(),walls,front:p,blocked,
      indoors:(x,z)=>homes.some(t=>W.inside(t.p,x,z))});
  }
  assert.equal(walls.length,6*ids.length);
  assert.equal(env.walls.length,30*ids.length);
  for(const w of walls)assert.ok(env.walls.some(q=>q.join()===w.join()));
});

test('Full-width paving clears every recess, pier, plant and grate and meets the actual north kerb',()=>{
  for(const {walkup:e,diewu:d} of homes){
    const r=W.roads[d.roadIndex];
    const at=(s,k)=>[e.x+e.dx*s+e.nx*k,e.z+e.dz*s+e.nz*k];
    const a=at(0,0),b=at(0,e.depth);
    for(const [X,Z,k] of D.items)if(Math.abs(X/10-e.x)<5&&Z/10>e.z-1&&Z/10<b[1]+2){
      assert.ok(seg(X/10,Z/10,a,b)[0]+1e-8>=(k===4?3.5:1.65),[X,Z,k].join());
    }
    for(const post of signSites([r],roadH))assert.ok(seg(post.x,post.z,a,b)[0]>1.55);
    W.streetDrains(r,cut,(_,point)=>{
      for(const u of [-.45,.45]){
        const [x,,z]=point(u,.3);
        assert.ok(seg(x,z,a,b)[0]>1.6);
      }
    });
    for(const s of [-.94,0,.94]){
      const depth=e.ends[0]+(e.ends[1]-e.ends[0])*(s+.94)/1.88,last=at(s,depth);
      const gap=seg(...last,r.p[0],r.p.at(-1))[0]-r.w/2;
      assert.ok(gap>.17&&gap<.19);
      assert.ok(cut(...last,r,.14)&&slotOpening(r.i,...last));
      assert.ok(!slotOpening(r.i,last[0],last[1]+r.w));
      for(let j=1;j<=250;j++){
        const t=depth*j/250,[x,z]=at(s,t);
        within(x,z);
        assert.ok(!homes.some(q=>W.inside(q.p,x,z))&&roadGap(x,z)>.15);
        const wall=Math.min(...env.walls.map(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]));
        assert.ok(wall>.02,[e.x,x,z,wall].join());
        if(!s&&t>1.09)assert.ok(wall>.97);
        const grade=Math.abs(ground(x,z)-ground(...at(s,t-.05)))/.05;
        assert.ok(grade<.04,grade);
      }
    }
  }
});

test('The planted verge keeps its count and canopy and stays inside both polygons',()=>{
  const before={...D,items:data.items,slotVerge:false},after=slotVerge(before);
  assert.ok(D.slotVerge&&after.slotVerge);
  assert.equal(slotVerge(after),after);
  assert.equal(before.items.length,after.items.length);
  const moved=after.items.filter((t,i)=>t!==before.items[i]);
  assert.deepEqual(moved.map(t=>t[2]).sort(),[0,2,2,2,2,2,2,2]);
  const stale={...before,items:before.items.filter(([x,z])=>x!==-4164||z!==8085)};
  assert.equal(slotVerge(stale),stale);
  const roads=before.roads.slice();
  roads[492]=roads[494];
  const changed={...before,roads};
  assert.equal(slotVerge(changed),changed);
  for(const item of moved){
    const [X,Z,k]=item,x=X/10,z=Z/10,r=k?.6:2;
    assert.ok(roadGap(x,z)>1.7);
    for(let j=0;j<12;j++)within(x+r*Math.cos(j*Math.PI/6),z+r*Math.sin(j*Math.PI/6));
    for(const q of after.items)if(q!==item)assert.ok(Math.hypot(q[0]-X,q[1]-Z)>13);
  }
  for(const [a,b,c,d] of env.walls)for(let j=0;j<=20;j++)within(a+(c-a)*j/20,b+(d-b)*j/20);
  for(const [,x,y,z,w,h,d,,a=0] of boxes){
    assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
    for(const u of [-.5,.5])for(const v of [-.5,.5])
      within(x+u*w*Math.cos(a)+v*d*Math.sin(a),z-u*w*Math.sin(a)+v*d*Math.cos(a));
  }
  for(const {P,I,ni,nv} of Object.values(mesh)){
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++){
      const [x,y,z]=P.subarray(i*3,i*3+3);
      within(x,z);
      assert.ok(Number.isFinite(y)&&roadGap(x,z)>.15,[x,y,z].join());
    }
  }
});

test('At the two ends of Second Street all the cooling trays fit between the pipes and the barred windows',()=>{
  for(const {bi,p,diewu:d,walkup:e} of homes.filter(t=>second.includes(t.bi))){
    const i=walkupPlan(p,d,e).findIndex(w=>w.pocket===7);
    assert.equal(i,bi===999?16:6);
    const L=Math.hypot(p[i][0]-p[i+1][0],p[i][1]-p[i+1][1]),pieces=[];
    sidePocket(7,L,0,{band:(...v)=>pieces.push(v),face(){},trim:[1,1,1]},bi);
    const trays=pieces.filter(q=>q[4]===.458);
    assert.equal(trays.length,4);
    const fixed=pieces.filter(q=>q[4]<=.25);
    assert.equal(fixed.length,3+6*4);
    for(const [a,b] of trays){
      assert.ok(a>0&&b<L);
      assert.ok(fixed.every(([x,y])=>b+.03<x||a>y+.03));
    }
  }
});
