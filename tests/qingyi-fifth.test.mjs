import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {qingyiSite} from '../qingyi-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {compactQingyi,compactWalkupShell,qingyiDoorDetail} from '../qingyi-fronts.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {wingStart} from '../qingyi-twelve.js';

W.setData(data);
W.prepRoads();
const zones=[data.estate[0],data.zones[6][3]].map(W.pts);
const inside=(x,z)=>zones.every(p=>W.inside(p,x,z));
const area=roofs.filter(t=>t.p.some(([x,z])=>x> -462&&x< -167&&
  (z> -201&&z< -138||z< -217&&z> -282&&x< -374)));
const rows=data.buildings.flatMap((b,bi)=>{
  const qingyi=qingyiSite(b,W.roads);
  if(!qingyi||!/^青怡[五六]街$/.test(qingyi.street))return [];
  const p=W.pts(b[4]),roof=roofs.find(t=>t.p[0][0]===p[0][0]&&t.p.join()===p.join());
  return [{...roof,p,bi,qingyi}];
});
planDiewuDoors(rows,{...W,items:W.D.items});

function site(){
  const mesh={},boxes=[],text=[];
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText:s=>text.push(s)};
  return {...W,mesh,boxes,text,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
}
const s=site();
compactQingyi(s,area);

test('all 19 Fifth and 14 Sixth walkups match once, leaving the louvred deck alone',()=>{
  const separate=[369,370,371,372,408,409,419,420];
  assert.equal(rows.length,33);
  assert.equal(s.tops.length,25);
  assert.deepEqual([...s.tops.map(t=>t.bi),...separate].sort((a,b)=>a-b),rows.map(t=>t.bi));
  assert.ok(!s.tops.some(t=>t.bi===291));
  assert.deepEqual(s.text,s.tops.flatMap(t=>['祈福'+t.qingyi.street,t.qingyi.address.match(/\d+/)[0]]));
  const mismatch=site();
  mismatch.D={...W.D,qiRim:null};
  compactQingyi(mismatch,area);
  assert.equal(mismatch.tops.length,19);
  assert.ok(mismatch.tops.every(t=>t.qingyi.street==='青怡五街'));
  const full=site();
  qingyiDoorDetail(full,rows.filter(t=>!separate.includes(t.bi)));
  assert.deepEqual(s.fits.slice(-full.fits.length),full.fits);
  assert.equal(full.mesh.qingyiLantern.nv,5*4*25);
  assert.equal(full.boxes.filter(b=>b[4]===3.744).length,18);
});

test('front doors face their lane, with open walls and both edges of the approach on the kerb',()=>{
  const {P,nv}=s.mesh.pave;
  for(const t of s.tops){
    const e=t.walkup;
    assert.deepEqual(e,rows.find(r=>r.bi===t.bi).walkup);
    assert.equal(e.edge,t.qingyi.frontEdge);
    const {x,z,dx,dz,nx,nz,depth}=e;
    if(t.bi===292||t.bi===293)assert.ok(x< -196&&Math.abs(nx)<.02);
    const [[a,b],[c,d]]=t.qingyi.lane.path,slope=(d-b)/(c-a);
    const gap=(b+(x-a)*slope-z)/(nz-nx*slope);
    assert.ok(gap>depth+2&&gap<14);
    for(const h of [depth,gap-2.14/Math.abs(nz-nx*slope)])for(const u of [-.94,.94]){
      const X=x+h*nx+u*dx,Z=z+h*nz+u*dz;
      let nearest=Infinity;
      for(let j=0;j<nv*3;j+=3)nearest=Math.min(nearest,Math.hypot(P[j]-X,P[j+2]-Z));
      assert.ok(nearest<.001,[t.bi,h,u,nearest]);
    }
    for(const [a,b] of s.walls){
      if((a-x)*nx+(b-z)*nz>.05&&(a-x)*nx+(b-z)*nz<gap)
        assert.ok(Math.abs((a-x)*dx+(b-z)*dz)>1.4,[t.bi,a,b]);
    }
  }
  const lane=s.mesh.lane;
  assert.ok(lane.P.subarray(0,lane.nv*3).some((v,i)=>i%3===0&&v< -454.9&&lane.P[i+2]< -246));
});

test('Fifth street ends and the two kettle ends put equipment on the returns only',()=>{
  const selected=rows.filter(t=>wingStart(t.p,t.qingyi));
  assert.deepEqual(selected.map(t=>t.bi),[324,355,362,369,408]);
  for(const t of selected){
    const {p,bi}=t,start=wingStart(p,t.qingyi),plans=qingluPlan(p,t);
    for(let i=start;i<start+5;i++){
      const fits=[],tmp=site();
      assert.ok(plans[i].cells.every(cell=>cell==='solid'));
      qingluTrim(plans[i],{a:p[i],b:p[(i+1)%16],top:t.top-1,hi:t.lo,par:1,trim:[1,1,1],
        tint:[1,1,1],bi,cx:0,cz:0,Q:tmp.buf('plain'),buf:tmp.buf,rng:W.rng,fits});
      if((i-start)%2===0)assert.equal(fits.length,0);
      else assert.ok(fits.length>=3&&fits.length<=4);
      // The four glazed slots belong to qingyiCircle. No second layer here.
      if((bi===369||bi===408)&&i===start+2)assert.equal(tmp.mesh.metal.nv,0);
      for(const [k,x,y,z] of fits){
        assert.equal(k,3);
        assert.ok(y>t.lo&&y<t.top&&inside(x,z));
      }
    }
  }
});

test('both boundaries contain the new panels and garden corners within the compact budget',()=>{
  for(const {P,nv} of Object.values(s.mesh))for(let i=0;i<nv*3;i+=3)
    assert.ok(Number.isFinite(P[i+1])&&inside(P[i],P[i+2]),P.subarray(i,i+3).toString());
  for(const [,x,y,z,w,h,d,,angle=0] of s.boxes)
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])
      assert.ok(inside(x+a*Math.cos(angle)+b*Math.sin(angle),z-a*Math.sin(angle)+b*Math.cos(angle)));
  const lean=site(),whole=site();
  for(const t of s.tops){
    compactWalkupShell(lean,t);
    compactWalkupShell(whole,{...t,court:false});
  }
  const count=t=>Object.values(t.mesh).reduce((n,m)=>n+m.ni/3,0);
  assert.ok(count(lean)<.5*count(whole));
  assert.ok(lean.fits.length<.22*whole.fits.length);
  assert.ok(count(s)<40000&&s.fits.length<1150&&s.boxes.length<1850);
});
