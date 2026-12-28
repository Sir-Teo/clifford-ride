import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {roadIndex,blocksTravelLane,seg} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {paveBay} from '../parking-grade.js';
import {compactDiewu,diewuCorners} from '../diewu-corners.js';
import {diewuSite} from '../diewu-site.js';
import {walkupPlan} from '../diewu-elevation.js';
import {planDiewuDoors,diewuDoors} from '../diewu-doors.js';
import {eighthStreetHomes,eighthStreet} from '../diewu-south.js';
import {eighthStreetParking,eighthVerge,diewuOpening} from '../diewu-verge.js';
import {endPlanting} from '../diewu-ends.js';
import {signSites} from '../street-signs.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap,pts,inside}=W;
const estate=pts(D.estate[0]),zone=pts(D.zones[7][3]);
const insideBoth=(x,z)=>inside(estate,x,z)&&inside(zone,x,z);
const rows=D.buildings.flatMap(b=>{
  const diewu=diewuSite(b);
  if(!diewu||diewu.roadIndex<481||diewu.roadIndex>486)return [];
  const ring=pts(b[4]),other=ring.toReversed().join(),key=ring.join();
  const t=roofs.find(t=>t.p.join()===key||t.p.join()===other);
  return [{...t,diewu}];
});
planDiewuDoors(rows,{ground,roadGap,items:D.items});
const sites=rows.filter(t=>t.diewu.roadIndex===485);
const {roadH}=roadIndex(W.roads);

test('All ten 八街 stairs clear the western street blade and reach the south kerb',()=>{
  const signs=signSites(W.roads,roadH).filter(t=>t.name==='蝶舞八街');
  const west=signs.find(t=>t.x<-400);
  assert.ok(west&&insideBoth(west.x,west.z)&&roadGap(west.x,west.z)>.8);
  assert.deepEqual(D.buildings.flatMap((b,i)=>eighthStreet(pts(b[4]))?[i]:[]),eighthStreetHomes.toSorted());
  assert.equal(sites.length,10);
  for(const t of sites){
    const {p,diewu,walkup:e,lo,top,floors}=t,id=eighthStreet(p);
    assert.ok(p.every(q=>insideBoth(...q))&&floors===6&&Math.abs(top-lo-19.6)<.02);
    assert.ok(e.nz<-.99&&e.hits.length===0);
    const plans=walkupPlan(p,diewu,e);
    const south=plans.findIndex(w=>w.south===id);
    assert.equal(south,p.length/2-([1053,1054,1055,1056].includes(id)?1:0));
    assert.equal(plans[south].cells.filter(q=>q==='balcony').length,2);
    assert.deepEqual(plans.flatMap((w,i)=>w.service?[i]:[]),id===1061?[3,5,7,9,11]:id===1056?[14,16]:[]);
    const pad=[];
    diewuDoors([t],{ground,box(){},buf:m=>({quad(...a){if(m==='pave')pad.push(a.slice(0,4));}})});
    for(const tile of pad)for(const [x,,z] of tile){
      assert.ok(insideBoth(x,z));
      assert.ok(Math.hypot(x-west.x,z-west.z)>1.8);
    }
    for(const [x,,z] of pad.at(-1).slice(2)){
      const gap=seg(x,z,...W.roads[485].p)[0]-W.roads[485].w/2;
      assert.ok(gap>.15&&gap<.26);
    }
  }
});

