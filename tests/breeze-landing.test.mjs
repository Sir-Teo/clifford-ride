import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {breezeLevel,breezeLift,breezePools,makeBreezePools} from '../breeze-pools.js';
import {cornerLift} from '../breeze-kerb.js';

W.setData(data);
W.prepRoads();
const {terr,ground}=W,ring=W.pts(data.estate[0]);
const walls=[],parts=[],batches={};
makeBreezePools({ground,lin:W.lin,walls,mats:{},buf:m=>batches[m]??=new W.Buf(),
  box(){},cyl:(m,x,y,z,r,h,c)=>parts.push({m,x,y,z,r,h,c})});

test('every 迎风阁 bank triangle stays inside Qifu and follows bike height',()=>{
  const {breeze,garden}=terr;
  const geometry=W.terrainGeometry(terr,W.box),p=geometry.attributes.position,idx=geometry.index.array;
  const last=p.count-1-garden.vertices,first=last-breeze.vertices;
  let n=0,water=0;
  for(let i=0;i<idx.length;i+=3){
    if(idx[i]<first||idx[i]>=last)continue;
    let x=0,y=0,z=0;
    for(const j of idx.subarray(i,i+3)){
      assert.ok(j>=first&&j<last&&W.inside(ring,p.getX(j),p.getZ(j)));
      x+=p.getX(j)/3;y+=p.getY(j)/3;z+=p.getZ(j)/3;
    }
    assert.ok(Math.abs(ground(x,z)-y)<.000005);
    n++;
    if(W.inside(breezePools[0],x,z)||W.inside(breezePools[3],x,z)){
      assert.ok(y<breezeLevel-.12);water++;
    }
  }
  geometry.dispose();
  assert.equal(n,2*80*72);
  assert.ok(water>3000);
  // The entire supporting triangles of the tower walls and the two
  // parking shoulders must keep their previous coarse-grid height.
  for(let i=1110;i<=1117;i++){
    const p=W.pts(data.buildings[i][4]);
    for(const [j,[x,z]] of p.entries()){
      const [u,v]=p[(j+1)%p.length];
      for(let k=0;k<100;k++)assert.equal(breeze.offset(x+(u-x)*k/100,z+(v-z)*k/100),0);
    }
  }
  for(const i of [14,20]){
    const r=W.roads[i];
    for(let d=0;d<r.len;d+=.22){
      const [x,z,u,v]=W.at(r,d);
      if(x< -1135||x> -940||z<260||z>420)continue;
      for(let t=-12;t<=12;t+=.25)assert.equal(breeze.offset(x-v*t,z+u*t),0);
    }
  }
});

test('the new landing meets the crosswalk, flanked by ten planters and ten green columns',()=>{
  const pots=parts.filter(q=>q.c==='#504230');
  const columns=parts.filter(q=>q.c==='#407875');
  assert.equal(pots.length,10);assert.equal(columns.length,10);
  for(const {x,z} of pots.concat(columns)){
    assert.ok(W.inside(ring,x,z)&&W.roadGap(x,z)>12);
  }
  const height=(x,z)=>ground(x,z)+(cornerLift(x,z)||breezeLift(x,z,ground));
  const clearance=(x,z)=>Math.min(...walls.map(([a,b,c,d])=>{
    const u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)));
    return Math.hypot(a+u*t-x,b+v*t-z);
  }));
  const path=[[-1110.8,334.6],[-1095.3,334.6],[-1087.3,335.5],[-1074,335]];
  for(const t of [-.66,0,.66]){
    let h=height(path[0][0],path[0][1]+t);
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i];
      for(let j=0;j<=170;j++){
        const x=a+(c-a)*j/170,z=b+(d-b)*j/170+t;
        const y=height(x,z);
        assert.ok(clearance(x,z)>.72&&y>ground(x,z)+.035,[x,z,y].join());
        assert.ok(Math.abs(y-h)<.091,[x,z,h,y].join());
        h=y;
      }
    }
    assert.ok(Math.abs(h-breezeLevel-.405)<1e-5);
  }
  assert.ok(Math.abs(height(-1095.3,334.6)-height(-1103.9,334.6))<.28);
});

test('each petal and rim has continuous 175 mm wide joints on the tree landing',()=>{
  const {P,nv}=batches.white;
  const at=i=>[P[3*i],P[3*i+1],P[3*i+2]];
  const bands=[];
  for(let i=0;i<nv;i+=4){
    const [x,y,z]=at(i);
    if(Math.abs(y-breezeLevel-.413)<.0001&&Math.hypot(x+1070.3,z-335)<9)
      bands.push([at(i),at(i+1),at(i+2),at(i+3)]);
  }
  assert.equal(bands.length,48+4*26);
  for(const n of [48,26,26,26,26]){
    const run=bands.splice(0,n);
    for(const [i,[a,b,c,d]] of run.entries()){
      assert.ok(Math.abs(Math.hypot(a[0]-d[0],a[2]-d[2])-.175)<.0002);
      if(i+1<n||n===48){
        const next=run[(i+1)%n];
        assert.deepEqual(b,next[0]);
        assert.deepEqual(c,next[3]);
      }
    }
  }
});
