import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {qingyiSite} from '../qingyi-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {compactQingyi,compactWalkupShell,qingyiDoorDetail} from '../qingyi-fronts.js';
import {addCourtRings} from '../qingyi-courts.js';
import {wingStart} from '../qingyi-twelve.js';

W.setData(data);
W.prepRoads();
const zones=[data.estate[0],data.zones[6][3]].map(W.pts);
const interior=(x,z)=>zones.every(p=>W.inside(p,x,z));
const adjacent=roofs.filter(t=>t.p.some(([x,z])=>x> -462&&x< -167&&z> -130&&z<7));
function site(){
  const mesh={},boxes=[],text=[];
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText:s=>text.push(s)};
  return {...W,mesh,boxes,text,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
}
const s=site();
compactQingyi(s,adjacent);
const full=data.buildings.flatMap((b,bi)=>{
  const qingyi=qingyiSite(b,W.roads);
  if(!qingyi||!/^青怡[二三]街$/.test(qingyi.street))return [];
  const p=W.pts(b[4]),roof=adjacent.find(t=>t.p.join()===p.join());
  return [{...roof,p,bi,qingyi}];
});
planDiewuDoors(full,{...W,items:W.D.items});

test('the two batches and four individually fitted entrances cover all 39 addresses once',()=>{
  const separate=[338,342,351,352];
  assert.equal(full.length,39);
  assert.equal(s.tops.length,35);
  assert.equal(s.tops.filter(t=>t.qingyi.street==='青怡二街').length,15);
  assert.deepEqual([...s.tops.map(t=>t.bi),...separate].sort((a,b)=>a-b),full.map(t=>t.bi));
  assert.deepEqual(s.tops.filter(t=>wingStart(t.p,t.qingyi)).map(t=>t.bi),[310,313,317,336,345]);
  const stale=site();
  stale.D={...W.D,buildings:W.D.buildings.with(294,W.D.buildings[295])};
  const missing=new Map();
  addCourtRings(stale,missing);
  const earlier=Array.from(missing.values()).filter(t=>/^青怡[二三]街$/.test(t.qingyi.street));
  assert.equal(earlier.length,34);
  assert.ok(!earlier.some(t=>t.bi===294));
  compactQingyi(stale,adjacent.map(t=>({...t,p:t.p.toReversed()})));
  assert.equal(stale.tops.length,0);
  assert.ok(adjacent.every(t=>!t.walkup));
});

test('all five floors, porch steps and garden openings register against the full site',()=>{
  const pad=s.mesh.pave;
  for(const t of s.tops){
    const raw=full.find(r=>r.bi===t.bi),e=t.walkup;
    assert.ok(Math.abs(t.top-t.lo-16.5)<.001);
    assert.deepEqual(t.p,raw.p);
    assert.deepEqual(e,raw.walkup);
    assert.equal(e.edge,t.qingyi.frontEdge);
    assert.ok(e.steps>0&&e.steps<=4);
    const {x,z,dx,dz,nx,nz,depth}=e;
    if(t.bi<=297)assert.ok(x< -195&&Math.abs(nx)<.02);
    const [[a,b],[c,d]]=t.qingyi.lane.path,slope=(d-b)/(c-a);
    const gap=(b+(x-a)*slope-z)/(nz-nx*slope);
    assert.ok(gap>depth+2&&gap<13);
    const end=gap-2.14/Math.abs(nz-nx*slope);
    // Check the two outer joints at the landing and at the drainage strip.
    for(const h of [depth,end])for(const u of [-.94,.94]){
      const X=x+h*nx+u*dx,Z=z+h*nz+u*dz;
      let dist=Infinity;
      for(let i=0;i<pad.nv*3;i+=3)dist=Math.min(dist,Math.hypot(X-pad.P[i],Z-pad.P[i+2]));
      assert.ok(dist<.001,[t.bi,h,u,dist]);
    }
    for(const [a,b] of s.walls){
      const side=(a-x)*dx+(b-z)*dz,out=(a-x)*nx+(b-z)*nz;
      if(out>.05&&out<gap)assert.ok(Math.abs(side)>1.4,[t.bi,a,b]);
    }
  }
});

test('the blue plates keep their mapped text, 62 visible pixels and street-facing normals',()=>{
  const {qingyiNumber:m}=s.mesh,texture=s.mats.qingyiNumber.map.image;
  assert.equal(m.nv,35*4);
  const tiles=new Set();
  for(const [j,t] of s.tops.entries()){
    const {x,z,nx,nz}=t.walkup,i=j*4;
    assert.deepEqual(s.text.slice(j*2,j*2+2),['祈福'+t.qingyi.street,t.qingyi.address.match(/\d+/)[0]]);
    assert.ok((m.N[i*4]*nx+m.N[i*4+2]*nz)>125);
    const d=(m.P[i*3]-x)*nx+(m.P[i*3+2]-z)*nz;
    assert.ok(Math.abs(d-1.467)<.001);
    assert.ok(Math.abs((m.U[i*2+2]-m.U[i*2])*texture.width-62)<.001);
    assert.ok(Math.abs((m.U[i*2+5]-m.U[i*2+1])*texture.height-62)<.001);
    tiles.add(m.U[i*2]+','+m.U[i*2+1]);
  }
  assert.equal(tiles.size,35);
  const detail=site();
  qingyiDoorDetail(detail,full);
  assert.equal(detail.mesh.qingyiLantern.nv,35*5*4);
  assert.equal(detail.boxes.filter(b=>b[4]===3.744).length,24);
  assert.deepEqual(s.fits.slice(-detail.fits.length),detail.fits);
});

test('panels and garden projections stay finite inside both boundaries, with cheaper rear walls',()=>{
  for(const {P,nv} of Object.values(s.mesh))for(let i=0;i<nv*3;i+=3){
    assert.ok(Number.isFinite(P[i+1])&&interior(P[i],P[i+2]),P.subarray(i,i+3).toString());
  }
  for(const [,x,y,z,w,h,d,,angle=0] of s.boxes){
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])
      assert.ok(interior(x+a*Math.cos(angle)+b*Math.sin(angle),z-a*Math.sin(angle)+b*Math.cos(angle)));
  }
  const lean=site(),whole=site();
  for(const t of s.tops){
    compactWalkupShell(lean,t);
    compactWalkupShell(whole,{...t,court:false});
  }
  const count=t=>Object.values(t.mesh).reduce((n,m)=>n+m.ni/3,0);
  assert.ok(count(lean)<.5*count(whole));
  assert.ok(lean.fits.length<.2*whole.fits.length);
  assert.ok(s.mesh.compactTower.nv>0&&s.fits.length<1500);
  assert.ok(count(s)<55000&&s.boxes.length<2600);
});
