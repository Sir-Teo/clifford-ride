import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {paving} from '../shan-walk-kit.js';
import {eastWidth,eastWalks} from '../shan-east-plan.js';
import {westWidth,westWalks} from '../shan-west-plan.js';
import {shanWalks} from '../shan-site.js';
import {square} from '../shan-eighth-plan.js';

W.setData(data);
W.prepRoads();

test('all eight garden walks follow the foot surface across the interior of each paving triangle',()=>{
  let total=0;
  for(const w of shanWalks){
    const batch=new W.Buf();
    const env={...W,buf:()=>batch,mats:{shanSquares:true,shanWeave:true}};
    const style=westWalks[w.up]??eastWalks[w.up];
    if(w.up==='w6'){
      paving(env,{...w,x:square[2]},westWidth,style);
      paving(env,{...w,kerb:()=>square[0]},()=>w.width/2,style);
    }else paving(env,w,westWalks[w.up]?westWidth:eastWidth,style);
    let worst=0;
    for(let k=0;k<batch.ni;k+=3){
      if(batch.N[batch.I[k]*4+1]<90)continue;
      const [a,b,c]=Array.from(batch.I.subarray(k,k+3),v=>batch.P.subarray(v*3,v*3+3));
      for(let i=0;i<=16;i++)for(let j=0;j<=16-i;j++){
        const at=n=>a[n]+((b[n]-a[n])*i+(c[n]-a[n])*j)/16;
        worst=Math.max(worst,Math.abs(at(1)-W.ground(at(0),at(2))-.16));
      }
    }
    assert.ok(worst>0&&worst<.016,w.up+' vertical error '+worst);
    total+=batch.ni/3;
  }
  assert.ok(total<=3750,total+' paving triangles');
});
