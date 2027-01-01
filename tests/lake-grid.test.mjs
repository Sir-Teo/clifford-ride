import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {bankLimits,lakeFloor,lakePlants,lakePaving} from '../lake-walk.js';
import {westBayCut,westBayLift,westBayWalk,westBays} from '../lake-grid.js';
import {segmentDistance} from '../navigation.js';

W.setData(data);
W.prepRoads();
const road=W.roads[621],walk=W.roads[718];
const [height,ring]=data.water.find(w=>w[3]==='祈福湖');
const bank=bankLimits({o:W.pts(ring)},walk);
const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const cars=items.filter(t=>t.k===4&&t.x>=234.1&&t.x<=234.2&&[794.5,800.7,806.9,813.1].includes(t.z));
lakePlants(items,W.ground,height/100,bank,W.roads);
const walls=[],batches={};
westBays({...W,walls,buf:m=>batches[m]??=new W.Buf()});

test('621 keeps the west kerb, both park entrances and path 718 outside the east cut',()=>{
  const cut=W.kerbCuts([]);
  for(const z of [785,792,799,812]){
    assert.ok(cut(242.28,z,road,0)&&cut(243.3,z,road,0));
    assert.ok(!westBayCut(road,233,z));
    assert.ok(!westBayCut(walk,242.28,z));
  }
  for(const z of [762.6,776,821,825.5]){
    assert.equal(westBayLift(243.3,z),0);
    assert.equal(westBayWalk(road,z),undefined);
  }
  for(let i=1;i<walk.p.length;i++){
    const [x,z]=walk.p[i-1],[u,v]=walk.p[i];
    for(let j=0;j<=40;j++)assert.equal(westBayLift(x+(u-x)*j/40,z+(v-z)*j/40),0);
  }
});

test('seven graded pads reuse four existing cars between the clipped palm beds',()=>{
  assert.equal(cars.length,4);
  assert.equal(batches.shanPaver.ni,54);
  assert.equal(walls.length,16);
  assert.ok(Object.values(batches).reduce((n,b)=>n+b.ni/3,0)<=200);
  for(const t of cars){
    assert.equal(Math.abs(t.s),Math.PI/2);
    assert.equal(t.samplePaint,1);
    for(const dx of [-2.42,2.42])for(const dz of [-1,1])
      assert.ok(westBayLift(t.x+dx,t.z+dz)>.16&&t.x+dx>242.2&&t.x+dx<247.34);
  }
  for(const t of items)if(t.k<3&&t.x>242&&t.x<251&&t.z>777&&t.z<821)
    assert.ok(!westBayLift(t.x,t.z));
  for(const m of ['pave','shanPaver']){
    const {P,nv}=batches[m];
    for(let i=0;i<nv*3;i+=3){
      const x=P[i],y=P[i+1],z=P[i+2];
      const floor=lakeFloor(x,z,W.ground,height/100);
      assert.ok(Math.abs(y-floor)<.001,[m,x,z,y,floor].join());
    }
  }
});

test('two staggered covers sit in opposite lanes beside the west grate',()=>{
  const {P,nv}=batches.laneIron;
  assert.equal(nv,8);
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(i*3,i*3+3);
    assert.ok(i<4?x<237.7&&z<807:x>237.7&&z>807);
    assert.ok(Math.abs(y-W.ground(x,z)-W.roadY(road.c)-.012)<.001);
  }
  const g=batches.kerb.P;
  assert.ok(g[0]>233.18&&g[3]<233.8&&g[2]>808&&g[8]<808);
});

test('walkers follow the returned pavement and the open middle stall reaches the road',()=>{
  let last;
  for(let z=779;z<=819.5;z+=.125){
    const {offset,mix}=westBayWalk(road,z);
    const x=237.7+5.6+(offset-5.6)*mix;
    assert.ok(lakePaving(x,z));
    const h=lakeFloor(x,z,W.ground,height/100);
    if(last)assert.ok(Math.abs(h-last)<.025);
    last=h;
    for(const [a,b,c,d] of walls)assert.ok(segmentDistance(x,z,[a,b],[c,d],[])>.7);
    for(const t of cars)assert.ok(Math.abs(x-t.x)>3.1||Math.abs(z-t.z)>1.4);
  }
  for(let x=242.21;x<248.3;x+=.1)assert.ok(lakePaving(x,802.75));
});

test('the walking surface meets all sixteen stone faces at the two palm beds',()=>{
  // Probe both sides of each chamfer, including the narrow verge
  // between the bed and the rear walk.
  for(const [x,z,X,Z] of walls){
    const length=Math.hypot(X-x,Z-z),dx=(z-Z)/length,dz=(X-x)/length;
    for(const f of [.1,.5,.9]){
      const a=x+(X-x)*f,b=z+(Z-z)*f;
      assert.ok(westBayLift(a+.03*dx,b+.03*dz)>.16);
      assert.equal(westBayLift(a-.03*dx,b-.03*dz),0);
    }
  }
  for(const z of [796,806]){
    const palms=items.filter(t=>t.k===1&&t.z===z&&t.x>242&&t.x<247.35);
    assert.equal(palms.length,2);
    for(const t of palms)assert.equal(westBayLift(t.x,t.z),0);
  }
});

test('only neighbouring stalls share white stones, with unmarked planting edges',()=>{
  const {P,U,nv}=batches.shanPaver,divides=[];
  for(let j=0;j<nv;j+=4){
    for(const i of [j,j+1]){
      const u=U[2*i],z=P[3*i+2];
      if(u===0||u===1)divides.push(z);
      else assert.ok(u>.03&&u<.97);
    }
  }
  assert.deepEqual(divides,[787.5,787.5,791,791,801,801,811,811]);
});

test('the shared rear walk follows the grade including the open middle stall',()=>{
  const {P,U,I,nv,ni}=batches.pave;
  assert.equal(nv,36);
  assert.equal(ni/3,26);
  for(let j=0;j<ni;j+=3){
    if(U[I[j]*2]<4096)continue;
    const [a,b,c]=Array.from(I.slice(j,j+3),i=>P.subarray(3*i,3*i+3));
    for(let i=0;i<=20;i++)for(let k=0;k<=20-i;k++){
      const [x,y,z]=Array.from(a,(v,d)=>v+((b[d]-v)*i+(c[d]-v)*k)/20);
      const delta=Math.abs(y-W.ground(x,z)-westBayLift(x,z));
      assert.ok(delta<.012,[x,z,delta].join());
    }
  }
});
