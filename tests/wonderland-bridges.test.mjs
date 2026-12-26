import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadGap} from '../landmarks.js';
import {shoppingCentre} from '../architecture.js';
import {bridgePlans,buildWonderlandBridges,clearBridgeApproaches} from '../wonderland-bridges.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();
const tops=W.D.buildings.map(([st,,,name,ring])=>({st,name,p:W.pts(ring)}));
tops[925].top=30.079342+shoppingCentre.height; // highest sampled perimeter point + .25 m
const {ground,inside}=W;
const bridges=bridgePlans(tops,ground);

test('bridge decks end on mapped faces with clearance over the road',()=>{
  assert.equal(bridges.length,2);
  assert.deepEqual(bridgePlans([],ground),[]);
  const [east,south]=bridges;
  assert.ok(Math.abs(east.y-37.2875)<.001);
  assert.ok(Math.abs(south.y-31.7792)<.001);
  assert.equal(east.point(0,0)[1],-832);
  assert.equal(south.point(0,0)[0],353);
  assert.ok(inside(tops[923].p,...east.point(east.length+.01,0)));
  for(const {point,roof,length,y,top} of bridges){
    assert.ok(inside(tops[925].p,...point(-.01,0)));
    assert.ok(roof-top>3);
    let overRoad=0;
    for(let s=.05;s<length-.03;s+=.2)for(const offset of [-2.1,0,2.1]){
      const p=point(s,offset);
      assert.ok(!inside(tops[925].p,...p)&&!inside(tops[923].p,...p));
      if(roadGap(...p)<0){
        overRoad++;
        assert.ok(y-.35-ground(...p)>5);
      }
    }
    assert.ok(overRoad>0);
  }
});

test('truss, sign and stair meshes have finite dimensions and clear streets',()=>{
  const boxes=[],beams=[],solids=[],signs=[];
  const RB=['#ff0000','#00ff00','#0000ff'];
  buildWonderlandBridges(tops,{
    ground,box:(...a)=>boxes.push(a),beam:(...a)=>beams.push(a),
    V:(x,y,z)=>[x,y,z],solid:(...a)=>solids.push(a),sign:(...a)=>signs.push(a),RB,
  });
  assert.equal(signs.length,2);
  for(const [text,x,y,z,,,h,options] of signs){
    assert.equal(text,'CLIFFORD WONDERLAND');
    assert.equal(options.fg,RB);
    assert.ok(y-h/2>bridges[0].roof-.1);
  }
  assert.ok(beams.filter(([,a,b])=>Math.abs(a[1]-b[1])>3).length>=90);
  for(const [,a,b,w,h] of beams)assert.ok(a.concat(b).every(Number.isFinite)&&w>0&&h>0);
  for(const [,x,y,z,w,h,d,,angle] of boxes){
    assert.ok([x,y,z,w,h,d,angle].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0);
  }
  assert.equal(solids.length,8);
  for(const [x,z,w,d,angle] of solids){
    for(let i=-w/2;i<=w/2+.001;i+=w/8)for(let j=-d/2;j<=d/2+.001;j+=d/16){
      const u=x+i*Math.cos(angle)+j*Math.sin(angle),v=z-i*Math.sin(angle)+j*Math.cos(angle);
      assert.ok(roadGap(u,v)>.9);
      assert.ok(!tops.some(t=>inside(t.p,u,v)));
    }
  }
  for(const {risers,run,foot,top} of bridges){
    assert.ok((top-foot)/risers<=.165);
    assert.ok((run-3)/risers>=.26);
  }
});

test('trees, lamps and shrubs clear both bridges without removing parked vehicles',()=>{
  const items=W.D.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const previous=items.slice();
  clearBridgeApproaches(tops,items,ground);
  const keep=new Set(items),removed=previous.filter(i=>!keep.has(i));
  assert.equal(removed.length,21);
  assert.ok(removed.every(i=>i.k<4));
  assert.ok(removed.some(i=>i.x===585&&i.z===-831.2));
  assert.ok(removed.some(i=>i.x===345.4&&i.z===-584.8));
});
