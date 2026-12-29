import test from 'node:test';
import assert from 'node:assert/strict';
import {lowerWestY} from '../academy-site.js';
import {walkX,bays,westArcade} from '../academy-arcade.js';
import {lin} from '../mesh-buffer.js';

function arcade(compact){
  const lamps=new Map(),cords=[],rims=[];
  westArcade({compact,lin,ground:()=>lowerWestY,box(){},solid(){},
    cyl(m,x,y,z,r,h,c,n){
      if(x!==walkX)return;
      if(!lamps.has(z))lamps.set(z,[]);
      lamps.get(z).push({y,h,n});
    },
    buf:(m,x,z)=>({quad(a,b,c,d,n){
      if(m!=='white')return;
      if(x<walkX-1.8)cords.push([a,b,c,d]);
      if(x===walkX&&n[1]===0&&c[1]-a[1]>.3)rims.push([z,a,b,c,d]);
    }})});
  return {lamps,cords,rims};
}

test('court-side cords stay outside the columns and the low dome sections meet the trim',()=>{
  const {lamps,cords}=arcade(true);
  assert.ok(cords.length>0&&cords.length*2<=160);
  for(const q of cords)for(const [x,y] of q){
    assert.ok(x<walkX-1.78&&y>lowerWestY+.8);
    if(y>lowerWestY+3.25)assert.ok(x>=walkX-1.935,'fixed under the side beam');
  }
  assert.equal(lamps.size,bays+1);
  for(const parts of lamps.values()){
    assert.ok(parts.reduce((n,p)=>n+p.n,0)<=36);
    parts.sort((a,b)=>a.y-b.y);
    assert.ok(parts[0].y>lowerWestY+3);
    for(let i=1;i<parts.length;i++)assert.ok(parts[i-1].y+parts[i-1].h+.0001>=parts[i].y);
  }
});

test('each deep skylight has a continuous open bore in both profiles',()=>{
  for(const compact of [true,false]){
    const {rims}=arcade(compact);
    assert.equal(rims.length,7*(compact?24:32));
    for(const [z,...q] of rims)for(const [x,,v] of q)
      assert.ok(Math.abs(Math.hypot(x-walkX,v-z)-.445)<1e-6);
  }
});
