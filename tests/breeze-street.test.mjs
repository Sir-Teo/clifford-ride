import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {breezeStreet} from '../breeze-street.js';
import {corner,station} from '../breeze-kerb.js';

test('shuttle notices face the west walk and fit the frame on one batch',()=>{
  W.setData(data);
  W.prepRoads();
  const noop=()=>{},sheet=new W.Buf(),other=new W.Buf(),[x,z]=corner(58.14,12.348);
  const y=W.ground(x,z)+.171;
  breezeStreet({...W,box:noop,beam:noop,solid:noop,sign:noop,cyl:noop,
    V:(...p)=>new T.Vector3(...p),
    buf:(m,X,Z)=>m==='metal'&&X===x&&Z===z?sheet:other});
  assert.equal(sheet.ni,24*6);
  for(let i=0;i<sheet.nv;i++){
    const [X,Y,Z]=sheet.P.subarray(3*i,3*i+3);
    const [d,t]=station(X,Z);
    assert.ok(Math.abs(d-58.14)<.76&&t>12.28&&t<12.304);
    assert.ok(Y>y+.89&&Y<y+1.79);
    assert.ok(sheet.N[4*i]< -120);
  }
  const original=sheet.I.slice(0,sheet.ni);
  sheet.orient();
  assert.deepEqual(sheet.I.subarray(0,sheet.ni),original);
});
