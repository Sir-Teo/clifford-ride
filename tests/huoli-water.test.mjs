import test from 'node:test';
import assert from 'node:assert/strict';
import source from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import {waterTime,poolMaterial} from '../club-water.js';
import {huoliLook} from '../huoli-ride.js';
import {gardenWater} from '../huoli-water.js';
import {isHuoliAnnex} from '../huoli-annex.js';

W.setData(source);
W.prepRoads();
test('the two gardens share the wave field and clock, only the twelve original towers reflect',()=>{
  const towers=source.buildings.slice(875,887).map(b=>{
    const p=W.pts(b[4]),top=Math.max(...p.map(q=>W.ground(...q)))+.25+b[1]*3.1+1.4;
    return {p,top,huoli:true};
  });
  const water=gardenWater([...towers,{huoli2:true}],[[12,34,2]]);
  assert.equal(water.map,poolMaterial().map);
  assert.equal(water.defines.GARDEN_BLOCKS,12);
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>'};
  water.onBeforeCompile(shader);
  const {poolTime,gardenRoofs,gardenBlocks,gardenFeet}=shader.uniforms;
  assert.equal(poolTime,waterTime);
  assert.deepEqual(gardenRoofs.value,towers.map(t=>t.top));
  assert.deepEqual(gardenFeet.value[0].toArray(),[12,34,2]);
  for(const [i,t] of towers.entries()){
    const [x,z,X,Z]=gardenBlocks.value[i].toArray();
    assert.ok(x<X&&z<Z);
    assert.ok(t.p.every(([a,b])=>a>=x-2.001&&a<=X+2.001&&b>=z-2.001&&b<=Z+2.001));
  }
  assert.equal(gardenWater().defines.GARDEN_BLOCKS,0);
});

test('all three garden cameras frame the intended details above grade',()=>{
  const annex=W.D.buildings.find(isHuoliAnnex);
  const shots={
    '#northwing':W.pts(annex[4]).flatMap(([x,z])=>[[x,24,z],[x,40.5,z]]),
    '#poolwalk':[[34,20.59,-707],[41,21.45,-695],[28.5,20.59,-721]],
    '#stonepair':[[-12.1,19.65,-715],[-8,24.2,-714],[-4,21.45,-716]]
  };
  for(const [name,points] of Object.entries(shots)){
    const {x,z,d,yaw,p,focus}=huoliLook(name),h=W.ground(x,z)+focus;
    const c=new PerspectiveCamera(62,16/9,.15,9000);
    c.position.set(x+d*Math.sin(yaw)*Math.cos(p),h+d*Math.sin(p),z+d*Math.cos(yaw)*Math.cos(p));
    assert.ok(c.position.y>W.ground(c.position.x,c.position.z)+1.5);
    c.lookAt(x,h,z);c.updateMatrixWorld();
    for(const pt of points){
      const v=new Vector3(...pt).project(c);
      assert.ok(v.z>0&&v.z<1&&Math.max(Math.abs(v.x),Math.abs(v.y))<.97,name+' '+pt);
    }
  }
  assert.equal(huoliLook('#huoli'),undefined);
});

test('compact reflections select all twelve original rings and reject a moved lookalike',()=>{
  const [tower]=compact.filter(t=>t.name==='8座'&&t.floors===18&&t.p[0][1]===-740.5);
  const other=structuredClone(tower);
  other.p[1][0]+=.3;
  assert.equal(gardenWater(compact).defines.GARDEN_BLOCKS,12);
  assert.equal(gardenWater([tower,other]).defines.GARDEN_BLOCKS,1);
});
