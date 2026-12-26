import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {facesSchoolRoad,terraceArch} from '../fittings.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();

test('the school corridor selects only exposed terrace ends on both sides',()=>{
  const road=W.roads.find(r=>r.n==='学院路');
  assert.ok(road);
  const selected=[];
  const zone=W.pts(data.zones.find(z=>z[0].endsWith('E区'))[3]);
  let eligible=0;
  for(const [style,,,,ring] of data.buildings){
    if(style!==0)continue;
    const points=W.pts(ring);
    if(points.reduce((sum,[x,z],i)=>{
      const [u,v]=points[(i+1)%points.length];
      return sum+x*v-z*u;
    },0)>0)points.reverse();
    points.forEach((a,i)=>{
      const b=points[(i+1)%points.length];
      if(!facesSchoolRoad(a,b,road))return;
      assert.equal(facesSchoolRoad(b,a,road),false);
      assert.ok(Math.min(a[1],b[1])>90 && Math.max(a[1],b[1])<350);
      selected.push(a[0]);
      const centre=k=>points.reduce((sum,p)=>sum+p[k],0)/points.length;
      if(W.inside(zone,centre(0),centre(1)))eligible++;
    });
  }
  assert.equal(selected.filter(x=>x===230).length,11);
  assert.equal(selected.filter(x=>x===246).length,13);
  assert.equal(selected.length,24);
  assert.equal(eligible,22); // The final two belong to the neighboring district.
  assert.equal(facesSchoolRoad([230,148],[230,138],null),false);
});

test('a balcony stays inside the existing bay spacing and below the next slab',()=>{
  for(const painted of [true,false])for(const side of [-1,1])for(let seed=0;seed<10;seed++){
    const batch=new W.Buf();
    const width=2.8, height=painted?176/256*3.1+1.225:3.1;
    terraceArch(batch,0,0,0,0,side,width,height,[1,.98,.97],seed,painted);
    assert.ok(batch.ni/3>=100 && batch.ni/3<=230);
    batch.orient();
    for(let j=0;j<batch.nv;j++){
      const [x,y,z]=batch.P.subarray(j*3,j*3+3);
      assert.ok(y>=0 && y<=height+1e-6);
      assert.ok(z*side>=-.05 && z*side<=width+.05);
      assert.ok(x>=-.18 && x<=.18);
    }
    for(let j=0;j<batch.ni;j+=3){
      const [a,b,c]=batch.I.subarray(j,j+3);
      const d=k=>[0,1,2].map(i=>batch.P[k*3+i]-batch.P[a*3+i]);
      const [u,v,w]=d(b),[p,q,r]=d(c);
      const [i,h,k]=batch.N.subarray(a*4,a*4+3);
      assert.ok((v*r-w*q)*i+(w*p-u*r)*h+(u*q-v*p)*k>0,'degenerate or reversed face');
    }
  }
});
