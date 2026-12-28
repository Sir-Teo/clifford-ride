import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {clearance,qingluCanopy} from '../qinglu-canopy.js';
import {roadIndex,roadLift} from '../navigation.js';
import {steppingX,steppingLift,steppingWalks} from '../cuiyi-stepping.js';
import {casementWing} from '../cuiyi-casements.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import * as W from '../world.js';
import {compactCuiyiEast} from '../cuiyi-east.js';
import {sixteenEntrances} from '../cuiyi-sixteen-gates.js';
import {street598,sixteenAxis,sixteenEdge,sixteenCut,sixteenLift,cuiyiSixteenSite,compactSixteen,
  cuiyiSixteen,isSixteenStreet,sixteenGarden} from '../cuiyi-sixteen.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),r=W.roads[598];
function site(){
  const mesh={},boxes=[],solids=[];
  return {...W,mesh,boxes,solids,tops:[],walls:[],night:[],fits:[],mats:{},
    buf:m=>mesh[m]??=new W.Buf(),box:(...q)=>boxes.push(q),cyl:(...q)=>boxes.push(q),
    solid:(...q)=>solids.push(q)};
}
const compact=site();
compactCuiyiEast(compact,roofs);
compactSixteen(compact,roofs);
const cars=cuiyiSixteen(compact,true);
const full=site();
full.tops=compact.tops.map(({cuiyi,p,lo,walkup})=>({cuiyi,p,lo,walkup}));
const detailed=cuiyiSixteen(full,false);

test('十六街 retains the two junctions and a clear verge within 祈福新邨',()=>{
  assert.equal(cuiyiSixteenSite(W.D),W.D);
  assert.ok(isSixteenStreet(r));
  assert.deepEqual([r.p[0],r.p.at(-1)],W.pts(data.roads[598][5]));
  const other=[-1300,-4913,994,-4926];
  assert.equal(street598(other),other);
  const alternate=site();
  alternate.roads=W.roads.with(598,{...r,p:W.pts(data.roads[598][5])});
  assert.deepEqual(cuiyiSixteen(alternate,true),[]);
  compactSixteen(alternate,roofs);
  assert.equal(alternate.tops.length,0);
  for(let d=0;d<r.len;d+=.25){
    const [x,z]=W.at(r,d);
    assert.ok(Math.abs(sixteenAxis(x)-z)<1e-6);
    assert.ok(W.inside(estate,x,z));
  }
  for(const [x,z,k] of W.D.items){
    if(k>2||x< -1140||x>932||z< -5030||z> -4880)continue;
    assert.ok(W.roadGap(x/10,z/10)>.36,[x,z].join());
  }
  for(const {mesh,boxes} of [compact,full]){
    for(const b of Object.values(mesh))for(let i=0;i<3*b.nv;i+=3){
      assert.ok(Number.isFinite(b.P[i+1])&&W.inside(estate,b.P[i],b.P[i+2]));
    }
    for(const [,x,y,z,w,h] of boxes)assert.ok(w>0&&h>0&&Number.isFinite(y)&&W.inside(estate,x,z));
  }
});

test('the fourteen portals include the street faces of all three eastern path entrances',()=>{
  assert.equal(compact.tops.length,15); // one additional home is across path 576
  const path=compact.tops.filter(t=>t.cuiyi.roadIndex===576);
  assert.deepEqual(path.map(t=>t.bi),[50,51,52]);
  assert.ok(path.every(t=>t.walkup.nz>0&&t.cuiyi.courtEdge!=null&&t.cuiyi.courtEdge!==t.walkup.edge));
  const check=site();
  check.tops=compact.tops;
  const entries=sixteenEntrances(check,sixteenAxis,sixteenEdge);
  assert.equal(entries.length,14);
  assert.equal(entries.filter(t=>t.walkup.nz>0).length,7);
  for(const {walkup:e} of entries){
    assert.ok(sixteenGarden(e.x-1,e.z,e.x+1,e.z));
    assert.ok(e.depth>1.7&&e.depth<9);
    for(const [a,b,x,z] of compact.walls){
      const u=(a+x)/2,v=(b+z)/2;
      if((v-e.z)*e.nz<=.02||(v-e.z)*e.nz>e.depth)continue;
      assert.ok(Math.abs(e.x-u)-Math.abs(a-x)/2>1.3,[e.x,e.z,u,v].join());
    }
  }
  assert.ok(!sixteenGarden(64,-473,74,-473));
  assert.equal(check.mesh.tile.nv,3*12*4);
});

