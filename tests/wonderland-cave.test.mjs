import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {westCourtLift} from '../wonderland-west-plan.js';
import {caveFront} from '../wonderland-cave.js';

test('three canopies face the approach above the uninterrupted Gate 3 walk',()=>{
  W.setData(data);W.prepRoads();
  const boxes=[],posts=[],signs=[];
  caveFront({box:(...b)=>boxes.push(b),cyl:(...c)=>posts.push(c),sign:(...s)=>signs.push(s)});
  const canopies=boxes.filter(b=>b[4]>3);
  assert.equal(canopies.length,3);
  for(const [i,[,x,y,z,w,h,d]] of canopies.entries()){
    const [name,X,Y,Z,a,width,height]=signs[i];
    assert.equal(name,'CAVE  CLUB');
    assert.ok(x===X&&width<w&&Y-height/2>=y+h&&Z>z+d/2&&a===0);
    assert.ok(y>W.ground(x,z)+westCourtLift(x,z)+3);
  }
  const [plate,x,y,z]=signs[3];
  assert.ok(plate==='90'&&x>266.5&&x<270.7&&z> -753.537&&y<32.2);
  const [,a,h,b]=signs[4];
  assert.equal(signs[4][0],'88');
  const [,X,Y,Z,w,H,d]=boxes.find(p=>p[4]===1.4);
  assert.ok(a>X-w/2&&a<X&&b>Z+d/2&&h>Y&&h<Y+H);
  const rods=posts.filter(p=>p[5]>2);
  assert.deepEqual(rods.map(p=>p[1]),[264.4,268.6,X]);
  assert.ok(boxes.some(p=>p[1]===X&&p[3]>b&&p[2]+p[5]<h&&p[4]>.6));
  for(const [,x,y,z,r] of posts){
    assert.ok(y>W.ground(x,z)+westCourtLift(x,z)+2.1);
    assert.ok(z+r< -752.5);
  }
  assert.ok(boxes.length*12+posts.reduce((n,p)=>n+p[7]*4,0)+signs.length*2<620);
});
