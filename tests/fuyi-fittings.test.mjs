import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {fuyiFittings} from '../fuyi-fittings.js';
import {fuyiBlocked} from '../fuyi.js';

W.setData(data);
W.prepRoads();
const boxes=[],walls=[],mats={},meshes={};
fuyiFittings({...W,mats,walls,box:(...q)=>boxes.push(q),buf:m=>meshes[m]??=new W.Buf()});

test('the tapered frames hold two sets of twelve continuous sagging spans above the junctions',()=>{
  const b=meshes.fuyiWire;
  assert.equal(mats.fuyiWire.map.image.width,32);
  assert.ok(mats.fuyiWire.map.generateMipmaps);
  assert.equal(b.nv,2*12*24*4);
  for(let i=0;i<b.nv;i+=96){
    const first=b.P[3*i+1],middle=b.P[3*(i+48)+1],last=b.P[3*(i+95)+1];
    assert.ok((first+last)/2-middle>3);
    for(let j=i;j<i+96;j++){
      const [x,y,z]=b.P.subarray(3*j,3*j+3);
      assert.ok(y-W.ground(x,z)>9);
      if(j>i&&j%4===0)assert.deepEqual(b.P.slice(3*j,3*j+3),b.P.slice(3*j-3,3*j));
    }
  }
  assert.equal(boxes.filter(q=>q[4]===.48).length,12);
  for(let i=0;i<12;i++){
    const end=(i+1)*96-1,start=(i+12)*96;
    assert.deepEqual(b.P.slice(3*end,3*end+3),b.P.slice(3*start,3*start+3));
  }
  assert.ok(fuyiBlocked({x:-486,z:-318.5,k:0}));
  assert.ok(!fuyiBlocked({x:-486,z:-318.5,k:4}));
  assert.ok(fuyiBlocked({x:-486.6,z:-528,k:0}));
  assert.ok(!fuyiBlocked({x:-486.6,z:-528,k:4}));
});

test('the linked blocks and booth leave gaps opposite the two hospital drives',()=>{
  assert.ok(walls.length>30);
  for(const [x,z,X,Z] of walls)for(let j=0;j<=8;j++){
    const a=x+(X-x)*j/8,b=z+(Z-z)*j/8;
    assert.ok(W.roadGap(a,b)>.55);
    assert.ok(Math.abs(b+678.9)>3.25&&Math.abs(b+707.7)>3.25);
  }
  const roads=W.roads.with(649,{...W.roads[649],w:7});
  fuyiFittings({roads,buf:()=>assert.fail('moved road')});
});
