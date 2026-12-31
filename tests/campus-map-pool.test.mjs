import test from 'node:test';
import assert from 'node:assert/strict';
import {campusMapStart} from '../campus-map-start.js';
import {drawPool} from '../school-pool-map.js';
import {theatreLeft,theatreRight,theatreBack,theatreFront} from '../school-pool-stand.js';

test('all three painted deck strips keep a campus landing at their outer edges',()=>{
  const paths=globalThis.Path2D,rects=[];
  try{
    globalThis.Path2D=class {moveTo(){} lineTo(){} closePath(){} rect(){}};
    // The deck is painted first, before the theatre and water.
    let deck=true;
    drawPool({fill(){deck=false},fillRect(...rect){if(deck)rects.push(rect)}},1);
  }finally{
    if(paths)globalThis.Path2D=paths;
    else delete globalThis.Path2D;
  }
  assert.equal(rects.length,3);
  for(const [x,z,w,d] of rects){
    for(const u of [x+.01,x+w-.01])for(const v of [z+.01,z+d-.01]){
      assert.ok(campusMapStart(u,v),[u,v].join());
    }
  }
  for(const [x,id] of [[343,'pool'],[358,'theatre'],[381,'poolwing']])
    assert.equal(campusMapStart(x,-202)?.id,id);
});

test('the pool-facing extension ends at the stepped Administration wall',()=>{
  for(const x of [theatreLeft+.1,360.95,361.05,367,theatreRight-.1]){
    for(const z of [theatreFront,theatreBack(x)-.05])assert.equal(campusMapStart(x,z)?.id,'theatre');
    assert.equal(campusMapStart(x,theatreBack(x)+.05)?.id,'admin');
  }
});