test('each outside tyre rests on a poured slab and each parking envelope clears the rider',()=>{
  assert.deepEqual(cars,detailed);
  assert.equal(cars.filter(a=>a.k===4).length,28);
  assert.equal(cars.filter(a=>a.k===5).length,5);
  assert.ok(!sixteenCut(40,-499.78,598)&&!sixteenCut(40,-495.01,599));
  assert.ok(!sixteenLift(-120,-493)&&!sixteenLift(95,-493));
  const frames=cars.map(({x,z,s,k})=>({x,z,c:Math.cos(s),s:Math.sin(s),car:k===4,
    w:k===4?1.2:.42,l:k===4?2.6:.88}));
  for(const a of frames){
    const {x,z,s,c,w,l,car}=a;
    assert.ok(sixteenCut(x,sixteenAxis(x)+2.38,598));
    for(const i of [-1,1])for(const j of [-1,1]){
      const X=x+i*c*w+j*s*l,Z=z-i*s*w+j*c*l;
      assert.ok(Z-sixteenAxis(X)>.84);
      for(const door of [-101.3,-73.6,-45.35,-17.05,14.15,46.2,78.25])
        assert.ok(Math.abs(door-X)>1.05);
      const u=x+i*c*(car?.87:.03)+j*s*(car?1.59:.68);
      const v=z-i*s*(car?.87:.03)+j*c*(car?1.59:.68);
      if(v-sixteenAxis(u)>2.29)assert.equal(sixteenLift(u,v),W.roadY(7));
    }
    for(const b of frames){
      if(b===a)break;
      const extent=(t,u,v)=>t.w*Math.abs(u*t.c-v*t.s)+t.l*Math.abs(u*t.s+v*t.c);
      assert.ok([[s,c],[c,-s],[b.s,b.c],[b.c,-b.s]].some(([u,v])=>
        Math.abs((b.x-x)*u+(b.z-z)*v)>extent(a,u,v)+extent(b,u,v)),[x,b.x].join());
    }
  }
});

test('six houses including the arch have distinct casements and shelf patterns in both modes',()=>{
  const target=[],panes={nw:15,ne:15,sw:10,se:10},
    fans={nw:6,ne:4,sw:1,se:4,nw44:5,ne44:5,nw43:5,ne43:5,sw51:3,se51:3,sw50:1,se50:4};
  for(const {members:[bi],p,site:cuiyi} of new Set(cuiyiIndex(data.buildings,W.roads).values())){
    const walls=qingluPlan(p,{cuiyi});
    for(const [i,wall] of walls.entries()){
      if(!wall.wing)continue;
      const a=p[i],b=p[(i+1)%p.length],s=site(),t=compact.tops.find(q=>q.bi===bi);
      assert.ok(t);
      target.push(bi+'-'+wall.wing);
      assert.equal(casementWing(a,[b[0]+.1,b[1]]),undefined);
      assert.ok(wall.cells.every(x=>x==='solid'));
      const Q=s.buf('plain');
      qingluTrim(wall,{a,b,Q,top:t.top-1,hi:t.lo,par:1,trim:[1,1,1],tint:[1,1,1],bi,
        buf:s.buf,fits:s.fits,rng:W.rng});
      const ac=s.fits.filter(([kind])=>kind===3);
      assert.equal(ac.length,fans[wall.wing]);
      assert.equal(s.mesh.dquPane.nv,(panes[wall.wing]??15)*4);
      for(const fit of ac){
        assert.ok(compact.fits.some(q=>q.join()===fit.join()));
        const [,x,y,z]=fit;
        let shelf=false;
        for(let j=0;j<3*Q.nv;j+=3){
          if(Math.abs(Q.P[j]-x)<.49&&Math.abs(Q.P[j+1]-y+.35)<.001&&
             Math.abs(Math.abs(Q.P[j+2]-z)-.517)<.001)shelf=true;
        }
        assert.ok(shelf);
      }
      for(const q of Object.values(s.mesh))for(let j=0;j<3*q.nv;j+=3){
        const [x,y,z]=q.P.subarray(j,j+3);
        assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>2);
        assert.ok(Number.isFinite(y)&&y>t.lo-.082&&y<t.top);
      }
    }
  }
  assert.deepEqual(target.sort(),['43-ne43','43-nw43','44-ne44','44-nw44','45-ne','45-nw',
    '50-se50','50-sw50','51-se51','51-sw51','52-se','52-sw']);
});

