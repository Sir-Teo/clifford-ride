import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {collegeGates} from '../college-gates.js';
import {westVerge} from '../xueyuan-verge.js';
import {centre,westTrees,clumps,onSlab} from '../xueyuan-edges.js';

W.setData(data);
W.prepRoads();

// The board stands in the bed behind the kerb. Both circles by Gate 5 show
// it under the first tree crowns, over the clipped bushes.
test('the warning is readable from both directions of 学院路 and clear of its trees',()=>{
  const noop=()=>{},boards=[],posts=[],walls=[],rest=new W.Buf();
  const site={...W,compact:true,mats:{},V:(...p)=>new Vector3(...p),box:noop,at:noop,put:noop,
    solid:(...p)=>walls.push(p),fence:noop,ball:noop,beam:noop,buf:()=>rest,
    cyl:(m,x,y,z,r,h)=>{if(x>230&&x<233&&h>3.4&&z> -320&&z< -310)posts.push([x,z])},
    sign:(text,...p)=>{if(text[0]==='学校路段')boards.push([text,...p])}};
  assert.ok(collegeGates(site));
  westVerge(site);
  assert.equal(posts.length,1);
  assert.equal(boards.length,2);
  const [[u,v]]=posts,kerb=z=>centre(z)-7.5;
  assert.ok(u<kerb(v)-.6&&u>kerb(v)-2.4,'the post is in the bed, between kerb and wire');
  for(const [text,x,y,z,yaw,w,h] of boards){
    assert.deepEqual(text,['学校路段','车辆慢行']);
    assert.ok((z-v)*Math.cos(yaw)>.03);
    // The face clears the post, stays short of a parked car and hangs
    // above the heads of walkers and above the bushes.
    assert.ok(x-w/2>u&&x+w/2<kerb(v)+.4);
    const foot=y-h/2-W.ground(x,z);
    assert.ok(foot>2.15);
    for(const [top,...row] of clumps)for(let i=0;i<row.length;i+=2)
      if(row[i]<v+.1&&row[i+1]>v-.1)assert.ok(foot>top+.2);
  }
  assert.ok(Math.cos(boards[0][4]-boards[1][4])<-.999);
  for(const z of westTrees)assert.ok(Math.abs(z-v)>1.9,String(z));
  // The strip of slab along the kerb stays open to walkers past the sign.
  for(let z=-321.1;z< -289.2;z+=.1)for(const o of [7.05,6.7,6.2]){
    const x=centre(z)-o;
    assert.ok(onSlab(x,z));
    for(const [a,b,w,d] of walls)assert.ok(Math.abs(a-x)>w/2+.35||Math.abs(b-z)>d/2+.35,[x,z,a,b].join());
  }
});
