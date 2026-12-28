import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {roadIndex,blocksTravelLane,seg} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {paveBay} from '../parking-grade.js';
import {diewuParking} from '../diewu-parking.js';
import {tenthCourt} from '../diewu-court.js';
import {compactDiewu} from '../diewu-corners.js';
import {diewuSite} from '../diewu-site.js';
import {walkupPlan,walkupTrim} from '../diewu-elevation.js';
import {planDiewuDoors,diewuDoors} from '../diewu-doors.js';
import {southernHomes,southTenth,tenthDeck,southRowParking} from '../diewu-south.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap,pts,inside}=W;
const estate=pts(D.estate[0]),zone=pts(D.zones[7][3]);
const insideBoth=(x,z)=>inside(estate,x,z)&&inside(zone,x,z);
const sites=southernHomes.map(id=>{
  const p=pts(D.buildings[id][4]);
  const {lo,top,floors}=roofs.find(t=>t.p.join()===p.join());
  return {id,p,lo,top,floors,diewu:diewuSite(D.buildings[id])};
});
planDiewuDoors(sites,{ground,roadGap,items:D.items});

test('Ten six-storey sections on the southern side of 蝶舞十街 have two rear balcony columns each',()=>{
  const matches=D.buildings.flatMap((b,i)=>southTenth(pts(b[4]))?[i]:[]);
  assert.deepEqual(matches,[1081,1086,1087,1096,1097,1098,1099,1100,1107,1108]);
  for(const {id,p,diewu,walkup,lo,top,floors} of sites){
    assert.equal(southTenth(p),id);
    assert.equal(southTenth(p.with(0,[p[0][0]+.1,p[0][1]])),undefined);
    assert.ok(p.every(q=>insideBoth(...q)));
    assert.equal(floors,6);
    assert.ok(diewu.roadIndex===481&&walkup.nz<-.99);
    const plans=walkupPlan(p,diewu,walkup),i=p.length/2,a=p[i],b=p[i+1],rear=plans[i];
    assert.deepEqual(plans.filter(q=>q.south).map(q=>q.south),[id]);
    assert.equal(rear.south,id);
    assert.notEqual(i,walkup.edge);
    assert.equal(rear.pediment,[1096,1097,1098].includes(id));
    assert.equal(rear.cells.filter(k=>k==='balcony').length,2);
    if([1086,1087,1081].includes(id))assert.deepEqual(rear.cells,['bay','bay','balcony','balcony','bay','bay']);
    const mesh={},buf=m=>mesh[m]??=new W.Buf();
    walkupTrim(rear,{a,b,top:top-1,hi:lo,par:1,trim:[1,1,1],tint:[.9,.9,.9],
      Q:buf('plain'),buf,cx:diewu.cx,cz:diewu.cz,bi:id});
    for(const {P,nv} of Object.values(mesh))for(let k=0;k<nv*3;k+=3){
      assert.ok(insideBoth(P[k],P[k+2])&&roadGap(P[k],P[k+2])>.65&&Number.isFinite(P[k+1]));
    }
  }
});

test('The inset roofs cover their original rings once, including the two split finishes',()=>{
  for(const {id,p,top} of sites){
    const q=new W.Buf();
    assert.equal(tenthDeck(id+1,p,q,top),false);
    assert.equal(tenthDeck(id,p,q,top),true);
    const {P,I,nv,ni}=q;
    assert.equal(ni/3,5*p.length-2+([1087,1108].includes(id)?6:0));
    for(let i=0;i<nv*3;i+=3){
      assert.ok(insideBoth(P[i],P[i+2]));
      assert.ok(Math.min(Math.abs(P[i+1]-top),Math.abs(P[i+1]-top+.265))<.00001);
    }
    let area=0;
    for(let j=0;j<ni;j+=3){
      const a=I[j]*3,b=I[j+1]*3,c=I[j+2]*3;
      const up=(P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2]);
      if(j<12*p.length&&j%12>=6)assert.equal(Math.abs(up),0);
      else assert.ok(up>0);
      area+=up;
    }
    const total=p.reduce((sum,[x,z],i)=>sum+x*p.at(i-1)[1]-z*p.at(i-1)[0],0);
    assert.ok(Math.abs(area-total)<.006);
  }
});

