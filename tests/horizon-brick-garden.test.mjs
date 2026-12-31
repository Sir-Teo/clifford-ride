import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {brickLocal} from '../horizon-brick.js';
import {brickGarden} from '../horizon-brick-garden.js';

W.setData(data);
W.prepRoads();

test('brick bond stays aligned and within 5 mm of the walking surface around the tree and on both scooter pads',()=>{
  const buffers={};
  let samples=0,triangles=0;
  brickGarden({...W,walls:[],fits:[],V(){},solid(){},
    ground(x,z){samples++;return W.ground(x,z)},
    box(){triangles+=12},beam(){triangles+=12},cyl(m,x,y,z,r,h,c,n){triangles+=4*n},
    buf:m=>buffers[m]??=new W.Buf()
  },[]);
  const {P,U,I,ni,nv}=buffers.yihuBond;
  for(let i=0;i<nv;i++){
    const [u,d]=brickLocal(P[3*i],P[3*i+2]);
    assert.ok(Math.abs(U[2*i]-(u+d)/4.66)<.0001);
    assert.ok(Math.abs(U[2*i+1]-(d-u)/4.66)<.0001);
  }
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=Array.from(I.subarray(i,i+3),j=>P.subarray(3*j,3*j+3));
    for(let s=0;s<=20;s++)for(let t=0;t<=20-s;t++){
      const [x,y,z]=Array.from(a,(v,k)=>v+(b[k]-v)*s/20+(c[k]-v)*t/20);
      assert.ok(Math.abs(y-W.ground(x,z)-.067)<.005);
    }
  }
  for(const b of Object.values(buffers))triangles+=b.ni/3;
  assert.equal(ni/3,208);
  assert.ok(triangles<=4672&&samples<=279);
});
