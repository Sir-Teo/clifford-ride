import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import all from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {qingyiSite} from '../qingyi-site.js';
import {hasCourtFinish} from '../qingyi-courts.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {compactQingyi,compactWalkupShell,qingyiDoorDetail} from '../qingyi-fronts.js';
import {qingluPlan} from '../qinglu-elevation.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),district=W.pts(data.zones[6][3]);
const first=[299,303,304,328,331,334,335];
const tenth=[376,377,378,380,381,382,383,384,385,386,393,453,454,455,456];
const ids=[...first,...tenth];
const sources=new Map(ids.map(bi=>{
  const b=W.D.buildings[bi];
  return [W.pts(b[4]).join(),{bi,qingyi:qingyiSite(b,W.roads)}];
}));
const roofs=all.filter(t=>sources.has(t.p.join()));
const row=roofs.map(t=>({...t,...sources.get(t.p.join())}));
planDiewuDoors(row,{...W,items:W.D.items});

function site(){
  const mesh={},boxes=[],text=[];
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText:s=>text.push(s)};
  return {...W,mesh,boxes,text,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
}
const s=site();
compactQingyi(s,roofs);

test('both address rows complete the 163 five-storey walkups without duplicating the four 二街 models',()=>{
  const districtW=site();
  compactQingyi(districtW,all);
  const named=W.D.buildings.flatMap((b,i)=>qingyiSite(b,W.roads)?[i]:[]);
  assert.equal(named.length,163);
  assert.deepEqual([...districtW.tops.map(t=>t.bi),338,342,351,352].sort((a,b)=>a-b),named);
  assert.deepEqual(s.tops.map(t=>t.bi),ids);
  assert.deepEqual(s.text,s.tops.flatMap(({qingyi:q})=>['祈福'+q.street,q.address.match(/\d+/)[0]]));
  const fallback=site();
  fallback.D={...W.D,qiTenth:null};
  compactQingyi(fallback,roofs);
  assert.deepEqual(fallback.tops.map(t=>t.bi),first);
  const full=site();
  qingyiDoorDetail(full,row);
  assert.deepEqual(full.fits,s.fits.slice(-full.fits.length));
  assert.equal(full.mesh.qingyiLantern.nv,22*20);
});

test('approach corners coincide at the porch and the lane, including the angled 一街2栋',()=>{
  const {P,nv}=s.mesh.pave;
  for(const [i,t] of s.tops.entries()){
    const e=t.walkup;
    assert.deepEqual(e,row[i].walkup);
    assert.equal(e.edge,t.qingyi.frontEdge);
    assert.ok(e.steps<=3);
    const {x,z,dx,dz,nx,nz,depth}=e;
    const [[a,b],[c,d]]=t.qingyi.lane.path,slope=(d-b)/(c-a);
    const gap=(b+(x-a)*slope-z)/(nz-nx*slope);
    assert.ok(gap>depth+2.14&&gap<13);
    for(const h of [depth,gap-2.14/Math.abs(nz-nx*slope)])for(const u of [-.94,.94]){
      const X=x+h*nx+u*dx,Z=z+h*nz+u*dz;
      let nearest=Infinity;
      for(let j=0;j<nv*3;j+=3)nearest=Math.min(nearest,Math.hypot(P[j]-X,P[j+2]-Z));
      assert.ok(nearest<.001,[t.bi,h,u,nearest].join());
    }
    for(const [a,b] of s.walls){
      const per=(a-x)*nx+(b-z)*nz;
      if(per>.05&&per<gap)assert.ok(Math.abs((a-x)*dx+(b-z)*dz)>1.4);
    }
  }
});

test('only existing rear vertices cross the district line, with every finish inside the estate',()=>{
  const backs=new Map([[376,[3,5]],[377,[3,5]],[378,[2,8]]]);
  for(const [i,t] of s.tops.entries()){
    const tmp=site(),span=backs.get(t.bi);
    compactQingyi(tmp,[roofs[i]]);
    if(span)assert.deepEqual(t.tenth,span);
    const check=(x,z,source=false)=>{
      assert.ok(W.inside(estate,x,z));
      if(!W.inside(district,x,z)){
        assert.ok(source&&span&&t.p.some(([a,b],j)=>j>span[0]&&j<=span[1]&&
          Math.hypot(a-x,b-z)<.0001),[t.bi,x,z].join());
      }
    };
    for(const [name,{P,nv}] of Object.entries(tmp.mesh))for(let j=0;j<nv*3;j+=3)
      check(P[j],P[j+2],name==='plain'||name==='compactTower');
    for(const [,x,y,z] of tmp.fits)check(x,z);
    for(const [,x,y,z,w,h,d,,a=0] of tmp.boxes)
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        check(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
    if(span){
      const fake=site(),buildings=W.D.buildings.slice(),b=buildings[t.bi].slice();
      b[4]=b[4].with(9,b[4][9]-2);
      buildings[t.bi]=b;
      fake.D={...W.D,buildings};
      compactQingyi(fake,[{...roofs[i],p:W.pts(b[4])}]);
      assert.equal(fake.tops.length,0);
    }
  }
});

test('end piers respect ring order, the tall plinth has vents, and both rows fit the compact budget',()=>{
  const lean=site(),whole=site();
  for(const t of s.tops){
    compactWalkupShell(lean,t);
    compactWalkupShell(whole,{...t,court:false});
    const plans=qingluPlan(t.p,t);
    if(t.bi===393||t.bi===328){
      const i=t.bi===328?0:11;
      assert.deepEqual(plans.slice(i,i+5).map(o=>o.wingEdge),[11,12,13,14,15]);
      assert.equal(plans.find(o=>o.shoulders).edge,t.bi===328?15:0);
    }
    if(t.bi===380)assert.deepEqual(plans.slice(8,13).map(o=>o.service),[0,1,2,3,4]);
    if(t.bi===299)assert.ok(hasCourtFinish(t.bi,t.p,t.qingyi,W.inside));
    if(t.bi===454){
      assert.ok(t.lo-t.walkup.y>2.5);
      const tmp=site();
      compactWalkupShell(tmp,t);
      const {P,nv}=tmp.mesh.metal;
      assert.ok(P.subarray(0,nv*3).some((v,i)=>i%3===1&&v<t.lo-.5));
    }
  }
  const count=tmp=>Object.values(tmp.mesh).reduce((n,m)=>n+m.ni/3,0);
  assert.ok(count(lean)<28500&&count(lean)<.5*count(whole));
  assert.ok(lean.fits.length<860&&lean.fits.length<.24*whole.fits.length);
});
