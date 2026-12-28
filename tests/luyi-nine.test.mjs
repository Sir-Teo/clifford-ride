import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {compactLuyi} from '../luyi-compact.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {compactNine,luyiNine,luyiNineSite,nineCourt,nineCut,nineGarden,
  nineLift,nineLine,nineProfile} from '../luyi-nine.js';

W.setData(data);
W.prepRoads();
const rows=luyiSiteIndex(W.D,W);
const compactRows=compactLuyi(roofs,W);
function environment(){
  const mesh={},boxes=[],solids=[];
  return {...W,tops:[],night:[],fits:[],walls:[],mats:{},mesh,boxes,solids,
    buf:m=>mesh[m]??=new W.Buf(),box:(...q)=>boxes.push(q),cyl:(...q)=>boxes.push(q),
    solid:(...q)=>solids.push(q)};
}
const compact=environment(),full=environment(),estate=W.pts(W.D.estate[0]);
compactNine(compact,roofs);
const items=luyiNine(compact,true,compactRows.houses.values());
full.tops=compact.tops.map(({walkup,cuiyi,p,lo})=>({walkup,cuiyi,p,lo}));
const detailed=luyiNine(full,false,rows.values());

test('the seven paired walk-ups and the two eastern corner rooms match in both modes',()=>{
  assert.equal(luyiNineSite(W.D),W.D);
  const fallback={...environment(),D:data};
  compactNine(fallback,roofs);
  assert.equal(fallback.tops.length,0);
  assert.deepEqual(luyiNine(fallback,true,[]),[]);
  assert.equal(nineLine(592,data.roads[594][5]),data.roads[594][5]);
  assert.equal(nineLine(593,data.roads[593][5]),data.roads[593][5]);
  assert.equal(nineLift(0,-213),0);
  assert.equal(nineCut(0,-213,593),false);
  assert.equal(nineGarden(0,-213,11,-213),false);
  assert.deepEqual(items,detailed);
  assert.deepEqual(compact.tops.map(t=>t.bi),[84,85,86,87,88,89,90]);
  for(const t of compact.tops){
    const {x,z,nz}=t.walkup;
    assert.ok(nz>.99&&nineCut(x,z,594)&&nineGarden(x-2,z,x+2,z));
    assert.equal(t.cuiyi.roadIndex,594);
    assert.ok(t.p.every(([a,b])=>W.inside(estate,a,b)));
  }
  for(const {boxes,mesh,fits,mats} of [compact,full]){
    assert.ok(mats.courtScreen.transparent&&mesh.courtScreen.nv>900);
    assert.equal(fits.filter(([model,x,,z])=>model===3&&x>89&&z>-242).length,6);
    for(const [,x,y,z,w,h] of boxes)assert.ok(w>0&&h>0&&Number.isFinite(y)&&W.inside(estate,x,z));
    for(const b of Object.values(mesh))for(let i=0;i<3*b.nv;i+=3)
      assert.ok(Number.isFinite(b.P[i+1])&&W.inside(estate,b.P[i],b.P[i+2]));
  }
});

for(const i of [592,594]){
  const s=nineProfile(i),road=W.roads[i];
  const plans=Array.from(rows.values()).filter(t=>t.roadIndex===i);
  const gates=plans.map(l=>nineCourt(l,W.ground));
  test(s.name+' keeps the original junctions and opens every terrace to the lane',()=>{
    assert.ok(s.fitted(road));
    assert.deepEqual([road.p[0],road.p.at(-1)],W.pts(data.roads[i][5]));
    for(let d=0;d<road.len;d+=.25){
      const [x,z]=W.at(road,d);
      assert.ok(Math.abs(s.axis(x)-z)<1e-6&&W.inside(estate,x,z));
    }
    assert.equal(plans.length,i===592?40:20);
    assert.deepEqual(gates,Array.from(compactRows.houses.values()).filter(t=>t.roadIndex===i).map(l=>nineCourt(l,W.ground)));
    assert.equal(gates.filter(t=>!t.north).length,20);
    for(const [b,plan] of rows)if(plan.roadIndex===i){
      assert.ok(W.pts(b[4]).every(([x,z])=>W.inside(estate,x,z)));
      assert.equal(plan.edges[plan.door.edge].kind,'front');
    }
    for(const {north,x,z,e,path} of gates){
      assert.ok(nineGarden(x-1,e.z,x+1,e.z)&&nineCut(x,e.z,i));
      assert.ok((north?s.north:s.south).some(u=>Math.abs(x-u)<.06));
      assert.ok(W.roadGap(x,z)>.8);
      if(!north)assert.ok(nineLift(x,e.z-path.at(-1)[1])>.12);
      for(const [X,Z,w,d] of compact.solids)
        if(Math.abs(z-Z)<d/2+.075)assert.ok(Math.abs(x-X)-w/2>.65,[x,z,X,Z,w].join());
    }
    for(const [X,Z,k] of W.D.items){
      const x=X/10,z=Z/10;
      if(k>2||x< -121||x>93||Math.abs(z-s.axis(x))>7.2)continue;
      assert.ok(W.roadGap(x,z)>.4&&!nineLift(x,z),[x,z,k].join());
    }
  });
  test(s.name+' supports all tyres and clears gate openings and the two riding lines',()=>{
    const cars=items.filter(t=>t.k===4&&Math.abs(t.z-s.axis(t.x))<8);
    assert.equal(cars.length,i===592?16:18);
    assert.equal(cars.at(-1).parkModel,0);
    assert.ok(cars.at(-1).c[0]>.27);
    const frames=cars.map(({x,z,s})=>({x,z,c:Math.cos(s),sn:Math.sin(s)}));
    for(const a of frames){
      const {x,z,sn,c}=a;
      assert.ok(nineCut(x,s.axis(x)+2.38,i));
      for(const j of [-1,1])for(const k of [-1,1]){
        const X=x+j*c*1.2+k*sn*2.6,Z=z-j*sn*1.2+k*c*2.6;
        assert.ok(W.inside(estate,X,Z)&&Z-s.axis(X)>.84,[x,z,X,Z].join());
        for(const door of gates)if(!door.north)
          assert.ok(Math.abs(door.x-X)>1.05,[x,X,door.x].join());
        const u=x+j*c*.87+k*sn*1.59,v=z-j*sn*.87+k*c*1.59;
        if(v-s.axis(u)>2.29)assert.equal(nineLift(u,v),W.roadY(7),[u,v,x,z].join());
      }
      for(const b of frames){
        if(b===a)break;
        const radius=(t,u,v)=>1.2*Math.abs(u*t.c-v*t.sn)+2.6*Math.abs(u*t.sn+v*t.c);
        assert.ok([[sn,c],[c,-sn],[b.sn,b.c],[b.c,-b.sn]].some(([u,v])=>
          Math.abs((b.x-x)*u+(b.z-z)*v)>radius(a,u,v)+radius(b,u,v)),[x,b.x].join());
      }
    }
  });
}
