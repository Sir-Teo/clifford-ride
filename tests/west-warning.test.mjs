import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {collegeGates,gatePlant} from '../college-gates.js';

W.setData(data);
W.prepRoads();

test('the warning is readable walking either way along the west footway',()=>{
  const noop=()=>{},boards=[],posts=[],walls=[],caps=new W.Buf(),rest=new W.Buf();
  const site={...W,V:(...p)=>new Vector3(...p),box:noop,at:noop,put:noop,
    solid:(...p)=>walls.push(p),fence:noop,ball:noop,beam:noop,
    buf:(m,x)=>m==='hedge'&&x===231.79?caps:rest,
    cyl:(m,x,y,z,r,h)=>{if(x>232&&x<232.37&&h>3&&z> -320)posts.push([x,z])},
    sign:(text,...p)=>{if(text[0]==='学校路段')boards.push([text,...p])}};
  assert.ok(collegeGates(site));
  assert.equal(posts.length,1);
  assert.equal(boards.length,2);
  const [[u,v]]=posts;
  for(const [text,x,y,z,yaw,w,h] of boards){
    assert.deepEqual(text,['学校路段','车辆慢行']);
    assert.ok((z-v)*Math.cos(yaw)>.03);
    assert.ok(x-w/2>u&&x+w/2<234.3&&y-h/2>W.ground(x,z)+.26+1.89);
  }
  assert.ok(Math.cos(boards[0][4]-boards[1][4])<-.999);
  const plants=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(t=>!gatePlant(t));
  const crowns=plants.filter(t=>t.k===2&&t.x===231.79&&t.z>=-321.2&&t.z<=-289.2);
  assert.equal(crowns.length,12);
  assert.equal(caps.ni/3,60*crowns.length);
  for(let i=0;i<caps.nv;i++){
    const [x,y,z]=caps.P.subarray(3*i,3*i+3);
    assert.ok(x>231.47&&x<232.11&&y-W.ground(x,z)<1.85);
    assert.ok(z< -308.5||z> -304.4);
  }
  for(const t of plants)if(t.k===0&&Math.abs(t.x-u)<2){
    assert.ok(Math.abs(t.z-v)>3.7);
    for(const a of crowns)assert.ok(Math.abs(a.z-t.z)>1.1||Math.abs(a.x-t.x)>.8);
  }
  for(let z=-321.1;z< -289.2;z+=.1)for(const x of [232.97,233.48,233.83]){
    for(const [a,b,w,d] of walls)assert.ok(Math.abs(a-x)>w/2+.35||Math.abs(b-z)>d/2+.35);
  }
});
