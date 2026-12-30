import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {amenityRoofs,amenityRings,trackRooms} from '../estate-annexes.js';
import {trackEdge,serviceApron,sprintLanes} from '../estates-track.js';
import {estatesMap,estatesLift,estatesBlocked} from '../estates-school.js';

W.setData(raw);W.prepRoads();
const walls=[],boxes=[],rails=[],buffers={};
const env={ground:W.ground,walls,lin:W.lin,box:(...a)=>boxes.push(a),
  buf:k=>buffers[k]??=new W.Buf(),fence(path){
    for(let i=1;i<path.length;i++)rails.push([...path[i-1],...path[i]]);
  }};
trackEdge(env);
serviceApron(env);

test('track rooms share their wall rings with the survey, sightlines and routes',()=>{
  assert.deepEqual(amenityRings(W).slice(-2),trackRooms);
  assert.deepEqual(amenityRings({D:{}}),[]);
  for(const [i,roof] of amenityRoofs(W).slice(-2).entries()){
    const {p,lo,top}=roof;
    assert.deepEqual(p,trackRooms[i]);
    assert.ok(Math.abs(top-lo-(i?3.48:4.33))<1e-6);
    for(const [j,v] of p.entries()){
      assert.ok(W.roadGap(...v)>3);
      assert.ok(walls.some(w=>w.join()===[...v,...p[(j+1)%p.length]].join()));
    }
    const xs=p.map(v=>v[0]),zs=p.map(v=>v[1]);
    assert.ok(!estatesMap.trees.some(({x,z})=>x>Math.min(...xs)-.4&&x<Math.max(...xs)+.4&&
      z>Math.min(...zs)-.4&&z<Math.max(...zs)+.4));
  }
});
test('ironwork ends beside the north doors, and the south leaves close the fence',()=>{
  const spans=(x,z)=>([a,b,c,d])=>b===z&&d===z&&Math.min(a,c)<x&&x<Math.max(a,c);
  assert.ok(!rails.some(spans(-518,-121)));
  assert.ok(![...walls,...rails].some(spans(-688,-121)));
  assert.ok(!rails.some(spans(-649.5,68)));
  assert.equal(walls.filter(spans(-649.5,68)).length,1);
  for(const x of [-526,-522,-518,-510]){
    let y=.26;
    for(let i=0;i<=30;i++){
      const z=-123.47+i*.1,next=estatesLift(x,z,W.ground);
      assert.ok(next>=.098&&Math.abs(next-y)<.016);
      assert.ok(estatesBlocked({x,z,k:2}));
      y=next;
    }
  }
  for(let z=20;z<=68;z+=.1)assert.equal(estatesLift(-647.78,z,W.ground),.099);
  assert.equal(estatesLift(-649.5,68,W.ground),.099);
});
test('field corners share the existing material buffers and stay within 5k triangles',()=>{
  let triangles=boxes.length*12;
  for(const b of Object.values(buffers)){
    triangles+=b.ni/3;
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  assert.ok(triangles>0&&triangles<5000,String(triangles));
});

test('straight lanes join the tangents and meet a single six-lane finish',()=>{
  const paint=[],labels=[],dash=[];
  sprintLanes({stroke(){},setLineDash:d=>dash.push(d),
    fillRect:(...r)=>paint.push(r),fillText:(...t)=>labels.push(t)});
  const lines=paint.filter(([,,w])=>w<.1);
  for(const z of [46,124]){
    const joins=lines.filter(([,y,,h])=>y===z||y+h===z).map(([x,,w])=>x+w/2);
    assert.equal(joins.length,14);
    for(let i=0;i<=6;i++){
      const x=.7+1.21*i;
      for(const u of [x,92-x])assert.ok(joins.some(v=>Math.abs(v-u)<1e-6));
    }
  }
  const bars=paint.filter(([,,w])=>w>7);
  assert.equal(bars.length,2);
  assert.equal(bars[1][1]-bars[0][1],100);
  assert.deepEqual(labels.map(([n])=>n),['6','5','4','3','2','1']);
  assert.ok(labels.every(([,x,z])=>x>.7&&x<7.96&&z>122&&z<124));
  assert.deepEqual(dash.at(-1),[]);
});
