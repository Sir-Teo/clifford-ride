import test from 'node:test';
import assert from 'node:assert/strict';
import {metroStone,metroBFinish} from '../metro-finishes.js';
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

test('the ribs clear the inclined granite slab and lighting is registered once',()=>{
  const B=stationSite(data.buildings).portals.find(p=>p.ref==='B');
  const box=[],night=[],mats={},batch=new Buf();
  metroApproach({ground:()=>15,lin,box:(...a)=>box.push(a),solid(){},beam(){},cyl(){},V(){},
    mats,night,buf:()=>batch},B,[]);
  metroBFinish(mats,night);
  assert.equal(night.length,4);
  assert.equal(new Set(night.map(q=>q[0])).size,4);
  assert.ok(night.every(([,n,d])=>n>d&&d>0));
  const ramp=box.find(q=>q[4]===.917);
  const [m,x,y,z,,h,,,a,p]=ramp;
  assert.equal(m,'metroGranite');
  const ribs=box.filter(q=>q[4]===.918);
  assert.equal(ribs.length,26);
  for(const [mat,X,Y,Z,,H] of ribs){
    assert.equal(mat,m);
    const v=(X-x)*Math.sin(a)+(Z-z)*Math.cos(a);
    const top=y+h/2+h/(2*Math.cos(p))-v*Math.tan(p);
    assert.ok(Y<=top+.002&&Y+H>=top+.004);
  }
});
