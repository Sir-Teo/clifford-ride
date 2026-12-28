import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {compactDiewu} from '../diewu-corners.js';
import {diewuSite} from '../diewu-site.js';
import {walkupPlan,walkupTrim} from '../diewu-elevation.js';
import {westTenth} from '../diewu-west.js';
import {planDiewuDoors} from '../diewu-doors.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap,pts,inside}=W;
const estate=pts(D.estate[0]),zone=pts(D.zones[7][3]);
const insideBoth=(x,z)=>inside(estate,x,z)&&inside(zone,x,z);
const ids=[1106,1079,1080,1105];
const sites=ids.map(id=>{
  const p=pts(D.buildings[id][4]);
  const {lo}=roofs.find(t=>t.p.join()===p.join());
  return {id,p,lo,diewu:diewuSite(D.buildings[id])};
});
planDiewuDoors(sites,{ground,roadGap,items:D.items});

test('The western rear walls face away from the four stairs, with the two double bays inferred from Baidu',()=>{
  const matched=[];
  for(const [i,b] of D.buildings.entries()){
    const p=pts(b[4]);
    if(p.some((a,j)=>westTenth(a,p[(j+1)%p.length])))matched.push(i);
  }
  assert.deepEqual(matched,ids.toSorted());
  for(const {p,diewu,walkup,id,lo} of sites){
    assert.ok(p.every(q=>insideBoth(...q)));
    assert.ok(diewu.roadIndex===481&&walkup.nz>.99);
    const plans=walkupPlan(p,diewu,walkup),j=plans.findIndex(q=>q.west);
    assert.deepEqual(plans.filter(q=>q.west).map(q=>q.west),[id]);
    const a=p[j],b=p[(j+1)%p.length],q=plans[j];
    assert.ok(j!==walkup.edge&&!q.pediment&&q.sideDoor===-1);
    assert.equal(westTenth(a,[b[0]+.1,b[1]]),undefined);
    assert.equal(q.cells.filter(k=>k==='balcony').length,2);
    if(id===1079||id===1080)assert.deepEqual(q.cells,['bay','bay','balcony','balcony','bay','bay']);
    const mesh={},buf=m=>mesh[m]??=new W.Buf();
    walkupTrim(q,{a,b,top:lo+18.6,hi:lo,par:1,trim:[1,1,1],tint:[.9,.9,.9],
      Q:buf('plain'),buf,cx:diewu.cx,cz:diewu.cz,bi:id});
    for(const {P,nv} of Object.values(mesh))for(let k=0;k<nv*3;k+=3){
      const x=P[k],z=P[k+2];
      assert.ok(insideBoth(x,z)&&roadGap(x,z)>.65&&x< -321&&Number.isFinite(P[k+1]));
      assert.ok(z>=Math.min(a[1],b[1])-1.44);
    }
  }
});

test('Compact fences and fitting centres clear the eastern gate and all four stair paths',()=>{
  const s={...W,tops:[],walls:[],fits:[],boxes:[]},mesh={};
  s.buf=m=>mesh[m]??=new W.Buf();
  s.box=(...a)=>s.boxes.push(a);
  compactDiewu(s,roofs);
  const local=(x,z)=>x> -434&&x< -315&&z<130;
  for(const [,x,y,z,w,h,d,,a=0] of s.boxes)if(local(x,z)){
    assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z+v*Math.cos(a)-u*Math.sin(a);
      assert.ok(X< -321&&insideBoth(X,Z));
    }
  }
  for(const [,x,y,z] of s.fits)if(local(x,z))assert.ok(insideBoth(x,z)&&x< -321&&Number.isFinite(y));
  for(const {P,nv} of Object.values(mesh))for(let i=0;i<nv*3;i+=3)if(local(P[i],P[i+2]))
    assert.ok(insideBoth(P[i],P[i+2])&&P[i]< -321&&Number.isFinite(P[i+1]));
  for(const {p,walkup:e} of sites){
    assert.ok(s.tops.some(t=>p.join()===t.p.join()));
    for(const u of [-.65,.65])for(let d=1.4;d<=e.depth+.05;d+=.1){
      const x=e.x+u*e.dx+d*e.nx,z=e.z+u*e.dz+d*e.nz;
      assert.ok(insideBoth(x,z));
      for(const [a,b,c,h] of s.walls){
        if(!local(a,b))continue;
        const X=c-a,Z=h-b,t=Math.min(1,Math.max(0,((x-a)*X+(z-b)*Z)/(X*X+Z*Z)));
        assert.ok(Math.hypot(x-a-X*t,z-b-Z*t)>.74);
      }
    }
  }
});
