import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {createDeck} from '../campus-deck.js';
import {northBendBlocks} from '../school-north-bend.js';
import {panelBlocks,sportsPanels} from '../school-sports-panels.js';

W.setData(data);
W.prepRoads();
const deck=createDeck(W);

test('north gardens leave both T paths and the outside of lane eight continuous',()=>{
  const clear=(x,z)=>assert.ok(deck.safe(x,z)&&deck.clear(x,z),[x,z].join());
  for(let i=0;i<=500;i++){
    const a=Math.PI*i/500;
    clear(305.5+46.5*Math.cos(a),-531.5-46.5*Math.sin(a));
  }
  // The rounded corner at 学院路 cuts the west path short.
  for(const [x,n] of [[258,-563],[353,-577]])for(let z=n;z<=-551;z+=.12)clear(x,z);
  for(const x of [269.1,341.5]){
    for(let z=-577;z<=-566;z+=.12)clear(x,z);
    for(let t=-5;t<=5;t+=.1)clear(x+t,-566.4);
  }
  northBendBlocks((x,z,w,d)=>{
    for(const u of [-.49,0,.49])for(const v of [-.49,0,.49]){
      assert.ok(!deck.safe(x+u*w,z+v*d)&&!deck.clear(x+u*w,z+v*d));
    }
  });
});

test('boards and folding feet have solid masks with space through the gaps and along both runways',()=>{
  const beams=[],faces=[];
  sportsPanels({mats:{sportsBoards:{}},beam:(m,a,b)=>beams.push([a,b]),
    buf:m=>({quad:(a,b,c,d,n,uv)=>faces.push({m,a,b,c,d,n,uv})})},0);
  const prints=faces.filter(p=>p.m==='sportsBoards');
  assert.equal(prints.length,8);
  assert.equal(faces.length,prints.length*2);
  for(const {a,b,c,d,n,uv} of prints){
    assert.ok(d[0]>a[0]&&a[2]<b[2]&&d[1]>a[1]&&n[0]<0);
    assert.ok(uv[0][0]<uv[1][0]&&uv[0][1]<uv[3][1]);
    assert.ok(uv.flat().every(v=>v>=0&&v<=1));
    for(const [x,,z] of [a,b,c,d])assert.ok(!deck.safe(x,z)&&!deck.clear(x,z));
  }
  for(const points of beams)for(const {x,z} of points)assert.ok(!deck.safe(x,z)&&!deck.clear(x,z));
  panelBlocks((x,z)=>assert.ok(!deck.safe(x,z)&&!deck.clear(x,z)));
  for(let z=-534;z<=-500;z+=.08){
    for(const x of [267.6,351.53,353.13,354.35])assert.ok(deck.safe(x,z)&&deck.clear(x,z));
  }
  for(let x=267;x<271;x+=.05)assert.ok(deck.safe(x,-521.25));
});
