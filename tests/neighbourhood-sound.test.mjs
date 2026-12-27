import assert from 'node:assert/strict';
import test from 'node:test';
import {surroundings} from '../neighbourhood-sound.js';
import {spatialHash} from '../navigation.js';
import {rideStart} from '../ride-starts.js';
import {pts} from '../road-surface.js';
import data from '../data/world.json' with {type:'json'};

const park=spatialHash(8),empty=spatialHash(8);
for(let i=0;i<9;i++)park.put(-8,-8,8,8,{x:i-4,z:0,k:0});
const bike={x:0,z:0,v:0,h:0};
const lake=pts(data.water.find(w=>w[3]==='祈福湖')[1]);
const waters=[{b:[280,580,408,813],o:lake,h:[]}];

test('morning birds and evening insects follow canopy, weather and riding speed',()=>{
  const mix=(time,things,rain=0,v=0)=>surroundings({...bike,v},0,time,rain,things,waters);
  const [birds,bugs,l,r]=mix(0,park);
  assert.ok(birds>0&&bugs===0&&l+r===0);
  assert.ok(mix(0,empty)[0]<birds/4);
  assert.ok(mix(0,park,1)[0]<birds/4);
  assert.ok(mix(0,park,0,10)[0]<birds);
  assert.ok(mix(1,park).slice(0,2).every(g=>g>0));
  assert.equal(mix(2,park)[0],0);
  assert.ok(mix(2,park)[1]>0);
  assert.deepEqual(surroundings(null,0,0,0,park,waters),[0,0,0,0]);
});

test('at the west lookout, looking south puts water in the left ear',()=>{
  const listener={...rideStart('#lakewalk'),h:Math.PI,v:0};
  const forward=surroundings(listener,0,0,0,empty,waters);
  const back=surroundings(listener,Math.PI,0,0,empty,waters);
  assert.ok(forward[2]>forward[3]*2&&back[2]<back[3]/2);
  assert.ok(Math.abs(forward[2]-back[3])<.0001);
  assert.ok(forward.every(g=>g>=0&&Number.isFinite(g)));
});

test('inland tree hash counts a palm once even at the edge of four cells',()=>{
  const items=spatialHash(8);
  items.put(-1.5,-1.5,1.5,1.5,{x:0,z:0,k:1});
  const [a]=surroundings(bike,0,0,0,items,[]);
  assert.ok(Math.abs(a-.175*(.12+.88*.55/7.5))<.00001);
});
