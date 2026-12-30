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
import {easternRail} from '../kangyi-screens.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap}=W,district=W.pts(D.zones[7][3]),estate=W.pts(D.estate[0]);
const within=(x,z)=>assert.ok(W.inside(district,x,z)&&W.inside(estate,x,z),x+','+z);
const ids=[951,952,950,954,955,953],homes=ids.map(bi=>{
  const b=D.buildings[bi],diewu=diewuSite(b),p=W.pts(b[4]);
  const t=roofs.find(t=>t.p.join()===p.join());
  assert.ok(t);
  return {...t,bi,diewu};
});
planDiewuDoors(homes,{ground,roadGap,items:D.items});
const mesh={},boxes=[],balls=[],pots=[],env={...W,tops:[],walls:[],fits:[],
  box:(...q)=>boxes.push(q),ball:(...q)=>balls.push(q),
  cyl:(...q)=>pots.push(q),buf:m=>mesh[m]??=new W.Buf()};
compactKangyi(env,homes.slice(0,3));
const west=env.walls.length;
compactKangyi(env,homes.slice(3));
const edges=env.walls.length;
// The renderer sends the small pier boxes to a separate detail batch.
const piers=[];
env.details={batch:(m,x,z)=>{
  assert.equal(m,'plain');
  const faces=[];
  piers.push({x,z,faces});
  return {quad:(...args)=>faces.push(args)};
}};
southernRail(env);
const start=env.walls.length;
easternRail(env);

test('28 piers retain the four upright sides and exposed shoulder without internal caps',()=>{
  assert.equal(piers.length,28);
  for(const {x,z,faces} of piers){
    assert.equal(faces.length,9);
    const y=boxes.find(q=>q[1]===x&&q[3]===z&&q[4]===.407)[2]-1.609;
    for(const [i,[a,b,c,d,n]] of faces.entries()){
      const r=i<5?.1945:.157;
      for(const [u,h,v] of [a,b,c,d]){
        within(u,v);
        assert.ok(Math.abs(Math.abs(u-x)-r)<1e-6&&Math.abs(Math.abs(v-z)-r)<1e-6);
        assert.ok(Math.abs(h-y-(i<5?.319:1.667))<1e-6||
          (i!==4&&Math.abs(h-y-(i<5?-.929:.265))<1e-6));
      }
      if(i===4)assert.deepEqual(n,[0,1,0]);
      else assert.ok(n[1]===0&&(a[0]-x)*n[0]+(a[2]-z)*n[2]>0);
    }
  }
});

test('Both sets of stepped footprints along 康怡一街 receive the paired south stacks',()=>{
  assert.deepEqual(D.buildings.flatMap(b=>diewuSite(b)?.firstRow??[]),[950,951,952,953,954,955]);
  assert.equal(env.tops.length,6);
  assert.equal(west,72);
  // Six short wall segments for the two garden panels and returns.
  assert.equal(edges-west,3*(24+6));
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

test('The entire paved width clears all six recesses and their street grates',()=>{
  const cut=W.kerbCuts(D.bays),road=W.roads[494],locations=[];
  W.streetDrains(road,cut,(_,point,d,side)=>{
    if(side<0)return;
    if(d<100||d>210)locations.push(d);
    for(const offset of [-.45,.45]){
      const [x,,z]=point(offset,.3);
      assert.ok(homes.every(({walkup:e})=>Math.abs(e.x-x)>1.88));
      assert.ok(!firstOpening(x,z));
    }
  });
  assert.deepEqual(locations,[25.5,67.5,223.5,262.5]);
  for(const {walkup:e,bi} of homes){
    if(bi<953)assert.ok(e.depth>5.65&&e.depth<6);
    else assert.ok(e.depth>6.08&&e.depth<6.28);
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
  const segments=env.walls.slice(edges,start);
  assert.equal(segments.length,12);
  assert.deepEqual(segments[0].slice(0,2),[-433.39,835.08]);
  const east=env.walls.slice(start);
  assert.equal(east.length,16);
  assert.deepEqual(east[0].slice(0,2),[-232.44,833.94]);
  assert.deepEqual(east.at(-1).slice(2),[-167.19,824]);
  for(const run of [segments,east])for(const [i,[a,b,c,d]] of run.entries()){
    if(i)assert.deepEqual([a,b],run[i-1].slice(2));
    for(let j=0;j<=12;j++){
      const t=j/12,x=a+(c-a)*t,z=b+(d-b)*t;
      within(x,z);
      assert.ok(roadGap(x,z)>3,[x,z,roadGap(x,z)].join());
      assert.ok(Math.abs(ground(x,z)-(1-t)*ground(a,b)-t*ground(c,d))<.07);
      for(const [X,Z,k] of D.items)if(k<2)assert.ok(Math.hypot(X/10-x,Z/10-z)>.7);
    }
  }
  assert.equal(balls.filter(([,x])=>x<-365).length,6);
  for(const [,x,y,z,r,,sy] of balls){
    if(x<-365)assert.ok(y+r*sy<homes[0].lo+2.92);
    for(const sign of [-1,1])within(x+sign*r,z+sign*r);
  }
  for(const [,x,y,z,w,h,d,,a=0,b=0,c=0] of boxes){
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const u of [-.5,.5])for(const v of [-.5,.5])for(const q of [-.5,.5]){
      const dx=u*w*Math.cos(c)-q*h*Math.sin(c);
      const dz=(q*h*Math.cos(c)+u*w*Math.sin(c))*Math.sin(b)+v*d*Math.cos(b);
      within(x+dx*Math.cos(a)+dz*Math.sin(a),z-dx*Math.sin(a)+dz*Math.cos(a));
    }
  }
  let total=0,western=0;
  for(const {P,nv,I,ni} of Object.values(mesh)){
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++)within(P[i*3],P[i*3+2]);
    for(let i=0;i<ni;i+=3)if(P[3*I[i]]< -300)western++;
    total+=ni/3;
  }
  assert.ok(western<10000,western+' western triangles');
  assert.ok(total-western<13000,(total-western)+' eastern triangles');
});

test('Two green screens face the hanging pair below 954, with planters on six coping stones',()=>{
  const panels=boxes.filter(([,x,,,,,,colour])=>x>-233&&['#087263','#095e56'].includes(colour));
  assert.equal(panels.length,2);
  const lamps=balls.filter(q=>q[5]==='#b7322d');
  assert.equal(lamps.length,2);
  const [,x,y,z,w,h,d]=boxes.find(q=>q[7]==='#d3d1c8');
  assert.ok(y+h+.05<homes[3].lo+2.9);
  for(const [,u,v,t,r] of lamps){
    assert.ok(Math.abs(x-u)<w/2&&Math.abs(z-t)<d/2&&v+r<y);
    assert.ok(Math.abs(panels[1][1]-u)<panels[1][4]/2&&t<panels[1][3]);
  }
  assert.equal(pots.length,18);
  for(const [,u,v,t,r,,,,R=r] of pots){
    assert.ok(boxes.some(q=>q[1]===u&&q[3]===t&&q[7]==='#635f55'&&v>=q[2]+q[5]-.003));
    for(const i of [-1,1])for(const j of [-1,1])within(u+i*Math.max(r,R),t+j*Math.max(r,R));
  }
});
