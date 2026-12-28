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
import {compactDiewu,diewuCorners} from '../diewu-corners.js';
import {diewuSite} from '../diewu-site.js';
import {walkupPlan} from '../diewu-elevation.js';
import {planDiewuDoors,diewuDoors} from '../diewu-doors.js';
import {ninthHomes,ninthCourt,southRowParking} from '../diewu-south.js';
import {ninthVerge} from '../diewu-verge.js';
import {ninthJunction,ninthOpening,ninthSkirt} from '../diewu-ninth.js';
import {signSites} from '../street-signs.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap,pts,inside}=W;
const estate=pts(D.estate[0]),zone=pts(D.zones[7][3]);
const insideBoth=(x,z)=>inside(estate,x,z)&&inside(zone,x,z);
const sites=ninthHomes.map(id=>{
  const p=pts(D.buildings[id][4]);
  const {lo,top,floors}=roofs.find(t=>t.p.join()===p.join());
  return {id,p,lo,top,floors,diewu:diewuSite(D.buildings[id])};
});
planDiewuDoors(sites,{ground,roadGap,items:D.items});
const {roadH}=roadIndex(W.roads),row=W.roads[483];

test('The ten existing stairs on 蝶舞九街 line up with the kerb and clear both blue posts',()=>{
  const signs=signSites(W.roads,roadH).filter(t=>t.name===row.n);
  assert.equal(signs.length,2);
  assert.ok(signs.every(({x,z})=>insideBoth(x,z)));
  assert.deepEqual(D.buildings.flatMap((b,i)=>ninthCourt(pts(b[4]))?[i]:[]),ninthHomes.toSorted());
  const original=[-448.575,-418.6,-392.1,-360.994,-332.708,-288.15,-259.894,-232,-207.25,-187.9];
  for(const [i,t] of sites.entries()){
    const {id,p,walkup:e,diewu,lo,top,floors}=t;
    assert.equal(ninthCourt(p),id);
    assert.ok(p.every(q=>insideBoth(...q)));
    assert.ok(floors===6&&Math.abs(top-lo-19.6)<.02);
    assert.ok(e.nz<-.99&&e.hits.length===0&&Math.abs(e.x-original[i])<.001);
    const plans=walkupPlan(p,diewu,e);
    assert.equal(plans[p.length/2].south,id);
    assert.equal(plans[p.length/2].cells.filter(q=>q==='balcony').length,2);
    assert.deepEqual(plans.filter(q=>q.service).map(q=>q.service),id===1073?[15,17]:[]);
    const pad=[];
    diewuDoors([t],{ground,box(){},buf:m=>({quad(...a){if(m==='pave')pad.push(a.slice(0,4));}})});
    for(const tile of pad){
      for(const [x,,z] of tile){
        assert.ok(insideBoth(x,z));
        for(const s of signs)assert.ok(Math.hypot(x-s.x,z-s.z)>1.8);
      }
      const [x,y,z]=tile[0],[X,Y,Z]=tile[2];
      assert.ok(Math.abs((y+Y)/2-ground((x+X)/2,(z+Z)/2)-.055)<.005);
    }
    for(const [x,,z] of pad.at(-1).slice(2)){
      const gap=seg(x,z,...row.p)[0]-row.w/2;
      assert.ok(gap>.15&&gap<.26);
    }
  }
});

