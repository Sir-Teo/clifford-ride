import test from 'node:test';
import assert from 'node:assert/strict';
import {bodies,electric,parkedMix,trafficMix,carColour,plateNumber,greenPlate} from '../car-mix.js';
import {fleet} from '../handling.js';
import pack from '../models/cars.json' with {type:'json'};

test('the eight bodies keep one order in the pack, the mix and the handling',()=>{
  assert.deepEqual(pack.head.cars.map(c=>c.name),bodies);
  assert.equal(electric.length,8);
  assert.equal(fleet.length,8);
  for(const k of bodies.keys())assert.ok(trafficMix.slice(0,14).includes(k));
});

test('about one plate in three is green and every electric body has one',()=>{
  let green=0,n=0;
  for(const k of parkedMix)for(let no=0;no<64;no++){
    const plate=plateNumber(no,electric[k]);
    assert.ok(plate>=0&&plate<64&&plate>>2===no>>2);
    if(electric[k])assert.ok(greenPlate(no,true));
    green+=greenPlate(no,electric[k]);n++;
  }
  // 1.516 of 4.516 million vehicles in Guangzhou at the end of 2025.
  assert.ok(Math.abs(green/n-.336)<.03,green/n);
});

test('paint follows the colours counted in the estate',()=>{
  const seen={};
  for(let i=0;i<1000;i++){const c=carColour(i/1000);seen[c]=(seen[c]??0)+1}
  assert.ok(Math.abs(seen['#f4f4f2']+seen['#eceae4']-360)<2);
  assert.ok(Math.abs(seen['#1b1c1f']-200)<2);
  assert.equal(carColour(.9999),'#a9c6bc');
});
