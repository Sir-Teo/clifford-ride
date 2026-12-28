import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {compactCuiyiEast,cuiyiEast,cuiyiEastSite,cuiyiEastCut,cuiyiEastLift,path576} from '../cuiyi-east.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),walk=W.roads[576],road=W.roads[580];
function site(){
  const mesh={},boxes=[];
  return {...W,mesh,boxes,tops:[],walls:[],fits:[],mats:{},night:[],
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p),
    cyl:(...p)=>boxes.push(p),solid:(x,z,w,d)=>boxes.push(['solid',x,0,z,w,d])};
}

test('The new arc retains the 祈福大道 end and reaches the centre of 绿怡东路',()=>{
  assert.equal(road.n,'绿怡东路');
  assert.deepEqual(walk.p.at(-1),[-130.2,-462]);
  const [x,z]=walk.p[0],centre=99.2-(z+429.7)*.3/62.9;
  assert.ok(Math.abs(centre-x)<.03);
  for(let d=0;d<walk.len;d+=.5)assert.ok(W.inside(estate,...W.at(walk,d)));
  const unrelated=[990,-4620,885,-4610];
  assert.equal(path576(unrelated),unrelated);
  assert.equal(cuiyiEastSite(W.D),W.D);
  assert.ok(data.items.some(([x,z,k])=>x===959&&z===-4634&&k===4));
  assert.ok(W.D.items.some(([x,z,k])=>x===959&&z===-4704&&k===4));
  assert.ok(!W.D.items.some(([x,z,k])=>x===959&&z===-4634&&k===4));
});

test('Both directions clear kerbs, trunks and parked car envelopes at a 65 cm offset',()=>{
  const nearby=W.D.items.filter(([x,z])=>x>670&&x<1060&&z> -4800&&z< -4490);
  const shut=W.kerbCuts([]);
  for(const dir of [-1,1]){
    assert.ok(shut(94.85,-466.5+dir*.65,road,.2));
    assert.ok(!cuiyiEastCut(103.88,-466.5,580));
    assert.ok(!cuiyiEastCut(94.85,-466.5,581));
    let prev=.15;
    for(let d=0;d<=30;d+=.05){
      const [X,Z,u,v]=W.at(walk,d),x=X-dir*.65*v,z=Z+dir*.65*u;
      const h=cuiyiEastLift(x,z)||(x>94.9?.15:.09);
      assert.ok(Math.abs(h-prev)<.022);
      prev=h;
      for(const [a,b,k,angle] of nearby){
        const dx=x-a/10,dz=z-b/10;
        if(k<=1)assert.ok(Math.hypot(dx,dz)>.8);
        if(k!==4)continue;
        const c=Math.cos(angle/100),s=Math.sin(angle/100);
        assert.ok(Math.abs(dx*c-dz*s)>1.21||Math.abs(dx*s+dz*c)>2.62);
      }
    }
  }
});

test('Only the two existing five-storey pairs get compact shells and tiled entries',()=>{
  const s=site();
  compactCuiyiEast(s,roofs);
  assert.deepEqual(s.tops.map(t=>t.bi),[50,853]);
  assert.deepEqual(s.tops.map(t=>t.p),[roofs[44].p,roofs[810].p]);
  assert.equal(s.tops[0].cuiyi.roadIndex,576);
  assert.equal(s.tops[1].cuiyi.roadIndex,597);
  assert.ok(s.tops.every(t=>t.walkup&&t.p.every(([x,z])=>W.inside(estate,x,z))));
  assert.ok(s.mesh.tile.nv&&s.mesh.walkupIron.nv&&s.mesh.foyer.nv);
  assert.ok(s.fits.filter(([kind])=>kind===3).length>=20);
  const other=site();
  compactCuiyiEast(other,s.tops.map(t=>({...t,st:0,floors:4})));
  assert.equal(other.tops.length,0);
  assert.equal(roofs[44].walkup,undefined);
});

test('The planting, slabs, hydrant and condenser details stay inside 祈福新邨 in both modes',()=>{
  for(const compact of [true,false]){
    const s=site();
    cuiyiEast({...s,tops:roofs},compact);
    assert.equal(s.boxes.filter(p=>p[0]==='solid').length,1);
    assert.equal(s.boxes.filter(p=>p[5]===15.5).length,2);
    for(const [,x,y,z] of s.boxes)assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
    for(const [name,m] of Object.entries(s.mesh)){
      for(let i=0;i<m.nv*3;i+=3){
        const [x,y,z]=m.P.subarray(i,i+3);
        assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
        if(name==='plain')continue;
        for(let d=0;d<23;d+=.2){
          const [a,b]=W.at(walk,d);
          assert.ok(Math.hypot(x-a,z-b)>1.05);
        }
      }
    }
  }
});
