import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {lakeStreetModel,lakeStreetMap as map,lakeStreetBlocked,lakeStreetLift,makeLakeStreet} from '../lake-street.js';

W.setData(raw);
W.prepRoads();
const D=lakeStreetModel(W.D),parts=[],pipes=[],walls=[],tops=[],meshes={};
const plants=makeLakeStreet({...W,D,walls,tops,box:(...a)=>parts.push(a),cyl:(...a)=>pipes.push(a),
  buf:m=>meshes[m]??=new W.Buf()});

test('two stepped roof parts keep the source array intact and defer to a new footprint',()=>{
  const d=lakeStreetModel(raw);
  assert.equal(d.buildings,raw.buildings);
  assert.equal(d.pois,raw.pois);
  assert.equal(lakeStreetModel(d),d);
  assert.deepEqual(D.lakeStreet.plan,d.lakeStreet.plan);
  const additions=d.lakeStreet.plan;
  for(const data of [{...raw,estate:[]},{...raw,roads:[]},
      {...raw,buildings:raw.buildings.concat(additions)},
      {...raw,buildings:[...raw.buildings,[1,1,0,'',[-2400,8550,-1400,8550,-1400,9300,-2400,9300]]]}])
    assert.equal(lakeStreetModel(data),data);
  assert.deepEqual(makeLakeStreet({D:{}}),[]);
  assert.equal(tops.length,2);
  tops.forEach((t,i)=>{
    assert.ok(t.lakeStreet&&!t.name&&t.top>t.lo);
    assert.deepEqual(t.p,W.pts(additions[i][4]));
    assert.equal(t.floors,2-i);
    assert.equal(t.floors,additions[i][1]);
  });
  assert.ok(tops[0].top>tops[1].top);
  assert.ok(!W.inside(tops[0].p,-204,897)&&W.inside(tops[1].p,-204,897));
});

test('the promenade, short walks and trees remain in the estate clear of both roof parts',()=>{
  const estate=W.pts(raw.estate[0]);
  for(const p of [...map.decks,...map.beds,...tops.map(t=>t.p)]){
    for(const [x,z] of p){
      assert.ok(W.inside(estate,x,z)&&lakeStreetBlocked({x,z})&&W.roadGap(x,z)>1.95,[x,z].join());
    }
  }
  assert.ok(plants.length>map.trees.length&&map.trees.length>2);
  for(const {x,z} of plants){
    assert.ok(map.beds.some(p=>W.inside(p,x,z)),[x,z].join());
    assert.ok(!tops.some(t=>W.inside(t.p,x,z)));
    assert.equal(lakeStreetLift(x,z,W.ground),0);
  }
  for(const p of map.decks){
    const x=p.reduce((s,q)=>s+q[0],0)/4,z=p.reduce((s,q)=>s+q[1],0)/4;
    assert.ok(!tops.some(t=>W.inside(t.p,x,z)));
    assert.ok(lakeStreetLift(x,z,W.ground)>.08);
  }
  for(const [x,z] of [[-199,849.5],[-216,854.2],[-232,885],[-177,928],[-150,886]]){
    assert.equal(lakeStreetLift(x,z,W.ground),0);
    assert.equal(lakeStreetBlocked({x,z}),false);
  }
});

test('steps meet the entrance and both curved returns keep a continuous riding surface',()=>{
  const at=(x,z)=>W.ground(x,z)+lakeStreetLift(x,z,W.ground);
  for(const x of [-200,-199,-198]){
    let last=at(x,856);
    for(let j=1;j<=220;j++){
      const y=at(x,856+j/20);
      assert.ok(y>=last-.001&&y-last<=.19,[x,856+j/20,last,y].join());
      last=y;
    }
    assert.equal(last,tops[0].lo);
  }
  for(const [z,a] of [[870.5,-Math.PI/2],[910,0]])for(const r of [8,9,10]){
    for(let j=0;j<=100;j++){
      const t=a+j*Math.PI/200;
      assert.equal(lakeStreetLift(-186.5+r*Math.cos(t),z+r*Math.sin(t),W.ground),.091);
    }
  }
});

test('fenestration, paving, canopy and roof seams emit valid geometry',()=>{
  assert.ok(meshes.dquPane.nv>=80&&meshes.pave.nv>=200);
  assert.ok(parts.length>100&&pipes.length>0);
  for(const [,x,y,z,w,h,d] of parts)
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
  assert.ok(walls.length>=8&&walls.every(w=>w.length===4&&w.every(Number.isFinite)));
  for(const b of Object.values(meshes)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
});

test('The short upper link and all four regular cross paths reach the boundary without a kerb across the bike',()=>{
  for(const z of [872.55,879.4,890.05,899.8,908.85]){
    for(let j=0;j<218;j++){
      const x=-187.6+j*.1;
      assert.equal(lakeStreetLift(x,z,W.ground),.091);
      assert.ok(!map.beds.some(p=>W.inside(p,x,z)));
    }
  }
  assert.equal(walls.filter(([x,,X])=>x===-165.59&&X===x).length,18);
  assert.ok(meshes.rail.nv&&meshes.dquFoliage.nv);
});
