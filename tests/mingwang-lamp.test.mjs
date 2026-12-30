import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {birdCourtLamp} from '../mingwang-lamp.js';

test('the split lamp and short arm remain inside the rail and clear the bend',()=>{
  W.setData(data);W.prepRoads();
  const estate=W.pts(data.estate[0]),boxes=[],poles=[];
  birdCourtLamp({ground:W.ground,box:(...b)=>boxes.push(b),solid:(...p)=>poles.push(p)});
  assert.equal(poles.length,2);
  for(const [x,z,w,d] of poles){
    assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>3.8+w/2);
    assert.ok(z+d/2< -617.68-.42&&z-d/2> -620.1+.85);
    assert.ok(x+w/2<783&&x-w/2>770.5);
  }
  const lights=boxes.filter(b=>b[0]==='courtGlow');
  assert.equal(lights.length,2);
  assert.ok(lights[0][10]<0&&lights[1][10]>0);
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok(y+h<W.ground(x,z)+8.5&&w>0&&h>0&&d>0);
    assert.ok(z+d/2< -617.68);
  }
  assert.ok(boxes.length*12<=270);
});
