import test from 'node:test';
import assert from 'node:assert/strict';
import {RepeatWrapping,LinearMipmapLinearFilter} from '../lib/three.module.min.js';
import {rng} from '../world.js';
import {courtRepeat,gardenPaving} from '../garden-paving.js';

test('both directions of the courtyard texture give a single narrow joint every 300 mm',()=>{
  const material=gardenPaving(rng),{map}=material;
  const {data,width,height}=map.image;
  assert.equal(width,height);
  assert.equal(map.wrapS,RepeatWrapping);
  assert.equal(map.wrapT,RepeatWrapping);
  assert.equal(map.minFilter,LinearMipmapLinearFilter);
  assert.ok(map.generateMipmaps);
  for(const [axis,pixel] of [['x',(x,y)=>x+y*width],['y',(y,x)=>x+y*width]]){
    const joints=[];
    for(let i=0;i<width;i++){
      let green=0;
      for(let j=0;j<width;j++)green+=data[pixel(i,j)*4+1];
      if(green/width<150)joints.push(i);
    }
    assert.ok(joints.length>=11,'at least one gate width before the pattern repeats');
    const metres=courtRepeat/(width*map.repeat[axis]);
    assert.ok(metres<=.008,'joint width exceeds 8 mm');
    for(let i=0;i<joints.length;i++){
      const next=joints[i+1]??joints[0]+width;
      assert.ok(Math.abs((next-joints[i])*metres-.30)<1e-5);
    }
  }
  map.dispose();material.dispose();
});
