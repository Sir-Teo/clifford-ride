import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {laneMarks,paintRect} from '../road-markings.js';
import {zebraCrossings} from '../tactile.js';
import {bquAprons} from '../bqu-gardens.js';
import {cquAprons} from '../cqu-gardens.js';
import {hujingAprons} from '../hujing-gardens.js';
import {aquCars} from '../aqu-parking.js';
import {bquCars} from '../bqu-parking.js';
import {cquCars} from '../cqu-parking.js';

W.setData(data);W.prepRoads();

test('transverse bars precede the zebras on the approach side, with no dashes in the crossing',()=>{
  const crossings=zebraCrossings(W.roads);
  let bars=0,dashes=0;
  for(const [r,ds] of crossings){
    if(r.w>=16)continue;
    for(const [a,b,l,h] of laneMarks(r,ds,r.i===192)){
      assert.ok(a>=0&&b<=r.len&&l>=-r.w/2&&h<=r.w/2);
      assert.ok(ds.every(d=>b<d-1.6||a>d+1.6));
      if(h-l<.15){dashes++;continue}
      bars++;
      const d=ds.find(v=>Math.abs(v-a)<4);
      if(d>r.len/2||r.one||r.i===620&&d===169.4)assert.ok(b<d&&h>0&&(r.one||l>0));
      else assert.ok(!r.one&&a>d&&h<0);
    }
  }
  // The open turn off 鸿福路 at the Mingwang works fence is unmarked.
  assert.equal(crossings.get(W.roads[437]).length,1);
  const east=W.roads[4],mid=east.L[7],stops=crossings.get(east);
  for(const d of [mid-7.65,mid+7.65]){
    assert.ok(stops.includes(d));
    assert.ok(laneMarks(east,stops).some(([a,b,l,h])=>h-l>.15&&Math.abs(a-d)<4));
  }
  const west=W.roads[6],side=crossings.get(west);
  assert.deepEqual(side.slice(1),[189,247.95,388.15,504.25]);
  assert.ok(laneMarks(west,side).every(([,b])=>b<=342));
  const ring=W.roads[620],paint=laneMarks(ring,crossings.get(ring));
  assert.ok(paint.some(([a,b,l,h])=>a>166&&b<167&&l>0&&h>4));
  assert.ok(paint.some(([a,b,l,h])=>a>189&&b<190&&l< -4&&h<0));
  // 鸿福路 paints its own two bars at 学院路. See street-marks.js.
  // The mouth of 绿怡东路 has no crossing since 2022.
  // Nor do the three arms of the lake roundabout.
  assert.equal(bars,155);
  for(const r of [W.roads[333],W.roads[724]]){
    const ds=crossings.get(r);
    assert.ok(laneMarks(r,ds).some(([a,b,l,h])=>a>ds[1]-3.2&&b<ds[1]-2.6&&l<0&&h>0));
  }
  assert.ok(dashes>1000);
});

test('the parking aisles on 祈福大道 have end bars and no lane dividers',()=>{
  const map=zebraCrossings(W.roads);
  for(const i of [17,18]){
    const r=W.roads[i],marks=laneMarks(r,map.get(r));
    assert.ok(marks.length>0&&marks.every(([, ,l,h])=>h-l>2));
    assert.ok(laneMarks({...r,n:'other'}).length>0);
  }
});

test('paint follows every diagonal on sloping and uneven concrete without overlaps or gaps',()=>{
  const batch=new W.Buf(),stations=[0,2,3.1,6],cols=[[-3],[0],[3]];
  const height=(i,j)=>Math.sin(i*9+j*2);
  for(const [i,d] of stations.entries())for(const [j,[v]] of cols.entries())
    batch.v(d,height(i,j),v,0,1,0,v,d,1,1,1);
  for(const [a,b,l,r] of [[.2,5,-.07,.07],[2.6,2.86,-2.8,2.8],[0,2,-3,0],[1,2,-1.5,0]]){
    const paint=new W.Buf();
    paintRect(paint,{batch,first:0,stations,cols},a,b,l,r);
    let area=0;
    for(let k=0;k<paint.ni;k+=3){
      const [p,q,s]=Array.from(paint.I.subarray(k,k+3),i=>paint.P.subarray(3*i,3*i+3));
      area+=Math.abs((q[0]-p[0])*(s[2]-p[2])-(q[2]-p[2])*(s[0]-p[0]))/2;
      const [x,y,z]=[0,1,2].map(i=>(p[i]+q[i]+s[i])/3);
      const i=stations.findIndex(d=>d>x)-1,j=z<0?0:1;
      const u=(x-stations[i])/(stations[i+1]-stations[i]),v=(z-cols[j][0])/3;
      const A=height(i,j),B=height(i+1,j),C=height(i+1,j+1),D=height(i,j+1);
      const ground=u>v?A+u*(B-A)+v*(C-B):A+v*(D-A)+u*(C-D);
      assert.ok(Math.abs(y-ground-.009)<1e-5);
    }
    assert.ok(Math.abs(area-(r-l)*(b-a))<1e-5);
  }
});

test('the compact aprons cover the same A, B and C parking rows and include the Hujing drives',()=>{
  let count=0,triangles=0;
  for(const [name,build,cars] of [['aqu',bquAprons,aquCars],['bqu',bquAprons,bquCars],
    ['cqu',cquAprons,cquCars],['hujing',hujingAprons]]){
    const groups={},sites=W.D[name].sites;
    build({...W,buf:k=>groups[k]??=new W.Buf()},sites);
    const {lane,pave,plain}=groups;
    // A, B and C compact façades cover the separate full-mode landing.
    // On the C streets with a planted verge a cement slab takes its place.
    const perSite=name==='hujing'?12:8,paved=name==='cqu'?sites.filter(s=>s.road===4).length:sites.length;
    assert.ok(lane.nv>=8*sites.length&&pave.nv===perSite*paved&&plain.nv);
    count+=sites.length;
    for(const b of [lane,pave,plain]){
      triangles+=b.ni/3;
      assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    }
    const P=lane.P;
    for(const {x,z} of cars?.()??[]){
      let found=false;
      for(let i=0;i<lane.nv*3;i+=12){
        if(Math.abs(x-P[i])>10||Math.abs(z-P[i+2])>15)continue;
        const ring=[0,3,6,9].map(k=>[P[i+k],P[i+k+2]]);
        if(W.inside(ring,x,z)){found=true;break}
      }
      assert.ok(found,name+' missing apron at '+[x,z]);
    }
  }
  assert.equal(count,2729);
  assert.ok(triangles<100000);
});

test('repairs drawn into the road batch stay finite while that batch grows',()=>{
  const batch=new W.Buf(),stations=[0,3,6,9],cols=[[-5.5],[-2],[0],[2],[5.5]];
  for(const d of stations)for(const [o] of cols)batch.v(o,1,d,0,1,0,0,0,1,1,1);
  const surface={batch,first:0,stations,cols};
  for(let i=0;i<400;i++)paintRect(batch,surface,.3+i*.02,.9+i*.02,-.1,.1);
  assert.ok(batch.nv>1600);
  assert.ok(batch.P.subarray(0,3*batch.nv).every(Number.isFinite));
});
