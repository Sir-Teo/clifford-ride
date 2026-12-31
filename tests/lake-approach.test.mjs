import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {paveApproach} from '../lake-approach.js';
import {lakeFloor} from '../lake-walk.js';

W.setData(data);
W.prepRoads();
const [height]=data.water.find(w=>w[3]==='祈福湖');

test('the fan and all eleven lenses face up and the retaining faces point outward',()=>{
  const batches={},lights=[];
  const floor=(x,z)=>lakeFloor(x,z,W.ground,height/100);
  paveApproach({...W,buf:m=>batches[m]??=new W.Buf()},floor,lights);
  assert.equal(lights.length,11);
  assert.equal(batches.lakeLens.ni,11*6);
  for(const [material,{ni,P,N,I}] of Object.entries(batches)){
    for(let i=0;i<ni;i+=3){
      const [a,b,c]=[I[i],I[i+1],I[i+2]].map(v=>P.subarray(v*3,v*3+3));
      const [x,y,z]=b.map((v,j)=>v-a[j]),[X,Y,Z]=c.map((v,j)=>v-a[j]);
      const n=N.subarray(I[i]*4,I[i]*4+3);
      if(material!=='kerb')assert.ok(n[1]>0);
      assert.ok((y*Z-z*Y)*n[0]+(z*X-x*Z)*n[1]+(x*Y-y*X)*n[2]>0,material+' at '+a);
    }
  }
  // 152 rows of four quads meet at five shared vertices per section.
  const {I,P}=batches.pave;
  const refs=new Set(I.subarray(0,152*4*6));
  assert.equal(refs.size,153*5);
  for(const j of refs){
    const [x,y,z]=P.subarray(j*3,j*3+3);
    assert.ok(Math.abs(y+.004-floor(x,z))<.001);
  }
});
