import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {dquSiteIndex} from '../dqu-site.js';
import {dquSide} from '../dqu-side.js';

W.setData(data);
W.prepRoads();

test('the two 福宁路 pipe offsets face outward on opposite turns',()=>{
  const rows=[...dquSiteIndex(W.D,W).values()].filter(t=>['S09','S11'].includes(t.estimate));
  assert.equal(rows.length,2);
  for(const t of rows){
    const edge=t.edges.find(e=>e.kind==='side'),cells={},base=t.base;
    dquSide(edge,{...W,bi:t.members[0],base,lo:base-1,fits:[],buf:m=>cells[m]??=new W.Buf()},3,false,false,t);
    const {P,N,I,ni}=cells.metal;
    let faces=0;
    for(let i=0;i<ni;i+=3){
      const a=I[i],b=I[i+1],c=I[i+2];
      if(![a,b,c].every(j=>Math.abs(P[3*j+1]-base-.68)<.053))continue;
      const delta=j=>[0,1,2].map(k=>P[3*j+k]-P[3*a+k]);
      const [x,y,z]=delta(b),[u,v,w]=delta(c);
      const dot=(y*w-z*v)*N[4*a]+(z*u-x*w)*N[4*a+1]+(x*v-y*u)*N[4*a+2];
      assert.ok(dot>0,t.estimate);
      assert.ok((P[3*a+1]-base-.68)*N[4*a+1]>=0);
      faces++;
    }
    assert.equal(faces,12);
  }
});
