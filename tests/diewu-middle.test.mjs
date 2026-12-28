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
import {middleHomes,middleCourt,eighthHomes,eighthCourt,southRowParking} from '../diewu-south.js';
import {endPlanting} from '../diewu-ends.js';
import {ninthVerge,eighthVerge,eighthOpening} from '../diewu-verge.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap,pts,inside}=W;
const estate=pts(D.estate[0]),zone=pts(D.zones[7][3]);
const insideBoth=(x,z)=>inside(estate,x,z)&&inside(zone,x,z);
for(const lane of [482,484]){
const eighth=lane===484;
const homes=eighth?eighthHomes:middleHomes,court=eighth?eighthCourt:middleCourt;
const sites=homes.map(id=>{
  const p=pts(D.buildings[id][4]);
  const {lo,top,floors}=roofs.find(t=>t.p.join()===p.join());
  return {id,p,lo,top,floors,diewu:diewuSite(D.buildings[id])};
});
planDiewuDoors(sites,{ground,roadGap,items:D.items});

test('Only the selected north-facing entrances receive fitted approaches on '+lane,()=>{
  const matches=D.buildings.flatMap((b,i)=>court(pts(b[4]))?[i]:[]);
  assert.deepEqual(matches,eighth?[1064,1065,1066,1067,1068,1069,1070,1071]:[1078,1084,1085,1088,1089,1092,1093,1094,1095,1109]);
  for(const {id,p,diewu,walkup,lo,top,floors} of sites){
    assert.equal(court(p),id);
    assert.equal(court(p.with(0,[p[0][0]+.1,p[0][1]])),undefined);
    assert.ok(p.every(q=>insideBoth(...q)));
    assert.ok(diewu.roadIndex===lane&&walkup.nz<-.99&&walkup.depth>5&&walkup.hits.length===0);
    assert.ok(floors===6&&Math.abs(top-lo-19.6)<.02);
    const plans=walkupPlan(p,diewu,walkup),rear=plans[p.length/2];
    assert.deepEqual(plans.filter(q=>q.service).map(q=>q.service),id===1092?[7,9,11]:[]);
    assert.equal(rear.south,id);
    assert.equal(rear.cells.filter(k=>k==='balcony').length,2);
    if([1084,1085,1088,1066,1067,1070,1071].includes(id))assert.deepEqual(rear.cells,['bay','bay','balcony','balcony','bay','bay']);
    if(eighth)for(const off of [-1.19,1.19])
      assert.ok(eighthOpening(walkup.x+off,walkup.z-walkup.depth));
    const pad=[];
    diewuDoors(sites.filter(t=>t.id===id),{ground,box(){},buf:m=>({quad(...a){if(m==='pave')pad.push(a.slice(0,4));}})});
    for(const poly of pad){
      for(const [x,,z] of poly)assert.ok(insideBoth(x,z));
      for(const [a,b] of [[0,2],[1,3]]){
        const [x,y,z]=poly[a],[X,Y,Z]=poly[b];
        assert.ok(Math.abs((y+Y)/2-ground((x+X)/2,(z+Z)/2)-.055)<.006);
      }
    }
    for(const [x,,z] of pad.at(-1).slice(2))assert.ok(roadGap(x,z)>.15&&roadGap(x,z)<.23);
  }
});

test('The compact and full gate openings agree, with no aperture lost to nearby parking on '+lane,()=>{
  const collect=compact=>{
    const mesh={},s={...W,tops:compact?[]:sites,walls:[],fits:[],boxes:[],solids:[]};
    s.buf=m=>mesh[m]??=new W.Buf();
    s.box=(...a)=>s.boxes.push(a);
    s.solid=(...a)=>s.solids.push(a);
    if(compact)compactDiewu(s,roofs);
    diewuCorners(s,compact);
    const local=(x,z)=>x> -459&&x< -169&&(eighth?z>270&&z<301:z>184&&z<215);
    for(const [,x,y,z,w,h,d,,a=0] of s.boxes)if(local(x,z)){
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        assert.ok(insideBoth(x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)));
    }
    for(const {P,nv} of Object.values(mesh))for(let i=0;i<nv*3;i+=3)if(local(P[i],P[i+2]))
      assert.ok(insideBoth(P[i],P[i+2])&&Number.isFinite(P[i+1]));
    const walls=s.walls.filter(([x,z])=>local(x,z)&&!sites.some(t=>t.p.some(([X,Z])=>X===x&&Z===z)));
    assert.equal(walls.length,eighth?24:33);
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

test('Parking and tree changes are atomic and keep every position in the two polygons on '+lane,()=>{
  const graded=new Set(),before=eighth?endPlanting(data):southRowParking(tenthCourt(diewuParking(data,graded),graded),graded),prior=new Set(graded);
  const update=eighth?eighthVerge:ninthVerge;
  const missing=before.items.find(([x,z,k])=>k===4&&(eighth?x===-4455&&z===2751:x===-4462&&z===1876));
  for(const altered of [{...before,items:before.items.filter(q=>q!==missing)},
    {...before,roads:before.roads.with(lane,before.roads[481])}]){
    assert.equal(update(altered,graded),altered);
    assert.deepEqual(prior,graded);
  }
  const after=update(before,graded),counts=[0,0,0,0,0];
  assert.equal(update(after,graded),after);
  assert.equal(graded.size,prior.size+(eighth?35:31));
  assert.equal(before.bays.length,after.bays.length);
  assert.equal(before.items.length,after.items.length);
  for(const [i,[X,Z,k]] of after.items.entries())if(after.items[i]!==before.items[i]){
    const [x,z,K]=before.items[i];
    assert.equal(k,K);
    assert.ok(insideBoth(X/10,Z/10)&&insideBoth(x/10,z/10));
    assert.ok(Math.hypot(X-x,Z-z)<(eighth?115:64));
    counts[k]++;
  }
  assert.equal(counts[4],eighth?35:31);
  assert.equal(counts[0]+counts[1]+counts[2],eighth?61:70);
});

test('Unmarked parking margins clear the road, all stairs and the planting on '+lane,()=>{
  const blocked=obstructedParking(D.items),{roadH}=roadIndex(W.roads);
  const near=D.items.filter(([x,z,k])=>k<4&&x>=-4580&&x<=-1700&&(eighth?z>=2700&&z<3020:z>=1830&&z<2140));
  for(const bay of eighth?D.eighthVerge:D.ninthVerge){
    const [X,Z,A]=bay,s=Math.sin(A/100),c=Math.cos(A/100),half=A===158?1.43:1.61;
    assert.ok(D.items.some(t=>t[0]===X&&t[1]===Z&&t[2]===4&&Math.abs(Math.cos((t[3]-A)/100))>.9999));
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(X/10,Z/10,roadH,A/100));
    for(const [x,z] of near){
      const u=(x-X)/10,v=(z-Z)/10;
      assert.ok(Math.hypot(Math.max(0,Math.abs(u*s+v*c)-2.9),Math.max(0,Math.abs(u*c-v*s)-half))>.53,[X,Z,x,z].join());
    }
    if(eighth&&A===158)for(const x of [-440.6,-183.3]){
      assert.ok(Math.abs(x-X/10)>4.62);
      assert.ok(eighthOpening(x,274));
    }
    const pad=paveBay(bay,true,ground,m=>{assert.equal(m,'lane');return new W.Buf()},half,false);
    for(const [x,y,z] of pad)assert.ok(insideBoth(x,z)&&y>ground(x,z)+.09&&y<ground(x,z)+.14);
    for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
      const x=X/10+u*s+v*c,z=Z/10+u*c-v*s;
      assert.ok(insideBoth(x,z)&&roadGap(x,z)>.16);
    }
    if(A===158)for(const {walkup:e} of sites)assert.ok(Math.abs(X/10-e.x)>4.62);
  }
});
}
