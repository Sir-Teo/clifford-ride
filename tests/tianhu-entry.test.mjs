import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {horizonCourt,horizonPlants,horizonBed} from '../tianhu-entry.js';
import {parkClears} from '../horizon-parking.js';
import {horizonPalm} from '../street-trees.js';

W.setData(data);
W.prepRoads();

function court(compact){
  const walls=[],night=[],mats={},batches={},labels=[];
  const noop=()=>{};
  const canvas=new Proxy({fillText:t=>labels.push(t)},{get:(obj,key)=>obj[key]??noop});
  horizonCourt({...W,compact,walls,night,mats,box:noop,cyl:noop,
    buf:m=>batches[m]??=new W.Buf(),cv:(width,height)=>[{width,height},canvas],tx:c=>new Texture(c)});
  return {walls,night,mats,batches,labels};
}

for(const compact of [true,false])test('the Horizon sign on 687 and basin on 240 fit their beds in '+(compact?'compact':'full'),()=>{
  const {walls,night,mats,batches,labels}=court(compact);
  assert.equal(walls.length,52+4+64+64+5);
  for(const [x,z] of walls){
    assert.ok(W.roadGap(x,z)>2.1);
    assert.ok(horizonBed(x,z));
  }
  const water=batches.yueWater;
  assert.equal(water.nv,64*3*4);
  for(let i=0;i<water.nv;i++){
    const [x,y,z]=water.P.subarray(i*3,i*3+3);
    assert.equal(y,water.P[1]);
    assert.ok(y>W.ground(x,z)+.02);
  }
  const jets=batches.clubCornerJet;
  assert.equal(jets.nv,(28*9+8*4)*4);
  const peaks=[0,0,0];
  for(let i=0;i<jets.nv;i++){
    const [x,y,z]=jets.P.subarray(i*3,i*3+3),r=Math.hypot(x-1307.48,z-189.54);
    assert.ok(r<4.65&&y>=water.P[1]-.001);
    const k=r<.46?0:r<2.18?1:2;
    peaks[k]=Math.max(peaks[k],y-water.P[1]);
  }
  assert.ok(peaks[0]>2.8&&peaks[1]>1.6&&peaks[2]>.28);
  const name=batches.horizonName;
  assert.equal(name.nv,4);
  const centre=d=>(name.P[d]+name.P[d+6])*.5;
  assert.ok(centre(0)>1314&&centre(0)<1316&&centre(2)>94&&centre(2)<95);
  assert.equal(mats.horizonName.map.image.width,compact?160:480);
  assert.equal(labels.filter((_,i)=>i%2===0).join(''),'天湖居HORIZON');
  assert.ok(night.some(([m,l])=>m===mats.horizonName&&l>0&&l<.5));
});

test('only planted palms receive fan crowns on the approach, frontage and 湖畔路',()=>{
  const plants=[];
  horizonPlants(plants);
  const palms=plants.filter(t=>t.k===1);
  assert.equal(palms.length,8);
  const strip=palms.filter(t=>t.z<123);
  assert.equal(strip.length,4);
  assert.ok(strip.every(t=>t.z>98&&horizonBed(t.x,t.z)&&W.roadGap(t.x,t.z)>3.6));
  for(const t of palms){
    assert.ok(Math.hypot(t.x-1307.48,t.z-189.54)>10);
    assert.ok(horizonPalm(t));
    assert.ok(!horizonPalm({x:t.x,z:t.z}));
    assert.ok(W.roadGap(t.x,t.z)>.6);
  }
  const sample={x:159.8869,z:362.14875};
  assert.ok(!horizonPalm(sample));
  assert.ok(horizonPalm({...sample,hupanPlanter:true}));
  assert.ok(!horizonPalm({...sample,hupanPlanter:true,x:170.1}));
});

