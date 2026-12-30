import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {diewuSite} from '../diewu-site.js';
import {tenthRow,tenthGarden} from '../diewu-ten.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {walkupPlan} from '../diewu-elevation.js';
import {compactDiewu,diewuCorners} from '../diewu-corners.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap,inside,pts}=W;
const estate=pts(D.estate[0]),district=pts(D.zones[7][3]);
const interior=(x,z)=>inside(estate,x,z)&&inside(district,x,z);
const ids=[1104,1103,1101,1102];
const sites=ids.map(id=>{
  const p=pts(D.buildings[id][4]);
  const {lo}=roofs.find(t=>t.p.join()===p.join());
  return {p,id,lo,diewu:diewuSite(D.buildings[id])};
});
planDiewuDoors(sites,{ground,roadGap,items:D.items});

test('The four identifiable north elevations of 蝶舞十街 face away from the stair',()=>{
  const selected=[];
  for(const [i,b] of D.buildings.entries()){
    const p=pts(b[4]);
    for(const [j,a] of p.entries())if(tenthRow(a,p[(j+1)%p.length]))selected.push(i);
  }
  assert.deepEqual(selected,ids.toSorted());
  for(const {p,id,diewu,walkup,lo} of sites){
    const a=p[11],b=p[12],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    assert.ok(p.every(q=>interior(...q)));
    assert.equal(diewu.roadIndex,481);
    assert.equal(tenthRow(a,b),id);
    assert.equal(tenthRow(a,[b[0]+.1,b[1]]),undefined);
    assert.deepEqual(walkupPlan(p,diewu,walkup)[11].cells,['bay','balcony','balcony','bay']);
    assert.ok(walkup.nz>.99&&walkup.z>=119.84&&walkup.z<121);
    const Q=new W.Buf();
    const P=(u,y,d)=>[a[0]+u*dx-d*dz,y,a[1]+u*dz+d*dx];
    tenthGarden(id,{P,Q,n:[-dz,0,dx],trim:[1,1,1],w:L/4,hi:lo});
    let depth=0;
    for(let i=0;i<Q.nv*3;i+=3){
      const [x,y,z]=Q.P.subarray(i,i+3);
      const d=dx*(z-a[1])-dz*(x-a[0]);
      assert.ok(interior(x,z)&&roadGap(x,z)>1&&d>=-.0001&&d<1.45);
      assert.ok(Number.isFinite(y)&&y>=lo-.7&&y<lo+18.6);
      depth=Math.max(d,depth);
    }
    assert.ok(depth>=1.3);
  }
});

test('Both sets of garden rails stay in the district, with a clear gap to each stair',()=>{
  const mesh={},boxes=[];
  const s={...W,tops:[],walls:[],fits:[],buf:m=>mesh[m]??=new W.Buf(),box:(...a)=>boxes.push(a)};
  compactDiewu(s,roofs);
  const local=(x,z)=>x> -304&&x< -212&&z>101&&z<127;
  for(const {p,walkup:e} of sites){
    assert.ok(s.tops.some(t=>t.p.join()===p.join()));
    for(let i=0;i<=40;i++){
      const d=1.4+i*(e.depth-1.4)/40;
      for(const u of [-.65,.65]){
        const x=e.x+e.dx*u+e.nx*d,z=e.z+e.dz*u+e.nz*d;
        assert.ok(interior(x,z)&&roadGap(x,z)>1);
        for(const [a,b,c,h] of s.walls){
          if(!local(a,b))continue;
          const X=c-a,Z=h-b,t=Math.min(1,Math.max(0,((x-a)*X+(z-b)*Z)/(X*X+Z*Z)));
          assert.ok(Math.hypot(x-a-X*t,z-b-Z*t)>.74);
        }
      }
    }
  }
  for(const [,x,y,z,w,h,l,,a=0] of boxes)if(local(x,z)){
    assert.ok(Number.isFinite(y)&&w>0&&h>0&&l>0);
    for(const u of [-w/2,w/2])for(const v of [-l/2,l/2])
      assert.ok(interior(x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)));
  }
  for(const {P,nv} of Object.values(mesh))for(let i=0;i<nv*3;i+=3)
    if(local(P[i],P[i+2]))assert.ok(interior(P[i],P[i+2])&&Number.isFinite(P[i+1]));
});

test('Photo 2 has one continuous garden rail behind the parking row on full and compact',()=>{
  const home=sites.find(t=>t.id===1101);
  assert.equal(walkupPlan(home.p,home.diewu,home.walkup)[11].fenced,true);
  const boxes=[],walls=[],mesh=new W.Buf();
  const env={ground,D:{},roads:[],tops:[home],box:(...a)=>boxes.push(a),walls,buf:()=>mesh};
  diewuCorners(env,true);
  assert.equal(walls.length,0); // Compact already fits these rails when drawing the house.
  diewuCorners(env,false);
  assert.equal(walls.length,1);
  assert.equal(mesh.ni,18);
  const [[x,z,X,Z]]=walls;
  assert.ok(x> -241.64&&X< -241.64&&Math.min(z,Z)>102.68);
  assert.equal(boxes.filter(b=>b[7]==='#b9c3b9').length,1);
});

test('The curtain under the green shade at 1101 has continuous pleats clear of the fence',()=>{
  const faces=[];
  tenthGarden(1101,{P:(...p)=>p,Q:{quad:(...q)=>faces.push(q.slice(0,4))},
    w:3.625,hi:0,n:[0,0,1],trim:[1,1,1]});
  const pleats=faces.filter(q=>q.every(([u,v,d])=>u<3.5&&v>=1.29&&v<=2.57&&d>1.33));
  assert.equal(pleats.length,16);
  for(let j=0;j<16;j+=2){
    const [a,b,c,d]=pleats[j], [e,f,g,h]=pleats[j+1];
    assert.deepEqual(a,h);
    assert.deepEqual(b,g);
    assert.ok(a[2]>d[2]&&a[2]>e[2]&&Math.max(a[2],b[2])<1.44);
    if(j){
      const [prev,lower]=pleats.slice(j-2,j);
      assert.deepEqual([a,d,e],[prev[1],prev[2],lower[1]]);
    }
  }
});