test('Kerb cuts on 481–486 match the 58 extended paths, including the bend',()=>{
  const cut=W.kerbCuts([]);
  const counts=Array(6).fill(0);
  for(const {walkup:e,diewu:{roadIndex:i}} of rows){
    if(e.nz>-.9)continue;
    const road=W.roads[i];
    const coords=[e.x+e.depth*e.nx,e.z+e.depth*e.nz];
    let gap=Infinity,at;
    for(let j=1;j<road.p.length;j++){
      const a=road.p[j-1],b=road.p[j],u=b[0]-a[0],v=b[1]-a[1],len=Math.hypot(u,v);
      const t=Math.max(0,Math.min(1,((coords[0]-a[0])*u+(coords[1]-a[1])*v)/(len*len)));
      const x=a[0]+t*u,z=a[1]+t*v,d=Math.hypot(coords[0]-x,coords[1]-z);
      if(d<gap){
        gap=d;
        at=(s,h)=>[x+(u*s-v*h)/len,z+(v*s+u*h)/len];
      }
    }
    for(const step of [-1.16,0,1.16]){
      const [x,z]=at(step,2.83);
      assert.ok(insideBoth(x,z));
      assert.ok(diewuOpening(i,x,z)&&cut(x,z,road,-.05),[i,x,z].join());
      assert.ok(!diewuOpening(i,...at(step,-2.83)));
    }
    counts[i-481]++;
  }
  assert.deepEqual(counts,[10,10,10,8,10,10]);
});

test('The two modes keep matching physical garden walls and openings on 八街',()=>{
  function collect(compact){
    const mesh={},s={...W,tops:compact?[]:sites,walls:[],fits:[],boxes:[],solids:[]};
    s.buf=m=>mesh[m]??=new W.Buf();
    s.box=(...a)=>s.boxes.push(a);
    s.solid=(...a)=>s.solids.push(a);
    if(compact)compactDiewu(s,roofs);
    diewuCorners(s,compact);
    const local=(x,z)=>x> -457&&x< -169&&z>316&&z<343;
    for(const [,x,y,z,w,h,d,,a=0] of s.boxes)if(local(x,z)){
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        assert.ok(insideBoth(x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)));
    }
    const walls=s.walls.filter(([x,z])=>local(x,z)&&!sites.some(t=>t.p.some(([X,Z])=>X===x&&Z===z)));
    assert.equal(walls.length,30);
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
    if(compact)assert.ok(Object.values(mesh).reduce((n,b)=>n+b.nv,0)<401000);
    return walls.map(q=>q.join()).sort();
  }
  assert.deepEqual(collect(true),collect(false));
});

test('Four fitted cars and every moved plant remain inside, clear of travel and parking',()=>{
  const graded=new Set(),before=eighthVerge(endPlanting(data),graded);
  const missing=before.items.find(([x,z,k])=>x===-3151&&z===3379&&k===4);
  const mismatch={...before,items:before.items.filter(t=>t!==missing)};
  assert.equal(eighthStreetParking(mismatch,graded),mismatch);
  const after=eighthStreetParking(before,graded);
  assert.equal(eighthStreetParking(after,graded),after);
  assert.equal(before.bays.length,after.bays.length);
  assert.equal(before.items.length,after.items.length);
  let changes=0;
  for(const [i,[X,Z,k]] of after.items.entries())if(after.items[i]!==before.items[i]){
    const [x,z,K]=before.items[i];
    assert.equal(k,K);
    assert.ok(insideBoth(X/10,Z/10)&&insideBoth(x/10,z/10));
    assert.ok(Math.hypot(X-x,Z-z)<111);
    changes++;
  }
  assert.equal(changes,22);
  const blocked=obstructedParking(D.items);
  const near=D.items.filter(([x,z,k])=>k<4&&x>=-3250&&x<=-3000&&z>=3170&&z<3560);
  assert.equal(D.eighthStreet.size,4);
  for(const bay of D.eighthStreet){
    const [X,Z,A]=bay,s=Math.sin(A/100),c=Math.cos(A/100),half=A===-157?1.61:1.43;
    assert.ok(D.items.some(t=>t[0]===X&&t[1]===Z&&t[2]===4&&t[3]===A));
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(X/10,Z/10,roadH,A/100));
    for(const [x,z] of near){
      const u=(x-X)/10,v=(z-Z)/10;
      assert.ok(Math.hypot(Math.max(0,Math.abs(u*s+v*c)-2.9),Math.max(0,Math.abs(u*c-v*s)-half))>.53);
    }
    const pad=paveBay(bay,true,ground,m=>{assert.equal(m,'lane');return new W.Buf()},half,false);
    for(const [x,y,z] of pad)assert.ok(insideBoth(x,z)&&roadGap(x,z)>.03&&y>ground(x,z)+.09&&y<ground(x,z)+.14);
  }
});
