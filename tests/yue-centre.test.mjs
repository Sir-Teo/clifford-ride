import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {fitYue} from '../yue-site.js';
import {bowedBlock} from '../yue.js';
import {compactYueCentre} from '../yue-centre.js';

W.setData(data);
W.prepRoads();
const sites=W.D.yue.sites;
function build(){
  const walls=[],buffers={};
  return {walls,buffers,fits:[],ground:W.ground,rng:W.rng,lin:W.lin,box:()=>{},mats:{},
    buf:m=>buffers[m]??=new W.Buf()};
}

test('the central garden edges match full collision and keep the four entrance walks clear',()=>{
  const small=build(),segments=[];
  compactYueCentre(small,sites);
  for(const site of sites.filter(s=>s.row==='centre')){
    const full=build(),s=fitYue(site,W.ground);
    bowedBlock(full,s);
    for(const segment of full.walls.slice(s.p.length)){
      const [x,z,X,Z]=segment;
      for(const [u,v] of [[x,z],[X,Z]]){
        assert.ok(Math.abs((u-s.x)*s.fz-(v-s.z)*s.fx)>s.bow);
        assert.ok(W.roadGap(u,v)>6);
      }
      segments.push(segment);
    }
  }
  assert.equal(segments.length,56);
  assert.deepEqual(small.walls,segments);
  const rail=small.buffers.walkupIron;
  assert.equal(rail.nv,segments.length*4);
  for(const [i,[x,z,X,Z]] of segments.entries()){
    const [u,y,v]=rail.P.subarray(i*12,i*12+3);
    assert.ok(Math.hypot(x-u,z-v)<.0001);
    assert.ok(Math.abs(y-Math.max(W.ground(x,z),W.ground(X,Z))-.21)<.0001);
  }
});

test('the pond-facing crowns follow the eight chords inside the compact roof height',()=>{
  let triangles=0;
  for(const s of sites){
    const env=build();
    compactYueCentre(env,[s]);
    if(s.row!=='centre'){assert.deepEqual(env.buffers,{});continue}
    const {plain,walkupIron}=env.buffers;
    triangles+=(plain.ni+walkupIron.ni)/3;
    const {base}=fitYue(s,W.ground);
    let high=0;
    for(let i=0;i<plain.nv;i++){
      const [x,y,z]=plain.P.subarray(i*3,i*3+3);
      if(y<base+20)continue;
      high++;
      assert.ok(y<base+21.7&&y>base+21.4);
      assert.ok((x-s.x)*s.fx+(z-s.z)*s.fz>s.depth/2+3);
    }
    assert.equal(high,(8+16)*4);
  }
  assert.ok(triangles<=530);
});
