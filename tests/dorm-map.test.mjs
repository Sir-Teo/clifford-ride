import test from 'node:test';
import assert from 'node:assert/strict';
import {drawDormWalk} from '../dorm-map.js';
import {dormWalkLift} from '../dorm-walk.js';
import {dormCourtLift} from '../dorm-court.js';
import {rearWalkLift} from '../school-rear-walk.js';
import {kindergartenLift} from '../school-kindergarten.js';
import {linkX,linkBack} from '../school-south-plan.js';

test('street map and minimap reuse the walkable dormitory loop and both covered passages',t=>{
  let count=0;
  class Path{
    points=[];arcs=[];boxes=[];
    constructor(){count++}
    moveTo(...p){this.points.push(p)}
    lineTo(...p){this.points.push(p)}
    bezierCurveTo(...p){this.points.push(p.slice(-2))}
    rect(...p){this.boxes.push(p)}
    arc(...p){this.arcs.push(p)}
    closePath(){}
  }
  const old=globalThis.Path2D;
  globalThis.Path2D=Path;
  t.after(()=>{if(old)globalThis.Path2D=old;else delete globalThis.Path2D});
  function paint(scale){
    const fills=[],lines=[],rects=[];
    drawDormWalk({save(){},restore(){},setLineDash(){},strokeRect(){},
      fill(p){fills.push(p)},stroke(p){lines.push(p)},fillRect(...p){rects.push(p)}},scale);
    return {fills,lines,rects};
  }
  const small=paint(.95),built=count,large=paint(5);
  assert.equal(count,built);
  assert.equal(small.lines[1],large.lines[1]);
  assert.equal(small.fills[0],large.fills[0]);
  for(const [x,z] of small.lines[0].points)assert.ok(dormCourtLift(x,z));
  for(const [x,z] of small.lines[1].points)assert.ok(dormWalkLift(x,z,()=>33.5)||rearWalkLift(x,z));
  const tunnel=small.lines.at(-1).points;
  assert.deepEqual(tunnel.slice(0,2),[[linkX,-14.56],[linkX,linkBack]]);
  const [x,z]=tunnel.at(-1);
  assert.equal(rearWalkLift(x,z),kindergartenLift(x,z));
  assert.ok(kindergartenLift(x,z));
  for(const [a,b,w,h] of small.fills[1].boxes)assert.ok(rearWalkLift(a+w/2,b+h/2));
  const [trees,apron,piers]=large.fills.slice(-3);
  assert.equal(trees.arcs.length,4);
  assert.equal(piers.boxes.length,4);
  assert.equal(apron,small.fills.at(-2));
  assert.deepEqual(apron.points.slice(0,6),[[319.55,76.53],[320.42,74.25],[321.5,72.4],
    [328.5,72.4],[329.58,74.25],[330.45,76.53]]);
  // Each tree and its half-round bed must wind in the same direction.
  for(const i of [0,2])assert.equal(trees.arcs[i][5],trees.arcs[i+1][5]);
  // The play equipment appears only at walking zoom, leaving the
  // perimeter and the covered approach unobstructed.
  for(const [x,z] of [[351.42,-43.83],[354.52,-43.83],[351.42,-40.2],[357.8,-43.83],[351.42,-46.1]]){
    const contains=([a,b,w,h])=>x>=a&&x<=a+w&&z>=b&&z<=b+h;
    assert.ok(large.rects.filter(contains).length>small.rects.filter(contains).length);
  }
  assert.equal(large.rects.filter(([x,z,w,h])=>w===2&&h===2).length,2);
  assert.ok(small.rects.some(([x,z])=>x===321.75&&z>72));
});
