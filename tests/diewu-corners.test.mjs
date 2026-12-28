import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {compactDiewu,atDiewuDoor,diewuCorners} from '../diewu-corners.js';
import {diewuParking} from '../diewu-parking.js';
import {obstructedParking} from '../parking-clearance.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
const within=(x,z)=>W.inside(estate,x,z);
function site(){
  const mesh={},boxes=[],solids=[];
  return {...W,mesh,fits:[],tops:[],walls:[],boxes,solids,buf:m=>mesh[m]??=new W.Buf(),
    box:(...p)=>boxes.push(p),solid:(...p)=>solids.push(p)};
}

test('The four 蝶舞 lanes and all moved parking stay inside 祈福新邨',()=>{
  const {diewuBays,bays,items,parkingMouth}=W.D;
  const blocked=obstructedParking(items);
  const counts=new Map();
  for(const id of [481,483,485,487]){
    const r=W.roads[id];
    for(let i=0;i<=500;i++)assert.ok(within(...W.at(r,r.len*i/500)));
    counts.set(id,0);
  }
  for(const bay of diewuBays){
    const [x,z,A]=bay,[X,Z]=parkingMouth.get(bay);
    assert.ok(bays.includes(bay)&&!blocked(x,z)&&within(x/10,z/10));
    const id=A===309?481:[...counts.keys()].find(i=>Math.abs(W.roads[i].p[0][1]-Z/10)<5);
    assert.ok(id);
    counts.set(id,counts.get(id)+1);
    if(A===262){
      assert.equal(z,Z-27);
      if(bay===W.D.tenthCourt?.diagonal)assert.deepEqual([X,Z,x],[-3232,1394,-3267]);
      else assert.ok(x>X&&x<=X+15);
    }
    const car=items.find(([u,v,k])=>x===u&&z===v&&k===4);
    const a=car[3]/100;
    assert.ok(Math.abs(Math.cos(a-A/100))>.999);
    for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
      const p=x/10+u*Math.sin(a)+v*Math.cos(a),q=z/10+u*Math.cos(a)-v*Math.sin(a);
      assert.ok(within(p,q)&&W.roadGap(p,q)>0);
    }
  }
  assert.deepEqual([...counts.values()],[29,32,39,30]);
});

test('The two 十街 bend bays clear the bike on both approaches and retain separate aprons',()=>{
  const r=W.roads[481];
  const bays=[...W.D.diewuBays].filter(b=>b[2]===309);
  assert.deepEqual(bays.map(b=>W.D.parkingMouth.get(b)),[[-1892,1322,309],[-1867,1310,309]]);
  const s=Math.sin(3.09),c=Math.cos(3.09),[[a,b],[x,z]]=bays;
  assert.ok(Math.abs((a-x)*c-(b-z)*s)>35);
  for(const sign of [-1,1])for(let station=257;station<289;station+=.09){
    const [X,Z,u,v]=W.at(r,station);
    for(const [p,q] of bays){
      const dx=X-sign*.65*v-p/10,dz=Z+sign*.65*u-q/10;
      const length=Math.max(0,Math.abs(dx*s+dz*c)-2.6);
      const width=Math.max(0,Math.abs(dx*c-dz*s)-1.2);
      assert.ok(Math.hypot(length,width)>2.3);
    }
  }
  const roads=data.roads.slice();
  roads[481]=roads[481].with(5,roads[481][5].with(4,-1670));
  assert.equal(diewuParking({...data,roads},new Set()).diewuBays.size,128);
});

test('The parking overlay preserves matched pairs, plant counts, and unrecognised streets',()=>{
  const graded=new Set(),d=diewuParking(data,graded);
  assert.deepEqual(graded,d.diewuBays);
  assert.equal(d.items.length,data.items.length);
  assert.equal(d.bays.length,data.bays.length);
  assert.equal(diewuParking(d,graded),d);
  for(const [i,row] of d.items.entries())if(row!==data.items[i]){
    const [x,z,k]=data.items[i];
    assert.ok(within(row[0]/10,row[1]/10));
    assert.deepEqual(row.slice(2),data.items[i].slice(2));
    if(k!==4)assert.ok(k<3&&Math.hypot(row[0]-x,row[1]-z)<=30);
  }
  const changed={...data,roads:data.roads.with(485,data.roads[487])};
  const other=diewuParking(changed,new Set());
  assert.equal(other.diewuBays.size,130-39);
});

test('Only sixty-seven matching six-storey shells receive the compact walk-up treatment',()=>{
  const s=site();
  compactDiewu(s,roofs);
  assert.equal(s.tops.length,67);
  const ids=[1037,1038,1039,1040,1041,1047,1048,1049,1050,1042,1051,1055,1056,1073,1092,1099,1100,1101,1102,1103,1104,1079,1080,1105,1106,1107,1086,1087,1108,1097,1098,1081,1096,1084,1085,1109,1088,1089,1095,1078,1094,1093,1072,1082,1083,1091,1090,1077,1076,1074,1075,1064,1065,1066,1067,1068,1069,1070,1071,1052,1053,1054,1057,1058,1059,1060,1061];
  for(const id of ids){
    const p=W.pts(data.buildings[id][4]);
    assert.ok(p.every(q=>within(...q)));
    assert.ok(s.tops.some(t=>t.p.join()===p.join()||t.p.join()===p.toReversed().join()));
  }
  assert.equal(s.walls.length,200+s.tops.reduce((n,t)=>n+t.p.length,0));
  assert.equal(s.mesh.rail.nv,67*4);
  assert.equal(s.mesh.foyer.nv,67*5*4);
  assert.ok(s.mesh.white.nv>800&&s.mesh.walkupIron.nv>1800);
  assert.ok(Object.values(s.mesh).reduce((n,b)=>n+b.ni/3,0)<204940);
  const cleared=W.D.items.filter(([x,z,k])=>atDiewuDoor({x:x/10,z:z/10,k}));
  assert.equal(cleared.length,23);
  assert.ok(cleared.every(a=>a[2]===2));
  const other=site();
  compactDiewu(other,roofs.map(t=>s.tops.some(({p})=>t.p===p)?{...t,floors:7}:t));
  assert.equal(other.tops.length,0);
  assert.ok(cleared.every(([x,z,k])=>!atDiewuDoor({x:x/10,z:z/10,k})));
});

for(const compact of [true,false])test('The Eighth gate and Ninth benches clear both routes in '+(compact?'compact':'full'),()=>{
  const s=site();
  diewuCorners(s,compact);
  assert.equal(s.walls.length,8);
  assert.equal(s.solids.length,6);
  assert.equal(s.mesh.white.nv,24);
  for(const [x,z,X,Z] of s.walls)for(let k=0;k<=100;k++){
    const a=x+(X-x)*k/100,b=z+(Z-z)*k/100;
    assert.ok(within(a,b)&&W.roadGap(a,b)>.4);
  }
  for(const [,x,y,z,w,h,d] of s.boxes){
    assert.ok(within(x,z)&&Number.isFinite(y)&&h>0&&w>0&&d>0);
    if(z>290)assert.ok(Math.abs(z-314.16)-d/2>2.75);
  }
  const {P,nv}=s.mesh.white;
  for(let i=0;i<nv*3;i+=3){
    assert.ok(W.roadGap(P[i],P[i+2])<0);
    assert.ok(Math.abs(P[i+1]-W.ground(P[i],P[i+2])-.146)<.001);
  }
});
