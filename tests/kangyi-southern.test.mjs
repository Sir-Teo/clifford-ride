import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {compactKangyi} from '../kangyi-compact.js';
import {diewuSite} from '../diewu-site.js';
import {walkupPlan} from '../diewu-elevation.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {firstOpening,firstRowHome} from '../kangyi-first-plan.js';
import {southernRail} from '../kangyi-southern.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap}=W,district=W.pts(D.zones[7][3]),estate=W.pts(D.estate[0]);
const within=(x,z)=>assert.ok(W.inside(district,x,z)&&W.inside(estate,x,z),x+','+z);
const ids=[951,952,950],homes=ids.map(bi=>{
  const b=D.buildings[bi],diewu=diewuSite(b),p=W.pts(b[4]);
  const t=roofs.find(t=>t.p.join()===p.join());
  assert.ok(t);
  return {...t,bi,diewu};
});
planDiewuDoors(homes,{ground,roadGap,items:D.items});
const mesh={},boxes=[],balls=[],env={...W,tops:[],walls:[],fits:[],
  box:(...q)=>boxes.push(q),ball:(...q)=>balls.push(q),buf:m=>mesh[m]??=new W.Buf()};
compactKangyi(env,homes);
const edges=env.walls.length;
southernRail(env);

test('Only the three stepped footprints at the west end of 康怡一街 receive the paired south stacks',()=>{
  assert.deepEqual(D.buildings.flatMap(b=>diewuSite(b)?.firstRow??[]),[950,951,952]);
  assert.equal(env.tops.length,3);
  assert.equal(edges,72);
  for(const {diewu:d,bi,p,lo,top,walkup:e} of homes){
    assert.equal(firstRowHome(494,p),bi);
    assert.equal(firstRowHome(493,p),undefined);
    assert.equal(firstRowHome(494,p.toReversed()),undefined);
    assert.ok(Math.abs(top-lo-19.6)<.01);
    p.forEach(q=>within(...q));
    const walls=walkupPlan(p,d,e);
    assert.equal(e.edge,0);
    assert.deepEqual(walls[0].cells,['stair']);
    assert.deepEqual(walls[2].cells,['balcony','bay']);
    assert.deepEqual(walls[22].cells,['bay','balcony']);
    assert.deepEqual(walls[12].cells,['bay','balcony','balcony','bay']);
    assert.ok(walls[12].fenced);
    assert.deepEqual(walls.filter(t=>t.southern).map(t=>t.southern),[10,12,14]);
    assert.equal(e.hits.length,0);
  }
});

test('The entire paved width clears the skewed eastern recess and the west grate stays off the first landing',()=>{
  const cut=W.kerbCuts(D.bays),road=W.roads[494],locations=[];
  W.streetDrains(road,cut,(_,point,d,side)=>{
    if(side>0&&d<100)locations.push(d);
  });
  assert.deepEqual(locations,[25.5,67.5]);
  for(const {walkup:e} of homes){
    assert.ok(e.depth>5.65&&e.depth<6);
    assert.ok(e.steps>=2&&e.steps<=3);
    for(const s of [-.94,-.65,0,.65,.94])for(let j=1;j<=128;j++){
      const d=e.depth*j/128,x=e.x+s*e.dx+d*e.nx,z=e.z+s*e.dz+d*e.nz;
      within(x,z);
      const gap=Math.min(...env.walls.map(([a,b,c,f])=>seg(x,z,[a,b],[c,f])[0]));
      assert.ok(gap>.02&&homes.every(t=>!W.inside(t.p,x,z)),x+','+z);
      if(j===128){
        assert.ok(roadGap(x,z)>.15&&roadGap(x,z)<.3);
        assert.ok(firstOpening(x,z)&&cut(x,z,road,0));
      }
      if(Math.abs(s)>.66||d<.7)continue;
      assert.ok(gap>.275);
    }
  }
});

test('The wall continues from the gate to the infill break, with no overlap or unsupported fence',()=>{
  const segments=env.walls.slice(edges);
  assert.equal(segments.length,12);
  assert.deepEqual(segments[0].slice(0,2),[-433.39,835.08]);
  for(const [i,[a,b,c,d]] of segments.entries()){
    if(i)assert.deepEqual([a,b],segments[i-1].slice(2));
    for(let j=0;j<=12;j++){
      const t=j/12,x=a+(c-a)*t,z=b+(d-b)*t;
      within(x,z);
      assert.ok(roadGap(x,z)>3);
      assert.ok(Math.abs(ground(x,z)-(1-t)*ground(a,b)-t*ground(c,d))<.07);
      for(const [X,Z,k] of D.items)if(k<2)assert.ok(Math.hypot(X/10-x,Z/10-z)>.7);
    }
  }
  assert.equal(balls.length,6);
  for(const [,x,y,z,r,,sy] of balls){
    assert.ok(y+r*sy<homes[0].lo+2.92);
    for(const sign of [-1,1])within(x+sign*r,z+sign*r);
  }
  for(const [,x,y,z,w,h,d,,a=0] of boxes){
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const u of [-.5,.5])for(const v of [-.5,.5])
      within(x+u*w*Math.cos(a)+v*d*Math.sin(a),z-u*w*Math.sin(a)+v*d*Math.cos(a));
  }
  let total=0;
  for(const {P,nv,I,ni} of Object.values(mesh)){
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++)within(P[i*3],P[i*3+2]);
    total+=ni/3;
  }
  assert.ok(total<10000,total+' triangles');
});
