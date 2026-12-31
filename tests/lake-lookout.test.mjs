import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import {lookoutPoint,lookoutFloor,lakeLookout,roofRadius} from '../lake-lookout.js';
import {seg} from '../navigation.js';
import map from '../data/map.json' with {type:'json'};
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const lake=W.pts(data.water.find(t=>t[3]==='祈福湖')[1]);

test('the lookout terrace clears the sloping bank and returns to the paved height of path 713',()=>{
  let samples=0;
  for(let v=-4;v<=12;v+=.1)for(let u=-4;u<=6;u+=.1){
    const [x,z]=lookoutPoint(u,v),y=lookoutFloor(x,z);
    if(y==null)continue;
    assert.ok(y>W.ground(x,z)+.09);
    assert.ok(!W.inside(lake,x,z));
    samples++;
  }
  assert.ok(samples>9300);
  const r=W.roads[713];
  for(let d=r.L[10]-10.56;d<r.L[10]-1.06;d+=.07){
    const [x,z,u,v]=W.at(r,d),a=x+v*1.01,b=z-u*1.01;
    assert.ok(Math.abs(lookoutFloor(a,b)-W.ground(a,b)-W.roadY(r.c))<.025);
    assert.equal(lookoutFloor(x,z),undefined);
  }
});

for(const compact of [true,false])test((compact?'compact':'full')+' retains the eight bays, lights and floor at the east bend',()=>{
  const cells={},lights=[],columns=[],walls=[];
  const buf=m=>cells[m]??=new W.Buf();
  const mats={lakeStone:{},lakeIvory:{},lakePave:{},lakeDownlight:{}};
  buf('lakePave').v(562,19,795,0,1,0,0,0,1,1,1);
  buf('lakePave').C[3]=1203;
  lakeLookout({compact,buf,lin:W.lin,ground:W.ground,walls,mats,V:(...t)=>new Vector3(...t),
    beam(){},box(){},solid:(x,z)=>columns.push([x,z]),
    cyl:(m,x,y,z)=>{if(m==='lakeDownlight')lights.push([x,y,z])}});
  const walk=map.walks.find(r=>r.title?.[0]==='东岸观景亭');
  for(const [x,z] of columns)for(let i=1;i<walk.p.length;i++)
    assert.ok(seg(x,z,walk.p[i-1],walk.p[i])[0]>walk.w/2+.32);
  assert.equal(columns.length,8);
  assert.equal(lights.length,8);
  for(const [x,z] of columns)assert.ok(Math.abs(Math.hypot(x-550.2,z-697.8)-2.74)<.001);
  for(const [x,y,z] of lights)assert.ok(y-lookoutFloor(x,z)>2.86);
  assert.ok(walls.length>10);
  for(const batch of Object.values(cells))
    assert.ok(batch.P.subarray(0,3*batch.nv).every(Number.isFinite));
  const flags=cells.lakePave;
  assert.equal(flags.nv,1+9*6);
  assert.equal(flags.ni,8*5*6);
  // Back faces reverse the lighting even when both sides are drawn.
  for(const batch of [flags,cells.lakeStone,cells.lakeIvory]){
    const at=i=>new Vector3().fromArray(batch.P,3*batch.I[i]);
    for(let i=0;i<batch.ni;i+=3){
      const a=at(i),b=at(i+1),c=at(i+2);
      const n=new Vector3().fromArray(batch.N,4*batch.I[i]);
      assert.ok(b.sub(a).cross(c.sub(a)).dot(n)>0,'winding at '+a.toArray());
    }
  }
  // At every radial joint the top of one band touches the next.
  const rings=columns.map(()=>new Map()),lip=new Map();
  const eave=lookoutFloor(550.2,697.8)+3.12;
  for(const {P,nv} of [cells.lakeStone,cells.lakeIvory]){
    for(let i=0;i<nv;i++){
      const [x,y,z]=P.subarray(3*i,3*i+3);
      const key=[x,y,z].join();
      if(Math.abs(Math.hypot(x-550.2,z-697.8)-roofRadius)<.001&&
         (Math.abs(y-eave-.04)<.001||Math.abs(y-eave-.102)<.001)){
        lip.set(key,(lip.get(key)||0)+1);
      }
      const j=columns.findIndex(([u,v])=>Math.hypot(x-u,z-v)<.321);
      if(j<0||y>eave+.091||Math.abs(y-lookoutFloor(x,z)-.012)<.001)continue;
      rings[j].set(key,(rings[j].get(key)||0)+1);
    }
  }
  // A hip has six cross-sections, three exposed strips and one eave
  // cap. Check the coincident vertices at each bend in both profiles.
  const stone=cells.lakeStone,cap=W.lin('#cf7652').map(v=>Math.floor(v*32768));
  const corners=new Map();
  let capVertices=0;
  for(let i=0;i<stone.nv;i++){
    if(!cap.every((v,j)=>stone.C[i*4+j]===v))continue;
    const [x,y,z]=stone.P.subarray(i*3,i*3+3),key=[x,y,z].join();
    assert.ok(y>eave+.15&&Math.hypot(x-550.2,z-697.8)<=roofRadius);
    corners.set(key,(corners.get(key)||0)+1);
    capVertices++;
  }
  assert.equal(capVertices,8*(5*3+1)*4);
  assert.equal(corners.size,8*6*4);
  assert.equal([...corners.values()].filter(n=>n===1).length,8*2,'only the hidden ends at the finial');
  assert.equal(lip.size,16);
  for(const count of lip.values())assert.equal(count,4,'two bays meet above and below the seam');
  for(const ring of rings){
    assert.equal(ring.size,9*8);
    assert.equal([...ring.values()].filter(n=>n===2).length,7*8);
  }
  assert.equal(flags.C[3],1203);
  let peak=0;
  for(let i=1;i<flags.nv;i++){
    const [x,y,z]=flags.P.subarray(3*i,3*i+3);
    assert.ok(Math.abs(y-lookoutFloor(x,z,.001))<.0001);
    peak=Math.max(peak,flags.C[i*4+3]);
  }
  assert.ok(peak>3200&&peak<65535);
});
