import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {blocksTravelLane,roadIndex} from '../navigation.js';
import {zebraCrossings} from '../tactile.js';
import {streetFinish} from '../road-wear.js';
import {paintCrossing,zebraPaint,zebraMaterial} from '../zebra-paint.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const {roadH}=roadIndex(W.roads);
const bays=data.bays.filter(([x,z,s])=>!blocksTravelLane(x/10,z/10,roadH,s/100));
W.makeRoads(bays);
const marks=zebraCrossings(W.roads);
const mesh=zebraPaint(marks);

test('all existing crossings share one shadow-receiving batch',()=>{
  assert.equal([...marks.values()].flat().length,276);
  assert(mesh.isMesh);
  assert.equal(mesh.castShadow,false);
  assert.equal(mesh.receiveShadow,true);
  assert(mesh.geometry.index.count/3<18100);
  assert.equal(mesh.material.transparent,false);
  assert.equal(zebraPaint(new Map()),undefined);
});

test('each painted bar keeps its surveyed length and 0.45 m width',()=>{
  const batch=new W.Buf();
  let count=0;
  for(const [road,ds] of marks)for(const d of ds){
    const [x,z,tx,tz]=W.at(road,d),first=batch.nv;
    const amber=road.i===8&&d===144.5;
    const half=amber?.76:road.i===580&&d===613.79?.97:road.i===580&&([36.85,103.15,254.56,329.58,502.14].includes(d))?.9:1.6;
    paintCrossing(batch,road,d);
    const bars=[];
    for(let o=-road.w/2+.55;o<road.w/2-.3;o+=.95)bars.push({o,min:Infinity,max:-Infinity});
    for(let i=first;i<batch.nv;i++){
      const dx=batch.P[i*3]-x,dz=batch.P[i*3+2]-z;
      const u=dx*tx+dz*tz,v=dz*tx-dx*tz;
      const bar=bars.find(b=>Math.abs(b.o-v)<.2252);
      assert(bar&&Math.abs(u)<half+.0002);
      assert.equal(batch.C[4*i]>2*batch.C[4*i+2],amber);
      bar.min=Math.min(u,bar.min);bar.max=Math.max(u,bar.max);
      const row=Math.floor(batch.U[i*2+1]*8);
      assert(row>=0&&row<8);
      bar.row??=row;
      assert.equal(bar.row,row);
    }
    for(const [i,b] of bars.entries()){
      assert(b.min< -half+.001&&b.max>half-.001,'bar on road '+road.i);
      if(i)assert.notEqual(b.row,bars[i-1].row);
    }
    count+=bars.length;
  }
  assert.equal(count,2357);
  assert.equal(batch.ni,mesh.geometry.index.count);
});

// Independent vertical rays against the generated street triangles. Check
// centroids so the test detects errors *between* the corners of a marking.
test('paint follows the asphalt at changes of grade',()=>{
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3();
  const batch=new W.Buf();
  let checks=0,worst=0,buriedBefore=0;
  for(const [road,ds] of marks)for(const d of ds){
    const [x,z,tx,tz]=W.at(road,d),radius=road.w/2+2;
    // Reconstruct the old two-triangle slab through its four corner heights.
    const bars=[];
    for(let o=-road.w/2+.55;o<road.w/2-.3;o+=.95){
      const y=(u,v)=>W.ground(x+tx*u-tz*(v+o),z+tz*u+tx*(v+o))+W.roadY(road.c)+.016;
      bars.push({o,a:y(-1.6,-.225),b:y(-1.6,.225),c:y(1.6,.225),d:y(1.6,-.225)});
    }
    const {P,I,ni}=W.buf(streetFinish(road)[0],...road.p[0]);
    const triangles=[];
    for(let t=0;t<ni;t+=3){
      const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;
      if(Math.min(P[a],P[b],P[c])>x+radius||Math.max(P[a],P[b],P[c])<x-radius||
        Math.min(P[a+2],P[b+2],P[c+2])>z+radius||Math.max(P[a+2],P[b+2],P[c+2])<z-radius)continue;
      triangles.push([a,b,c].map(i=>new T.Vector3().fromArray(P,i)));
    }
    const start=batch.ni;
    paintCrossing(batch,road,d);
    for(let j=start;j<batch.ni;j+=3){
      const corners=[0,1,2].map(k=>new T.Vector3().fromArray(batch.P,3*batch.I[j+k]));
      const shape=new T.Triangle(...corners);
      if(shape.getArea()<1e-6)continue;
      shape.getMidpoint(ray.origin);
      let error=Infinity;
      for(const [a,b,c] of triangles){
        if(ray.intersectTriangle(a,b,c,false,hit))error=Math.min(error,Math.abs(ray.origin.y-hit.y-.014));
      }
      assert(error<.0003,'road '+road.i+' residual '+error);
      const dx=ray.origin.x-x,dz=ray.origin.z-z,offset=dz*tx-dx*tz;
      const bar=bars.find(b=>Math.abs(b.o-offset)<.2252);
      const u=.5+(dx*tx+dz*tz)/3.2,v=.5+(offset-bar.o)/.45;
      const old=bar.a*(1-Math.max(u,v))+bar.c*Math.min(u,v)+
        (u<v?bar.b*(v-u):bar.d*(u-v));
      if(old<ray.origin.y-.014)buriedBefore++;
      worst=Math.max(worst,error);checks++;
    }
  }
  assert(checks>15000);
  console.log({checks,worst,buriedBefore});
});

test('wear repeats deterministically with chipped edges and opaque centres',()=>{
  const {map,alphaTest}=mesh.material,{data,width,height}=map.image;
  assert.equal(width,512);assert.equal(height,512);
  assert.deepEqual(data,zebraMaterial().map.image.data);
  assert.equal(map.colorSpace,T.SRGBColorSpace);
  assert(map.generateMipmaps&&alphaTest>0);
  const chipped=[0,0],samples=[0,0];
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=4*(x+y*width),edge=+(Math.min(x,511-x,y%64,63-y%64)<2);
    samples[edge]++;
    if(data[i+3]===0)chipped[edge]++;
    assert(data[i]>data[i+2]);
  }
  const inside=chipped[0]/samples[0],edge=chipped[1]/samples[1];
  assert(inside>.01&&inside<.08);
  assert(edge>inside*4&&edge<.65);
});
