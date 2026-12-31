import test from 'node:test';
import assert from 'node:assert/strict';
import baked from '../data/map.json' with {type:'json'};
import {westYards,busBays,graduationBay,firstBay,pitch,walkX} from '../academy-west-plan.js';
import {drawWestYards} from '../academy-west-map.js';
import {busContact} from '../school-buses.js';

test('the two mismatched sports patches are replaced together only for the original school yard records',()=>{
  const rows=baked.D.sport;
  assert.deepEqual([...westYards(rows)],rows.slice(5,7));
  for(const i of [5,6]){
    const other=structuredClone(rows);
    other[i][2]+=.1;
    assert.equal(westYards(other),null);
  }
});

test('the two walks use the correct parked coaches and share the same open pitch and classroom paths',()=>{
  const old=globalThis.Path2D;
  globalThis.Path2D=class {
    rects=[];arcs=[];
    rect(...p){this.rects.push(p)}
    arc(...p){this.arcs.push(p)}
    moveTo(){}lineTo(){}
  };
  try{
    function view(s,graduation){
      const fills=[],strokes=[];
      const g={fillRect(){},fill(p){fills.push(p)},stroke(p){strokes.push(p)}};
      drawWestYards(g,s,graduation);
      return {fills,strokes};
    }
    const {fills,strokes}=view(.95,false);
    assert.equal(strokes.length,0);
    const [pitches,beds,fleet]=fills;
    assert.equal(pitches.rects.length,2);
    assert.equal(beds.rects.length,16);
    for(const [x,z,w,d] of pitches.rects)assert.ok(z+d<-88.3||z>-88.3);
    for(const [x,,w] of beds.rects)assert.ok(x+w<275.3||x>275.3);
    for(const graduation of [true,false]){
      const {fills,strokes}=view(6,graduation);
      assert.equal(pitches,fills[0]);
      assert.equal(strokes[0].arcs.length,2);
      const bays=graduation?graduationBay:busBays;
      assert.equal(fills[2].rects.length,bays.length);
      assert.equal(strokes[1],fills[2]);
      assert.equal(fleet===fills[2],!graduation);
      for(const [x,z,w,d] of fills[2].rects){
        assert.ok(busContact(x+w/2,z+d/2,.1,graduation));
        assert.ok(x>=257.5&&x+w<=272.5&&z>=-286&&z+d<=-202);
      }
      assert.equal(fills[4].arcs.length,10);
      for(const [i,[x,z]] of fills[4].arcs.entries()){
        assert.equal(x,walkX);assert.equal(z,firstBay+(i*2+.5)*pitch);
      }
    }
  }finally{
    if(old)globalThis.Path2D=old;
    else delete globalThis.Path2D;
  }
});