test('Both kerb ends of all ten paths reach the edge of 481, with room through each garden gate',()=>{
  const s={...W,tops:[],walls:[],fits:[],boxes:[]},mesh={};
  s.buf=m=>mesh[m]??=new W.Buf();
  s.box=(...a)=>s.boxes.push(a);
  compactDiewu(s,roofs);
  const local=(x,z)=>x> -455&&x< -185&&z>146&&z<176;
  for(const [,x,y,z,w,h,d,,a=0] of s.boxes)if(local(x,z)){
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      assert.ok(insideBoth(x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)));
  }
  for(const {P,nv} of Object.values(mesh))for(let i=0;i<nv*3;i+=3)if(local(P[i],P[i+2]))
    assert.ok(insideBoth(P[i],P[i+2])&&Number.isFinite(P[i+1]));
  for(const {id,p,walkup:e} of sites){
    assert.ok(s.tops.some(t=>p.join()===t.p.join()));
    const tiles=[];
    diewuDoors(sites.filter(q=>q.id===id),{ground,box(){},buf:m=>({quad(...args){if(m==='pave')tiles.push(args.slice(0,4));}})});
    for(const [x,,z] of tiles.at(-1).slice(2))assert.ok(roadGap(x,z)>.15&&roadGap(x,z)<.24);
    if(id===1099)assert.ok(e.ends[0]-e.ends[1]>.9);
    const near=D.items.filter(([x,z,k])=>k<2&&Math.abs(x/10-e.x)<3&&Math.abs(z/10-e.z)<9);
    for(const q of tiles)for(const [x,,z] of q){
      assert.ok(insideBoth(x,z));
      for(const [a,b] of near)assert.ok(Math.hypot(x-a/10,z-b/10)>.4);
    }
    for(const u of [-.65,.65])for(let d=1.4;d<=e.depth;d+=.1){
      const x=e.x+u*e.dx+d*e.nx,z=e.z+u*e.dz+d*e.nz;
      for(const [a,b,c,h] of s.walls)if(local(a,b))assert.ok(seg(x,z,[a,b],[c,h])[0]>.74);
    }
  }
});

test('Five matching car and pad pairs turn together, clear of the three lanes and planting',()=>{
  const graded=new Set(),before=tenthCourt(diewuParking(data,graded),graded),prior=new Set(graded);
  const missing=before.items.find(([x,z,k])=>x===-3160&&z===1510&&k===4);
  for(const altered of [{...before,items:before.items.filter(q=>q!==missing)},
    {...before,roads:before.roads.with(482,before.roads[481])}]){
    assert.equal(southRowParking(altered,graded),altered);
    assert.deepEqual(prior,graded);
  }
  const after=southRowParking(before,graded),bays=Array.from(D.tenthSouth);
  assert.equal(southRowParking(after,graded),after);
  assert.equal(graded.size,prior.size+5);
  assert.equal(before.bays.length,after.bays.length);
  assert.equal(before.items.length,after.items.length);
  assert.deepEqual(after.items.filter((q,i)=>before.items[i]!==q).map(q=>q[2]).sort(),[2,2,4,4,4,4,4]);
  for(const [i,[X,Z]] of after.items.entries())if(after.items[i]!==before.items[i]){
    const [x,z]=before.items[i];
    assert.ok(insideBoth(X/10,Z/10)&&insideBoth(x/10,z/10));
  }
  assert.deepEqual(bays.map(b=>b[1]),[1510,1565,1632,1663,1694]);
  const blocked=obstructedParking(D.items),{roadH}=roadIndex(W.roads);
  const near=D.items.filter(([x,z,k])=>k<4&&Math.abs(x+3186)<55&&z>1450&&z<1750);
  for(const bay of bays){
    const [X,Z,A]=bay,s=Math.sin(A/100),c=Math.cos(A/100);
    assert.ok(D.items.some(t=>t[0]===X&&t[1]===Z&&t[2]===4&&Math.abs(Math.cos((t[3]-A)/100))>.9999));
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(X/10,Z/10,roadH,A/100));
    for(const [x,z] of near){
      const u=(x-X)/10,v=(z-Z)/10;
      assert.ok(Math.hypot(Math.max(0,Math.abs(u*s+v*c)-2.6),Math.max(0,Math.abs(u*c-v*s)-1.2))>.7);
    }
    const pad=paveBay(bay,true,ground,()=>new W.Buf(),1.546);
    for(const [x,y,z] of pad)assert.ok(insideBoth(x,z)&&y>ground(x,z)+.06&&y<ground(x,z)+.17);
    for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
      const x=X/10+u*s+v*c,z=Z/10+u*c-v*s;
      assert.ok(insideBoth(x,z));
      for(const i of [85,481,482]){
        const r=W.roads[i];
        assert.ok(r.p.slice(1).every((b,j)=>seg(x,z,r.p[j],b)[0]>r.w/2+.05));
      }
    }
  }
});
