import test from 'node:test';
import assert from 'node:assert/strict';
import baked from '../data/map.json' with {type:'json'};
import world from '../data/world.json' with {type:'json'};
import {sportsMap} from '../school-sports-map.js';
import {sportsLayout,paintedCourt,laneWidth,sideline} from '../school-sports-layout.js';

test('street and 3D surveys agree on every painted school court and the inside measuring line',()=>{
  const plan=sportsLayout(baked.D);
  assert.deepEqual(plan,sportsLayout(world));
  assert.equal(plan.courts.length,17);
  const practice=plan.courts.filter(q=>q.half).map(paintedCourt);
  assert.equal(practice.length,3);
  for(const q of practice)assert.ok(Math.abs(q.z+q.d/2-sideline+.78)<1e-6);
  assert.ok(Math.abs(160+2*Math.PI*(46.5-8*laneWidth+.3)-400)<1e-6);
  const changed=structuredClone(baked.D.areas);
  changed[80][1][0]++;
  assert.equal(sportsMap({...baked.D,areas:changed}),undefined);
  assert.equal(sportsMap({...baked.D,sport:baked.D.sport.slice(1)}),undefined);
});

test('minimap omits fine paint, close views reuse the same lane, key and pitch paths',()=>{
  const original=globalThis.Path2D;
  let built=0;
  globalThis.Path2D=class {
    constructor(){built++;this.arcs=[];this.rects=[]}
    arc(...a){this.arcs.push(a)}
    rect(...a){this.rects.push(a)}
    moveTo(){}lineTo(){}closePath(){}
  };
  try{
    const map=sportsMap(baked.D);
    const fills=[],strokes=[];
    const g={fillRect(){},fill:p=>fills.push(p),stroke:p=>strokes.push(p)};
    map.draw(g,.95);
    assert.equal(strokes.length,0);
    assert.equal(fills.at(-1).rects.length,17);
    assert.equal(built,4);
    map.draw(g,2);
    assert.equal(strokes.length,2);
    assert.deepEqual(strokes[1].rects[0],[273.5,-544,64,105]);
    assert.equal(fills.at(-1).rects.length,25);
    map.draw(g,5);
    assert.equal(strokes.at(-1).arcs.length,14);
    assert.equal(strokes[1],strokes[3]);
    assert.equal(built,7);
  }finally{
    if(original)globalThis.Path2D=original;
    else delete globalThis.Path2D;
  }
});