test('the bench and trellis stay behind four returned terrace walls in full and compact',()=>{
  for(const m of [compact,full]){
    const boxes=m.boxes.filter(([,x,,z])=>x>1&&x<28&&z>=-503.5&&z<-488.6);
    assert.equal(boxes.filter(([,x,,z,w])=>x===23.175&&z===-502.43&&w===3.881).length,1);
    assert.equal(boxes.filter(([,x,,z,w])=>x===23.88&&z===-490.458&&w===6.32).length,1);
    for(const x of [1.404,27.508,1.01,27.19]){
      const wall=m.walls.filter(([a,b,u,v])=>x===a&&a===u&&Math.abs(b-v)>2.3);
      assert.equal(wall.length,1);
      for(let j=0;j<=10;j++){
        const [,b,,v]=wall[0],z=b+(v-b)*j/10;
        assert.ok(W.roadGap(x,z)>.95&&W.inside(estate,x,z));
      }
    }
    for(const [x,z] of [[14.45,-500.66],[14.15,-491.06]]){
      const ends=m.walls.filter(([X,Z,u,v])=>Math.abs(Z-z)<.001&&X===u&&Math.abs(X-x)<1.6&&Math.abs(v-Z)>.8);
      assert.equal(ends.length,2);
      assert.ok(ends.every(([u])=>Math.abs(u-x)>1.5));
    }
  }
});

test('the two ribbons of stepping stones meet the paths, lane and angled parking without a wheel drop',()=>{
  const {roadH}=roadIndex(W.roads);
  const walk=site();
  steppingWalks(walk);
  const vertices=walk.mesh.plain;
  // Each stone has a top and four risers. Its corners track the ground
  // with a 3 mm draw allowance over the existing path and apron.
  assert.equal(vertices.nv,20*(46+57));
  for(let i=0;i<vertices.nv;i+=20){
    const [a,,b]=vertices.P.subarray(i*3,i*3+3);
    assert.ok(W.inside(estate,a,b)&&clearance(estate,a,b)===0);
    for(let j=i;j<i+4;j++){
      const [x,y,z]=vertices.P.subarray(j*3,j*3+3);
      assert.ok(Math.abs(Math.abs(x-steppingX(z))-.371)<.011);
      const height=sixteenLift(steppingX(z),z)||roadLift(roadH,steppingX(z),z,W.roadY);
      assert.ok(Math.abs(y-W.ground(x,z)-height-.003)<.00006,[x,y,z,height].join());
    }
  }
  let previous;
  for(let i=0;i<=3109;i++){
    const z=-524+i*.02,x=steppingX(z),lift=sixteenLift(x,z)||roadLift(roadH,x,z,W.roadY);
    assert.ok(lift>=.036&&lift<.131);
    const y=W.ground(x,z)+lift;
    if(i)assert.ok(Math.abs(previous-y)<.02*.084);
    previous=y;
    for(const t of cars)if(t.k===4&&Math.abs(t.x-x)<5){
      const dx=x-t.x,dz=z-t.z,c=Math.cos(t.s),s=Math.sin(t.s);
      const d=Math.hypot(Math.max(0,Math.abs(s*dx+c*dz)-2.6),Math.max(0,Math.abs(c*dx-s*dz)-1.2));
      assert.ok(d>.92);
    }
    for(const [u,v,w,h] of compact.solids)
      assert.ok(Math.hypot(Math.max(0,Math.abs(x-u)-w/2),Math.max(0,Math.abs(z-v)-h/2))>.68);
  }
  assert.ok(sixteenCut(62,-499.75,598)&&!sixteenCut(61,-499.75,598));
  assert.equal(steppingLift(62.04,-497.4),0);
  assert.equal(steppingLift(62.04,-494.1),0);
});

test('blue play frame, exit and slim tree recesses clear the walls and both garden walks',()=>{
  const trees=qingluCanopy({...W,tops:[]},[]);
  assert.equal(trees.length,3);
  const paired=qingluCanopy({...W,tops:compact.tops},cars);
  for(const t of trees){
    assert.ok(paired.some(q=>q.x===t.x&&q.z===t.z&&q.s===t.s));
    assert.ok(Math.abs(steppingX(t.z)-t.x)>1.47);
    assert.ok(roofs.every(({p})=>clearance(p,t.x,t.z)>4.03*t.s));
  }
  assert.ok(paired.every(t=>t.z< -496||t.z> -492||Math.abs(t.x-62)>1.5));
  for(const q of [compact,full]){
    const frame=q.solids.filter(([x,z])=>z===-466.62);
    assert.equal(frame.length,3);
    assert.equal(q.boxes.filter(([,x,,z,w])=>x===59.45&&z===-466.62&&w===1.595).length,1);
    for(const [x,z,w,d] of frame)for(const s of [-1,1])for(const k of [-1,1]){
      const u=x+s*w/2,v=z+k*d/2;
      assert.ok(W.roadGap(u,v)>2&&steppingLift(u,v)===.069);
    }
    for(let z=-468.38;z<=-464.86;z+=.05)assert.ok(steppingX(z)-.38>61.98);
  }
});
