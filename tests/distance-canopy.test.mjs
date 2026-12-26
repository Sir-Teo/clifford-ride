import {Vector3} from '../lib/three.module.min.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {canopyProfile,broadleafWood} from '../distance-canopy.js';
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

test('close and middle branches reach the same forks without mutating the distant profile',()=>{
  const a=new Vector3(0,0,0),b=new Vector3(0,3,0),c=new Vector3(2,5,1);
  const d=new Vector3(2.5,6,1.5),e=new Vector3(3,6.5,1);
  const tree=[[a,b,.2,.13,0],[b,c,.1,.07,1],[c,d,.05,.03,2],[d,e,.02,.01,3]];
  const original=JSON.stringify(tree);
  const near=broadleafWood(tree,true),middle=broadleafWood(tree,false);
  for(const segments of [near,middle]){
    for(let i=1;i<segments.length;i++)assert.equal(segments[i-1][1],segments[i][0]);
    assert.ok(segments.some(s=>s[1]===c));
    assert.ok(segments.some(s=>s[1]===d));
  }
  assert.equal(middle.length,3);
  assert.equal(middle.at(-1)[3],0);
  assert.equal(near.at(-1)[1],e);
  assert.equal(near[1][3],near[2][2]);
  assert.ok(near[1][1].distanceTo(b.clone().lerp(c,.46))>.1);
  assert.equal(JSON.stringify(tree),original);
});
