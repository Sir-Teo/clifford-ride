import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {clay,slate} from '../horizon-brick.js';
import {brickGarden} from '../horizon-brick-garden.js';

W.setData(data);
W.prepRoads();

test('local clay and charcoal courses stay within 5 mm of the walk around the tree and on both scooter pads',()=>{
  const buffers={};
  let samples=0,triangles=0;
  brickGarden({...W,walls:[],fits:[],V(){},solid(){},
    ground(x,z){samples++;return W.ground(x,z)},
    box(){triangles+=12},beam(){triangles+=12},cyl(m,x,y,z,r,h,c,n){triangles+=4*n},
    buf:m=>buffers[m]??=new W.Buf()
  },[]);
  // Reaching into the distant street batch adds a draw at the checkpoint.
  assert.ok(!buffers.yihuBond);
  const {P,C,I,ni}=buffers.plain;
  const tones=[...clay,slate],counts=tones.map(()=>0);
  for(let i=0;i<ni;i+=3){
    const tone=tones.findIndex(rgb=>rgb.every((v,k)=>C[4*I[i]+k]===Math.floor(v*32768)));
    if(tone===-1)continue;
    counts[tone]++;
    const [a,b,c]=Array.from(I.subarray(i,i+3),j=>P.subarray(3*j,3*j+3));
    for(let s=0;s<=20;s++)for(let t=0;t<=20-s;t++){
      const [x,y,z]=Array.from(a,(v,k)=>v+(b[k]-v)*s/20+(c[k]-v)*t/20);
      assert.ok(Math.abs(y-W.ground(x,z)-.067)<.005);
    }
  }
  for(const b of Object.values(buffers))triangles+=b.ni/3;
  assert.ok(counts.slice(0,3).every(n=>n>0));
  assert.equal(counts[3],184);
  assert.equal(counts.reduce((a,b)=>a+b),392);
  assert.ok(triangles<=4672&&samples<=279);
});
