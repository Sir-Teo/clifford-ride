import test from 'node:test';
import assert from 'node:assert/strict';
import {classroomMaterial,roomBehind,storey,headroom,studyWindows} from '../school-windows.js';
import {ShaderLib} from '../lib/three.module.min.js';

const pane=(l,r,y,Y,z=0)=>[[l,y,z],[r,y,z],[r,Y,z],[l,Y,z]];
const south=[0,0,1];

test('a bank of windows stands inside its room, below the ceiling',()=>{
  for(const [l,r] of [[2,7.5],[-40.3,-34.8],[300,302.2],[120.1,121.4]]){
    const a=roomBehind(pane(l,r,10.94,12.93),south);
    assert.ok(a.l>=0&&a.l+a.w<=a.width+1e-9,JSON.stringify(a));
    for(const [s,h] of a.uv){
      assert.ok(s>=a.l-1e-9&&s<=a.l+a.w+1e-9);
      assert.ok(h>0&&h<=storey-headroom+1e-9);
    }
    assert.ok(a.width/16<=1&&a.seed>=0&&a.seed<16384&&Number.isInteger(a.seed));
  }
});

test('distance along the wall runs to the right from outside on every side',()=>{
  // Viewed from outside, the left edge of the pane is nearer the board.
  for(const [n,left,right] of [[[0,0,1],[0,0],[5,0]],[[0,0,-1],[5,0],[0,0]],
    [[-1,0,0],[0,0],[0,5]],[[1,0,0],[0,5],[0,0]]]){
    const p=[[left[0],1,left[1]],[right[0],1,right[1]],[right[0],3,right[1]],[left[0],3,left[1]]];
    const a=roomBehind(p,n);
    assert.ok(a.uv[1][0]-a.uv[0][0]>4.99,JSON.stringify([n,a.uv]));
  }
});

test('neighbouring narrow windows share a room and storeys differ',()=>{
  const a=roomBehind(pane(1,3.2,1,2.9),south),b=roomBehind(pane(-2.6,-.4,1,2.9),south);
  assert.equal(a.seed,b.seed);
  assert.equal(a.width,b.width);
  assert.notEqual(a.seed,roomBehind(pane(1,3.2,4.6,6.5),south).seed);
});

test('doors and sloping lights keep their own glass',()=>{
  assert.equal(roomBehind(pane(0,2.1,0,2.7),south),null);
  assert.equal(roomBehind(pane(0,2.1,1,2.7),[0,.25,-.97]),null);
});

test('the share of lit rooms follows the building',()=>{
  const lit=study=>{
    let n=0;
    for(let i=0;i<20;i++)for(let j=0;j<6;j++)
      n+=(roomBehind(pane(i*10,i*10+5.5,j*3.7+1,j*3.7+3),south,study).seed>>12)&1;
    return n/120;
  };
  assert.equal(lit(0),0);
  assert.equal(lit(1),1);
  assert.ok(lit(.2)>.08&&lit(.2)<.34);
  assert.ok(lit(.8)>.66&&lit(.8)<.92);
});

test('every shader insertion finds its place in the lighting shader',()=>{
  const m=classroomMaterial({value:.2}),s={uniforms:{},vertexShader:ShaderLib.standard.vertexShader,
    fragmentShader:ShaderLib.standard.fragmentShader};
  m.onBeforeCompile(s);
  for(const word of ['vec3 classroom(','vec2 drape=','vec3 bend=','float lampLevel=','float fres='])
    assert.ok(s.fragmentShader.includes(word),word);
  assert.ok(s.vertexShader.includes('vRoom=uv'));
  assert.equal(m.map,null);
  assert.equal(m.emissiveMap,null);
});

test('the wrapper sends window panes to one batch and leaves other work alone',()=>{
  const calls=[];
  const W={night:[],roomLight:{value:.2},mats:{},buf:(name,x,z)=>({name,nv:0,quad(...a){calls.push([name,a])}})};
  const evening=studyWindows(W,.5);
  for(const name of ['foyer','academyPane','academyQuiet'])
    evening.buf(name,0,0).quad(...pane(0,5.5,1,3),south,[],[1,1,1]);
  evening.buf('plain',0,0).quad(...pane(0,5.5,1,3),south,[],[1,1,1]);
  evening.buf('foyer',0,0).quad(...pane(0,2,0,2.7),south,[],[1,1,1]);
  assert.deepEqual(calls.map(c=>c[0]),['classroom','classroom','classroom','plain','foyer']);
  studyWindows(W,.9);
  assert.equal(W.night.length,1);
  const bare={mats:{}};
  assert.equal(studyWindows(bare),bare);
});
