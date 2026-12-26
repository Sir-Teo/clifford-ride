import test from 'node:test';
import assert from 'node:assert/strict';
import {canopyProfile} from '../distance-canopy.js';
import {rng} from '../world.js';

function draw(kind){
  const a={x:0,y:0,z:0},b={x:1,y:6,z:-.48};
  const marks=[];
  const paint=f=>{
    const ctx={};
    for(const name of ['save','restore','translate','beginPath','rect','clip','moveTo','lineTo','stroke','ellipse','fill'])
      ctx[name]=(...args)=>{assert.ok(args.every(Number.isFinite));marks.push([name,...args])};
    f(ctx);
    return marks;
  };
  return canopyProfile({W:[[a,b,.2]],tips:[b]},4,9,1.2,kind,paint,rng);
}

test('a distant crown keeps two upright profiles and its own overhead silhouette',()=>{
  for(let k=0;k<=4;k++){
    const [geo,marks]=draw(k);
    const {uv,position}=geo.attributes;
    assert.equal(geo.index.count,36);
    assert.ok([...geo.index.array].every(i=>i<position.count));
    assert.deepEqual(marks.filter(([name])=>name==='translate'),
      [['translate',0,0],['translate',128,0],['translate',0,128]]);
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i),v=uv.getY(i);
      assert.ok(u>=0&&u<=1&&v>=0&&v<=1);
      if(i<6)assert.ok(u<=.5&&v>=.5&&Math.abs(position.getZ(i))<.4);
      else if(i<12)assert.ok(u>=.5&&v>=.5&&Math.abs(position.getX(i))<.4);
      else assert.ok(u<=.5&&v<=.5&&position.getY(i)>5.5);
    }
    geo.dispose();
  }
});

test('distant fronds and blossom clusters are drawn deterministically',()=>{
  for(const k of [2,4]){
    const [first,a]=draw(k),[second,b]=draw(k);
    assert.deepEqual(a,b);
    assert.equal(a.filter(([name])=>name==='ellipse').length,k===4?0:138);
    first.dispose();second.dispose();
  }
});
