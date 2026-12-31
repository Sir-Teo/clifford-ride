import test from 'node:test';
import assert from 'node:assert/strict';
import baked from '../data/map.json' with {type:'json'};
import {campusArea,nearestStop} from '../campus-guide.js';
import {campusMapStart} from '../campus-map-start.js';
import {sportsLayout,paintedCourt,laneWidth,sideline} from '../school-sports-layout.js';

function lands(x,z,id){
  assert.equal(campusMapStart(x,z)?.id,id,`map tap at ${x}, ${z}`);
}

test('all four corners of every painted court select its sport, including the short practice pads',()=>{
  for(const q of sportsLayout(baked.D).courts.map(paintedCourt)){
    const id=q.kind==='basketball'?(q.east?'courts':'southcourts'):q.kind;
    for(const x of [q.x-q.w/2,q.x+q.w/2])for(const z of [q.z-q.d/2,q.z+q.d/2])lands(x,z,id);
  }
  lands(380,sideline-.1,'southcourts');
  lands(380,sideline+.1,'sideline');
});

test('track end straights, bends, pitch corners and runway have distinct approaches',()=>{
  for(const x of [259.1,259+8*laneWidth-.1,352-8*laneWidth+.1,351.9]){
    lands(x,-559.9,x<305.5?'northbend':'goal');
    lands(x,-423.1,'bend');
  }
  lands(305.5,-577.9,'skipping');
  lands(305.5,-405.1,'bend');
  lands(273.5,-544,'northbend');
  lands(337.5,-544,'goal');
  for(const x of [273.5,337.5])lands(x,-439,'field');
  lands(352.1,-533.9,'sandpit');
  lands(355.4,-424.1,'jump');
});

test('the painted Gate 5 walk, gym apron, court junction and east lookout accept taps',()=>{
  lands(252,-318,'gatefive');
  lands(257,-344,'sports');
  lands(255,-400,'sports');
  lands(338,-400,'sports');
  lands(345,-395,'sports');
  lands(352,-402,'volleyball');
  lands(359,-405,'volleyball');
  lands(390,-392,'southcourts');
  lands(402,-337,'sideline');
});

test('the west court and tiled walk keep their labels beyond the camera start radius',()=>{
  for(const x of [341,349,366.7,383.35,392]){
    for(const z of [-388,-382.5,-352.38,-344,sideline-.01,sideline,sideline+.01,-339.35,-336.53]){
      const id=z<sideline?'southcourts':'sideline';
      assert.equal(campusArea(x,z),id);
      assert.equal(nearestStop(x,z).id,id);
      lands(x,z,id);
    }
  }
  for(const point of [[340.99,-352],[392.01,-352],[349,-388.01],[349,-336.52]])
    assert.equal(campusArea(...point),undefined);
});
