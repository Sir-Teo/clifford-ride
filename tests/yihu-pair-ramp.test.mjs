import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {pairGarden,pairRampFloor} from '../yihu-pair-garden.js';

W.setData(data);
W.prepRoads();
const six=shoreEntries({...W,compact:true,towerTops:structuredClone(roofs)}).find(t=>t.lobby.yihuDrive===1128);
test('6座 walking height meets both ramp runs, turn and entrance steps',()=>{
  const faces=[],walls=[];
  pairGarden({...W,walls,box(){},ball(){},cyl(){},buf:(m,x)=>({quad(...q){
    if(m==='plain'&&x===347.41)faces.push(q);
  }})},six,[]);
  const deck=faces.filter(f=>f[4][1]===1&&f[6][0]===.366);
  assert.equal(deck.length,6);
  for(const f of deck){
    const center=f.slice(0,4).reduce((s,v)=>s.map((n,i)=>n+v[i]/4),[0,0,0]);
    const [x,y,z]=center;
    assert.ok(Math.abs(pairRampFloor(x,z)-y)<1e-6);
  }
  assert.equal(pairRampFloor(347.41,916.791),W.ground(347.41,916.791)+.125);
  assert.equal(pairRampFloor(352.486,913.719),six.lobby.y+.314);
  assert.equal(pairRampFloor(348.3,915),W.ground(348.3,915)+.12);
  assert.ok(faces.length<165);
  assert.ok(walls.some(([x,z,u,v])=>x<347&&u>348&&z===v&&Math.abs(z-913.094)<1e-5));
});
