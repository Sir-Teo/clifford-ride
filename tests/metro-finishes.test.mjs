import test from 'node:test';
import assert from 'node:assert/strict';
import {metroStone} from '../metro-finishes.js';
import {metroApproach} from '../metro-b-approach.js';
import {stationSite} from '../metro.js';
import data from '../data/world.json' with {type:'json'};
import {lin,Buf} from '../world.js';

test('the paired notice faces bracket the glass and share two small material maps with the steps',()=>{
  const B=stationSite(data.buildings).portals.find(p=>p.ref==='B');
  for(const compact of [true,false]){
    const signs=[],mats={},paving=new Buf();
    metroApproach({ground:()=>15,lin,box(){},solid(){},beam(){},cyl(){},V(){},mats,compact,
      buf:()=>paving,sign:(...s)=>signs.push(s)},B,[]);
    assert.equal(signs.length,2);
    assert.ok(Math.abs(signs[1][4]-signs[0][4]-Math.PI)<1e-5);
    assert.ok(Math.abs(Math.hypot(signs[1][1]-signs[0][1],signs[1][3]-signs[0][3])-.11)<1e-5);
    const materials=Object.values(mats);
    metroStone(mats);
    assert.equal(materials.length,2);
    for(const material of materials){
      assert.ok(Object.values(mats).includes(material));
      assert.equal(material.map.generateMipmaps,true);
      assert.ok(material.map.image.data.byteLength<=65536);
    }
  }
});
