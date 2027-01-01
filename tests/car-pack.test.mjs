import test from 'node:test';
import assert from 'node:assert/strict';
import {readCars} from '../car-pack.js';
import {electric} from '../car-mix.js';
import {cutPanel,frontDoor} from '../car-door.js';
import pack from '../models/cars.json' with {type:'json'};

const cars=readCars(pack);

test('each step away costs a fraction of the one before',()=>{
  for(const {name,levels} of cars){
    const [near,mid,far]=levels.map(g=>g.index.count/3);
    assert.ok(near<12500,name);
    assert.ok(mid<1950&&mid<near/5,name);
    assert.ok(far<540&&far<mid/3,name);
    for(const g of levels)assert.equal(g.attributes.position,levels[0].attributes.position);
    assert.ok(levels[0].attributes.position.count<65536);
  }
});

test('the two halves mirror and every car stands on its tyres',()=>{
  for(const {name,levels:[g]} of cars){
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    assert.ok(Math.abs(min.x+max.x)<.002,name);
    assert.ok(Math.abs(min.y)<.003,name);
    assert.ok(max.x>.85&&max.x<1.02&&max.z-min.z>3.7&&max.z-min.z<5,name);
  }
});

test('parked cars have no driver, and windows are the last faces of the shell',()=>{
  for(const [k,{name,levels}] of cars.entries()){
    const kind=levels[0].attributes.kind,has=(g,f)=>g.index.array.some(i=>f(kind.getX(i)));
    assert.ok(!has(levels[0],v=>v===8),name);
    assert.ok(has(levels.seated,v=>v===8),name);
    assert.ok(has(levels[0],v=>v===7),name+' has a cabin');
    assert.ok(!has(levels.glass,v=>v>=1),name);
    assert.ok(levels.glass.index.count/3<1600,name);
    assert.ok(has(levels[0],v=>v===(electric[k]?4.5:4)),name+' has plates');
  }
});

test('a front door takes the skin and its card but leaves the seats',()=>{
  for(const [k,{name,levels:[g]}] of cars.entries()){
    g.computeBoundingBox();
    const {kind,position:p}=g.attributes,width=g.boundingBox.max.x,door=frontDoor(k);
    for(const side of [-1,1]){
      const box={...door,y1:g.boundingBox.max.y-.03,x:width*.55};
      const skin=cutPanel(g,side,box,i=>kind.getX(i)<7);
      assert.ok(skin&&skin.attributes.position.count>150,name);
      const q=skin.attributes.position;
      for(let i=0;i<q.count;i++){
        assert.ok(side*q.getX(i)>=box.x-1e-4,name);
        assert.ok(q.getZ(i)>=door.z0-1e-4&&q.getZ(i)<=door.z1+1e-4,name);
      }
    }
    // The seams clear both wheels.
    let front=9,rear=-9;
    for(let i=0;i<p.count;i++)if(kind.getX(i)===3){
      const z=p.getZ(i);
      if(z>0)front=Math.min(front,z);else rear=Math.max(rear,z);
    }
    assert.ok(door.z1<front+.03&&door.z0>rear,[name,door.z1,front].join());
  }
});