test('Compact and full garden walls leave the same openings at 九街',()=>{
  const collect=compact=>{
    const mesh={},s={...W,tops:compact?[]:sites,walls:[],fits:[],boxes:[],solids:[]};
    s.buf=m=>mesh[m]??=new W.Buf();
    s.box=(...a)=>s.boxes.push(a);
    s.solid=(...a)=>s.solids.push(a);
    if(compact)compactDiewu(s,roofs);
    diewuCorners(s,compact);
    const local=(x,z)=>x> -459&&x< -169&&z>229&&z<260;
    for(const [,x,y,z,w,h,d,,a=0] of s.boxes)if(local(x,z)){
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        assert.ok(insideBoth(x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)));
    }
    for(const {P,nv} of Object.values(mesh))for(let i=0;i<nv*3;i+=3)if(local(P[i],P[i+2]))
      assert.ok(insideBoth(P[i],P[i+2])&&Number.isFinite(P[i+1]));
    const walls=s.walls.filter(([x,z])=>local(x,z)&&!sites.some(t=>t.p.some(([X,Z])=>X===x&&Z===z)));
    assert.equal(walls.length,32);
    for(const [a,b,c,d] of walls)for(let i=0;i<=40;i++){
      const x=a+(c-a)*i/40,z=b+(d-b)*i/40;
      assert.ok(insideBoth(x,z)&&roadGap(x,z)>1.2);
    }
    for(const {p,walkup:e} of sites){
      assert.ok(s.tops.some(t=>p.join()===t.p.join()));
      for(const u of [-.65,.65])for(let d=1.4;d<=e.depth;d+=.1){
        const x=e.x+u*e.dx+d*e.nx,z=e.z+u*e.dz+d*e.nz;
        for(const [a,b,c,h] of walls)assert.ok(seg(x,z,[a,b],[c,h])[0]>.74);
      }
    }
    return walls.map(q=>q.join()).sort();
  };
  assert.deepEqual(collect(true),collect(false));
});

test('The paved corner returns meet both road edges with no centre obstacle',()=>{
  const Q=new W.Buf(),cx=-312.643,cz=227.585;
  ninthSkirt({ground,buf:()=>Q});
  assert.equal(Q.ni,4*8*11*3);
  for(let j=0;j<Q.ni;j+=3){
    const a=Q.I[j]*3,b=Q.I[j+1]*3,c=Q.I[j+2]*3,{P}=Q;
    const up=(P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2]);
    assert.ok(up>0);
    const x=P[a],z=P[a+2];
    assert.ok(insideBoth(x,z)&&Math.abs(P[a+1]-ground(x,z)-.083)<.0001);
    assert.ok(ninthOpening(85,x,z)&&ninthOpening(483,x,z)&&!ninthOpening(484,x,z));
    assert.ok(Math.abs(x-cx)>2.54&&Math.abs(z-cz)>2.54);
  }
  for(const [x,z,k] of D.items)if(k<3)assert.ok(Math.hypot(x/10-cx,z/10-cz)>8.52);
});

test('Six existing pairs move behind the west kerb of 青怡路, clear of both lanes and roots',()=>{
  const graded=new Set(),before=ninthVerge(southRowParking(tenthCourt(diewuParking(data,graded),graded),graded),graded);
  const missing={...before,roads:before.roads.with(483,before.roads[482])};
  const size=graded.size;
  assert.equal(ninthJunction(missing,graded),missing);
  assert.equal(graded.size,size);
  const after=ninthJunction(before,graded);
  assert.equal(ninthJunction(after,graded),after);
  assert.equal(graded.size,size+6);
  assert.equal(before.bays.length,after.bays.length);
  assert.equal(before.items.length,after.items.length);
  for(const [i,[X,Z,k]] of after.items.entries())if(after.items[i]!==before.items[i]){
    const [x,z,K]=before.items[i];
    assert.equal(k,K);
    assert.ok(insideBoth(X/10,Z/10)&&insideBoth(x/10,z/10));
  }
  const blocked=obstructedParking(D.items);
  for(const bay of D.ninthJunction){
    const [X,Z,A]=bay,s=Math.sin(A/100),c=Math.cos(A/100);
    assert.ok(D.items.some(t=>t[0]===X&&t[1]===Z&&t[2]===4&&Math.abs(Math.cos((t[3]-A)/100))>.9999));
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(X/10,Z/10,roadH,A/100));
    for(const [x,z,k] of D.items)if(k<4&&Math.abs(x-X)<50&&Math.abs(z-Z)<50){
      const u=(x-X)/10,v=(z-Z)/10;
      assert.ok(Math.hypot(Math.max(0,Math.abs(u*s+v*c)-2.9),Math.max(0,Math.abs(u*c-v*s)-1.61))>.54);
    }
    const pad=paveBay(bay,true,ground,m=>{assert.equal(m,'lane');return new W.Buf()},1.61,false);
    for(const [x,y,z] of pad)assert.ok(insideBoth(x,z)&&y>ground(x,z)+.1&&y<ground(x,z)+.13);
    for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
      const x=X/10+u*s+v*c,z=Z/10+u*c-v*s;
      assert.ok(insideBoth(x,z)&&roadGap(x,z)>.24);
    }
  }
});
