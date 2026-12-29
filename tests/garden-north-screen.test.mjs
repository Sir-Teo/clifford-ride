import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {zebraCrossings} from '../tactile.js';
import {segmentDistance,roadLift} from '../navigation.js';
import {gardenNorthScreen,gardenNorthLift} from '../garden-north-screen.js';

W.setData(data);
W.prepRoads();

test('the rail above 十九街 clears 鸿福路 and leaves both crossing approaches open',()=>{
  const walls=[],mesh=new W.Buf(),paving=new W.Buf(),parts=[];
  gardenNorthScreen({...W,walls,box:(...a)=>parts.push(a),buf:m=>m==='pave'?paving:mesh});
  assert.equal(walls.length,2);
  assert.equal(mesh.ni/3,34);
  assert.equal(paving.ni/3,6);
  assert.ok(parts.length<100);
  const gaps=zebraCrossings(W.roads);
  for(const [x,z,X,Z] of walls){
    for(const i of [11,569]){
      const r=W.roads[i];
      const p=gaps.get(r).map(d=>W.at(r,d)).find(([u])=>u>145&&u<185);
      assert.ok(p&&segmentDistance(p[0],p[1],[x,z],[X,Z])>4.8);
      assert.ok(p[0]<x-3||p[0]>X+3);
    }
    for(let j=0;j<=40;j++)assert.ok(W.roadGap(x+(X-x)*j/40,z+(Z-z)*j/40)>2.45);
  }
  for(const [,x,y,z,w,h,d] of parts){
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      assert.ok(W.roadGap(x+u,z+v)>1.88,[x+u,z+v].join(","));
  }
});


test('the crossing apron reaches grass from the full height of road 569’s sidewalk',()=>{
  const r=W.roads[569],[x,z]=W.at(r,zebraCrossings(W.roads).get(r).at(-1));
  const lift=W.roadY(r.c)+.11;
  for(const dx of [-.93,0,.93]){
    const edge=z+r.w/2+2.1;
    let prev=lift;
    for(let i=0;i<18;i++){
      const h=gardenNorthLift(x+dx,edge+i/10)||.06;
      assert.ok(h<=prev&&prev-h<.021,[x+dx,edge+i/10,h,prev].join(","));
      prev=h;
    }
    assert.equal(prev,.06);
  }
  assert.equal(gardenNorthLift(x,z),0);
  assert.equal(gardenNorthLift(x,-581.35),0);
});

test('the eastern taper covers the perpendicular crossing and the straight approach without paving 十九街',()=>{
  const r=W.roads[11],lane=W.roads[625];
  const [x,z,u,v]=zebraCrossings(W.roads).get(r).map(d=>W.at(r,d)).find(([a])=>a>169&&a<175);
  const roadH={get:()=>[[...r.p.slice(0,2),r],[...lane.p,lane]]};
  const reach=r.w/2+2.1,lip=x-v*reach;
  for(const [a,slope] of [[174,0],[171,0],[lip,-v],[lip-.55,-v],[lip+.55,-v]]){
    const edge=z+u*reach+(a-lip)*v/u;
    let prev=W.roadY(r.c)+.11;
    for(let i=-2;i<=30;i++){
      const X=a+slope*i/20,Z=edge+(slope?u:1)*i/20;
      const h=Math.max(.06,roadLift(roadH,X,Z,W.roadY),gardenNorthLift(X,Z));
      assert.ok(h<=prev+.00001&&prev-h<.011,[X,Z,h,prev].join(','));
      prev=h;
    }
    assert.equal(prev,.06);
    assert.equal(gardenNorthLift(a,-584.2),0);
  }
  assert.equal(gardenNorthLift(x,z),0);
  for(const dx of [-.32,0,.32])assert.equal(gardenNorthLift(172.4+dx,-586.6),0);
  assert.equal(gardenNorthLift(168.86,-586.69),0);
  assert.equal(gardenNorthLift(175,-585.5),0);
});
