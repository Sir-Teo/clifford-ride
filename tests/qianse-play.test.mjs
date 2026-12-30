import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {playFloor,playTerrace} from '../qianse-play.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);W.prepRoads();
const walls=[],boxes=[],hits=[],mesh=new W.Buf(),noop=()=>{};
const plants=playTerrace({...W,box:(...a)=>boxes.push(a),solid:(...a)=>hits.push(a),
  buf:()=>mesh,walls,ball:noop,beam:noop,cyl:noop,V:(...a)=>a});

test('the three southern arches sit level and the three entrance treads meet the play surface',()=>{
  const y=playFloor(115,38);
  assert.ok(mesh.nv>1900);
  assert.ok(mesh.P.every(Number.isFinite));
  assert.equal(playFloor(109.3,44.1),undefined);
  assert.equal(playFloor(110.67,38.72),undefined);
  for(const [i,x] of [111.51,111.05,110.76].entries()){
    const step=playFloor(x,44.1);
    assert.ok(Math.abs(y-step-(i+1)*.167)<.0001);
    assert.ok(boxes.some(([m,u,h,v,w,t])=>m==='plain'&&Math.abs(u-x)<w/2&&
      Math.abs(h+t-step)<.0001&&v===44.1));
  }
  assert.equal(plants.filter(t=>t.k===1).length,2);
  for(const p of plants.filter(t=>t.k===1))assert.ok((p.y??W.ground(p.x,p.z))<=W.ground(p.x,p.z)+.1);
  assert.ok(hits.every(([x,z])=>W.roadGap(x,z)>1));
});
test('each upper riser is supported and the final one meets the return landing',()=>{
  const y=playFloor(115,38);
  for(let i=0;i<11;i++){
    const z=32.82-i*.306;
    const h=playFloor(113.17,z);
    assert.ok(Math.abs(h-y-.208-i*.181)<.0001);
    assert.ok(boxes.some(([,x,b,v,,height,d])=>x===113.17&&Math.abs(v-z)<d/2&&Math.abs(height+b-h)<.0001));
  }
  assert.ok(Math.abs(playFloor(112.93,28.23)-playFloor(113.17,29.76))<.0001);
  assert.equal(playFloor(113.17,27.79),undefined);
  assert.ok(walls.some(([x,z,u,v])=>z===27.86&&v===27.86&&x<113&&u>118));
});

test('each tiled tread is flush and every exposed riser has one tile course',()=>{
  const tiles=new W.Buf(),other=new W.Buf();
  playTerrace({...W,box:noop,solid:noop,buf:m=>m==='parkTiles'?tiles:other,
    walls:[],ball:noop,beam:noop,cyl:noop,V:(...a)=>a});
  let steps=0,faces=0;
  for(let i=0;i<tiles.nv;i+=4){
    const [x,h,z,X,H,Z,u,v]=tiles.P.subarray(3*i,3*i+8);
    if(x<110.58||x>111.62||Math.abs(z-42.723)>.001)continue;
    assert.ok(Math.abs(Z-z-2.754)<.001);
    if(Math.abs(x-u)<.001){
      assert.ok(Math.abs(v-h-.167)<.001);
      faces++;
    }else{
      assert.ok(Math.abs(h-playFloor((x+u)/2,44.1)-.003)<.001);
      steps++;
    }
  }
  assert.equal(steps,3);
  assert.equal(faces,4);
});
