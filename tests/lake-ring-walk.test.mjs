import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakeFloor,lakePaving,lakePlants,bankLimits} from '../lake-walk.js';
import {ringWalk,paveRingWalk} from '../lake-ring-walk.js';
import {southClearing} from '../lake-south.js';

W.setData(data);
W.prepRoads();
const [height,outline]=data.water.find(q=>q[3]==='祈福湖');
const lake={o:W.pts(outline)},level=height/100;
const floor=(x,z)=>lakeFloor(x,z,W.ground,level);

test('southwest entrance joins 环湖西路, the old path junction and the western promenade',()=>{
  const cut=W.kerbCuts([[2422,8260]]);
  const road=W.roads[621];
  assert.ok(cut(242.17,826,road,0));
  assert.ok(Math.abs(floor(242.17,826)-W.ground(242.17,826)-W.roadY(road.c))<.001);
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>t.x>238&&t.x<289&&t.z>803&&t.z<837);
  lakePlants(items,W.ground,level,bankLimits(lake,W.roads[718]),W.roads,lake);
  const trunks=items.filter(t=>t.k<2);
  assert.ok(trunks.length>10);
  for(const t of trunks)assert.ok(!ringWalk(t.x,t.z,.8),[t.x,t.z].join());
  const route=[[242.17,826],W.roads[714].p[0],[261,822.7],[273,823],[283,817]];
  for(let i=1;i<route.length;i++){
    const [u,v]=route[i-1],[a,b]=route[i],d=Math.hypot(a-u,b-v)/48;
    let y=floor(u,v);
    for(let j=1;j<=48;j++){
      const x=u+(a-u)*j/48,z=v+(b-v)*j/48;
      assert.ok(lakePaving(x,z)&&!W.inside(lake.o,x,z)&&!southClearing(x,z,.8));
      assert.ok(Math.abs(floor(x,z)-y)<d*.14);
      y=floor(x,z);
      for(const t of trunks)assert.ok(Math.hypot(t.x-x,t.z-z)>1.6);
    }
  }
});

test('the west ramp overlaps the sloping road edge and follows the curved crest',()=>{
  const road=W.roads[621],[[a,b],[c,d]]=road.p;
  for(const z of [823.1,824.5,826,828.9]){
    const x=a+(z-b)*(c-a)/(d-b)+road.w*.5*Math.hypot(1,(c-a)/(d-b));
    for(const u of [x-.001,x+.001,242.17-1e-12]){
      assert.ok(lakePaving(u,z));
      assert.ok(Math.abs(floor(u,z)-W.ground(u,z)-W.roadY(road.c))<.001);
    }
  }
  const mesh=new W.Buf();
  paveRingWalk({ground:W.ground,lin:W.lin,buf:()=>mesh},floor);
  assert.ok(mesh.ni/3<=220);
  for(let i=0;i<mesh.ni;i+=3){
    if(!mesh.N[4*mesh.I[i]+1])continue;
    const [A,B,C]=Array.from(mesh.I.subarray(i,i+3),k=>mesh.P.subarray(3*k,3*k+3));
    for(let j=0;j<=20;j++)for(let k=0;k<=20-j;k++){
      const [x,y,z]=Array.from(A,(v,n)=>v+(B[n]-v)*j/20+(C[n]-v)*k/20);
      assert.ok(Math.abs(y-floor(x,z)-.009)<.0051,[x,y,z].join());
    }
  }
});

test('the kerbs face outward and the brick courses turn at the transverse strip',()=>{
  let facing=0,border=0,strip=0,samples=0,feet=0;
  const kerb=new W.Buf(),pave=new W.Buf();
  paveRingWalk({ground:(x,z)=>{feet++;return W.ground(x,z)},lin:W.lin,buf:m=>m==='kerb'?kerb:pave},
    (x,z)=>{samples++;return floor(x,z)});
  assert.equal(kerb.nv+pave.nv,315);
  assert.equal(samples,92);
  assert.equal(feet,44);
  const near=(a,b)=>Math.abs(a-b)<.001;
  const point=i=>kerb.P.subarray(i*3,i*3+3);
  for(let i=0;i<kerb.ni;i+=6){
    const [j,k,l]=kerb.I.subarray(i,i+3);
    const [a,b,c,d]=[j,k,l,kerb.I[i+5]].map(point);
    if(kerb.N[4*j+1]){
      const across=near(a[0],247)&&near(d[0],247.32);
      const tint=W.lin(across?'#987f75':'#b88976');
      for(const m of [j,k,l,kerb.I[i+5]])for(let t=0;t<3;t++)
        assert.ok(near(kerb.C[4*m+t]/32768,tint[t]));
      if(across)strip++;
      else border++;
      continue;
    }
    const x=(a[0]+d[0])/2,z=(a[2]+d[2])/2;
    const X=kerb.N[j*4]/127,Z=kerb.N[j*4+2]/127;
    assert.ok(ringWalk(x-.02*X,z-.02*Z));
    assert.ok(!ringWalk(x+.02*X,z+.02*Z));
    assert.ok((b[1]-a[1])*((c[2]-a[2])*X-(c[0]-a[0])*Z)>0);
    facing++;
  }
  assert.deepEqual([facing,border,strip],[42,40,4]);
  for(let i=0;i<pave.ni;i+=6){
    const a=pave.I[i],b=pave.I[i+1];
    const dz=pave.P[3*b+2]-pave.P[3*a+2];
    const du=pave.U[2*b]-pave.U[2*a];
    assert.ok(near(du/dz,pave.P[3*a]<=247?0:-.24*.79));
  }
});