test('the three blue roundabout faces stay on the hedge and leave the inner walk open',()=>{
  assert.ok(parkClears({x:1308.9,z:180.6,k:3}));
  assert.ok(!parkClears({x:1317.3,z:204.2,k:3}));
  for(const compact of [false,true]){
    const b=court(compact).batches.plain,arms=new Set();
    for(let i=0;i<b.nv;i++){
      if(b.C[i*4+2]<.25*32768||b.C[i*4]>.02*32768)continue;
      const x=b.P[i*3]-1307.48,z=b.P[i*3+2]-189.54;
      assert.ok(Math.hypot(x,z)<6.65&&x*b.N[i*4]+z*b.N[i*4+2]>820);
      arms.add(z<0?'north':x<0?'west':'east');
    }
    assert.equal(arms.size,3);
  }
});

import {pebbleGarden,pebbleLift} from '../tianhu-pebbles.js';

test('pebble garden leaves the upper paving open beside six chained posts',()=>{
  const walls=[],poles=[],bufs={},estate=W.pts(W.D.estate[0]);
  pebbleGarden({...W,walls,cyl:(...a)=>poles.push(a),buf:k=>bufs[k]??=new W.Buf()});
  assert.equal(walls.length,5);
  assert.equal(poles.filter(s=>s[4]===.124).length,6);
  const {P,nv}=bufs.pave;
  assert.equal(nv,24);
  const bed=bufs.plain,edge=[];
  for(let i=0;i<bed.nv;i++)if(bed.N[4*i+2]<0)edge.push(bed.P.slice(3*i,3*i+3));
  assert.equal(edge.length,nv);
  for(let i=0;i<nv;i+=4){
    // The two top corners of each riser match the paving exactly.
    assert.deepEqual(edge[i],P.slice(3*i,3*i+3));
    assert.deepEqual(edge[i+1],P.slice(3*i+9,3*i+12));
    for(const [x,y,z] of edge.slice(i+2,i+4))assert.ok(Math.abs(y-W.ground(x,z)+.03)<.001);
    const [x,y,z]=P.slice(i*3,i*3+3),lift=pebbleLift(x+.001,z+.7);
    assert.ok(Math.abs(y-W.ground(x,z)-lift)<.001);
    assert.equal(pebbleLift(x,z-.12),0);
  }
  for(const B of Object.values(bufs)){
    assert.ok(B.nv<1300);
    for(let j=0;j<B.nv;j++){
      const [x,y,z]=B.P.slice(3*j,3*j+3);
      const riser=B===bed&&B.N[4*j+2]<0;
      assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>(B===bufs.pave||riser ? .35 : 2.7));
      assert.ok(y>W.ground(x,z)+(riser?-.031:.02));
    }
  }
});

test('Tianhu garden light stays behind the chain and gravel follows the slope',()=>{
  const walls=[],poles=[],bufs={};
  const ground=(x,z)=>(x-1330)*.12+(z-84)*.04;
  pebbleGarden({...W,ground,walls,cyl:(...a)=>poles.push(a),buf:k=>bufs[k]??=new W.Buf()});
  const [[u,v,x,z]]=walls;
  const lamp=poles.filter(([,a,,b,r])=>r<=.1&&a>u&&a<x&&b>v);
  assert.equal(lamp.length,4);
  for(const [,a,,b,r] of lamp){
    assert.ok(b-r>v+(z-v)*(a-u)/(x-u));
    assert.equal(pebbleLift(a,b),0);
  }
  const {P,I,ni,nv}=bufs.plain;
  assert.ok(nv<=914&&ni<=372*3);
  const offsets=new Set();
  let stones=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3);
    if(bufs.plain.N[4*a+1]!==127||Math.abs(P[3*a]-P[3*c])>.12)continue;
    const p=P[3*a],w=P[3*a+2],mid=(P[3*b]+P[3*c]+p)/3;
    const [u,v,x,z]=walls.find(([u,,x])=>mid>u&&mid<x);
    offsets.add(Math.round((w-v-(z-v)*(mid-u)/(x-u))*100));
    const clearance=P[3*a+1]-ground(mid,w);
    assert.ok(clearance>.0449&&clearance<.0481);
    stones++;
  }
  assert.equal(stones,240);
  assert.ok(offsets.size>140,'gravel should not line up in rows');
});
