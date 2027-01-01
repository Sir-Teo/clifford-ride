import test from 'node:test';
import assert from 'node:assert/strict';
import {upperReception} from '../upper-entry.js';

test('anniversary displays leave the approach to the reading hall open',()=>{
  const slots=[],parts=[],signs=[],faces=[],round=[],leaves=[];
  const W={buf:()=>({quad:(...p)=>faces.push(p)}),lin:c=>c,
    cyl:(...a)=>round.push(a),rng:()=>()=>.5,
    ball:(...a)=>leaves.push(a),sign:(...a)=>signs.push(a),solid:(...a)=>slots.push(a)};
  upperReception(W,{point:(...a)=>a,block:(...a)=>parts.push(a),x:0,z:0});
  const plaques=faces.filter(([a,b])=>Math.abs(b[0]-a[0]-.475)<.001&&a[2]===1.379);
  for(const s of [-1,1]){
    const side=plaques.filter(([a])=>Math.sign(a[0])===s);
    assert.equal(side.length,12);
    assert.equal(new Set(side.map(([a])=>a[1])).size,4);
    assert.equal(new Set(side.map(([a])=>a[0])).size,3);
    const desk=parts.find(([x,,,,,,c])=>s*x>0&&c==='#7c1538');
    assert.ok(desk);
    assert.ok(slots.some(([x,z,w,d])=>x===desk[0]&&z===desk[2]&&w>=desk[3]&&d>=desk[5]));
  }
  for(const [x,z,w,d] of slots)assert.ok(Math.abs(x)-w/2>1.89&&z-d/2>.9);
  assert.ok(signs.some(([s])=>s==='咨询处'));
  assert.equal(signs.length,3);
  const [[,x,y,z,r,h],[,,rimY,,rimR],bottle,cap]=round;
  assert.ok(x<0&&z>1.4&&z<2.6&&r<rimR&&y+h>rimY);
  assert.ok(slots.some(([u,v,w])=>u===x&&v===z&&w>=2*rimR));
  // One clipped globe, clear of the way through and resting in its pot.
  assert.equal(leaves.length,1);
  const [,u,top,v,R,,sy]=leaves[0];
  assert.ok(u+R< -1.89&&v-R>1.38&&v+R<2.86&&top-R*sy<rimY+.06);
  assert.equal(bottle[2],.8);
  assert.ok(Math.abs(bottle[2]+bottle[5]-cap[2])<1e-6);
  assert.ok(parts.length*12+faces.length*2+6<710);
});
