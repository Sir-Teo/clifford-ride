import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {schoolDeckHeight,schoolGarageLift,blocksSchoolGarage} from '../school-garage.js';
import {schoolHongfu} from '../school-hongfu.js';

W.setData(data);
W.prepRoads();
const deck=schoolDeckHeight(W.ground),boxes=[],walls=[],items=[],quads=[],letters=[];
schoolHongfu({ground:W.ground,lin:W.lin,mats:{gardenCoil:true},box:(...a)=>boxes.push(a),
  buf:m=>({quad:(...a)=>quads.push([m,...a])}),walls,items,tx:c=>c,
  cv:(w,h)=>[{width:w,height:h},{fillRect(){},strokeRect(){},fillText:s=>letters.push(s)}]},deck);

test('the tiled screen runs continuously across the school deck and raised courts',()=>{
  const tiles=quads.filter(([m,a,b])=>m==='schoolTile'&&a[0]-b[0]>6&&Math.abs(a[1]-deck+.133)<1e-6);
  assert.equal(tiles.length,22);
  let left=251.25;
  for(const [,a,b,c,d,n] of tiles){
    assert.ok(Math.abs(b[0]-left)<1e-6);
    assert.deepEqual(n,[0,0,-1]);
    assert.ok(d[1]>deck+1&&c[1]===d[1]);
    left=a[0];
  }
  assert.ok(Math.abs(left-396.4)<1e-6);
  assert.equal(quads.filter(([m])=>m==='gardenCoil').length,tiles.length*10);
  assert.equal(items.length,6);
  for(const {x,y,z,k} of items){
    assert.ok(k===1&&z+.59< -578&&z> -579.5);
    assert.ok(boxes.some(([,a,b,c,w,h])=>x===a&&z===c&&b+h>y&&y>b));
  }
});

test('the private driveway follows the angled road edge, with a level pedestrian stripe crossing',()=>{
  let count=0;
  for(const [m,a,b,c,d,n] of quads){
    if(!['lane','white'].includes(m)||n[1]!==1||a[0]<396.55||b[0]>406.1||c[0]>406.1)continue;
    assert.ok((b[2]-a[2])*(c[0]-a[0])>(b[0]-a[0])*(c[2]-a[2]));
    for(const [x,y,z] of [a,b,c,d]){
      const lift=schoolGarageLift(x,z,W.ground);
      assert.ok(Math.abs(y-W.ground(x,z)-lift-(m==='white'?.012:0))<1e-6);
      if(m==='white')assert.ok(Math.abs(lift-.275)<1e-5);
      if(W.roadGap(x,z)<.1){
        count++;
        assert.ok(W.roadGap(x,z)>-.04&&Math.abs(lift-W.roadY(4))<1e-6);
      }
    }
  }
  assert.equal(count,16);
  assert.equal(quads.filter(([m])=>m==='white').length,11);
  assert.ok(walls.every(([,z,,Z])=>Math.min(z,Z)>-588.25));
  for(const k of [0,1,2])assert.ok(blocksSchoolGarage({x:399,z:-584,k}));
  assert.ok(!blocksSchoolGarage({x:399,z:-584,k:3}));
  assert.ok(!blocksSchoolGarage({x:409,z:-584,k:1}));
});

test('two striped barrier arms block the private lanes behind the parking sign',()=>{
  const arms=boxes.filter(([m,,,,w,h])=>m==='white'&&w>3&&h<.11);
  assert.equal(arms.length,2);
  assert.ok(letters.includes('P'));
  const [,a,b,,,normal]=quads.find(([m])=>m==='schoolEntry');
  assert.deepEqual(normal,[0,0,-1]);
  assert.ok(a[0]>b[0]&&a[0]<397);
  for(const [,x,,z,w] of arms){
    assert.ok(z>a[2]&&walls.some(([l,t,r])=>Math.abs(t-z)<.02&&l<=x-w/2&&r>=x+w/2-.001));
    assert.equal(boxes.filter(([,u,,v,,,,paint])=>paint==='#bd3727'&&Math.abs(u-x)<w/2&&Math.abs(v-z)<.05).length,6);
  }
});

test('the paired ribs carry square tile courses around all four faces and share the court post',()=>{
  const ribs=quads.filter(([m,,,,d])=>m==='schoolTile'&&d[1]>deck+1.7);
  assert.equal(ribs.length,19*2*4);
  for(const [,a,b,c,,n,uv] of ribs){
    const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz);
    assert.ok(Math.abs(dx*n[2]-dz*n[0]-w)<1e-8);
    assert.ok(Math.abs(Math.abs(uv[1][0]-uv[0][0])-w*2)<1e-8);
    assert.ok(Math.abs(uv[2][1]-(c[1]-deck+.133)*2)<1e-8);
  }
  const posts=boxes.filter(([m,,,z,w])=>m==='metal'&&z===-580.095&&w===.042);
  assert.equal(posts.length,67);
  assert.deepEqual(posts.filter(([,x])=>x===355.9).map(b=>b[5]),[1.82]);
});

test('the merged sill and reveal leave the first three court bays solid',()=>{
  for(const colour of ['#212525','#97968a']){
    const spans=boxes.filter(b=>b[7]===colour).map(([,x,,,w])=>
      [x-w/2,x+w/2].map(v=>Math.round(v*100)));
    assert.deepEqual(spans,[[25125,35590],[37615,39640]]);
  }
});
