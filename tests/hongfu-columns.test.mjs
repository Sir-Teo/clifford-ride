import assert from 'node:assert/strict';
import test from 'node:test';
import {hongfuColumns} from '../hongfu-columns.js';

test('four columns face the road and carry one shared sign on sloping ground',()=>{
  const ground=(x,z)=>x*.23-z*.07;
  const boxes=[],walls=[],signs=[];
  hongfuColumns({ground,box:(...a)=>boxes.push(a),solid:(...a)=>walls.push(a),sign:(...a)=>signs.push(a)});
  assert.equal(boxes.length,4);
  assert.equal(walls.length,4);
  assert.equal(signs.length,1);
  const [,X,Y,Z,yaw,width,height,{draw}]=signs[0];
  const lines=boxes.map(()=>'');
  draw({fillText(ch,u,v){
    const i=Math.floor(u/width*4),[x,z,w,d,a]=walls[i];
    const [,bx,by,bz,bw,h,bd,,angle]=boxes[i];
    assert.deepEqual([bx,bz,bw,bd,angle],[x,z,w,d,a]);
    assert.ok(by<ground(x,z));
    const px=X+Math.cos(yaw)*(u-width/2)-x,pz=Z-Math.sin(yaw)*(u-width/2)-z;
    assert.ok(Math.abs(px*Math.cos(a)-pz*Math.sin(a))<.001);
    assert.ok(Math.abs(px*Math.sin(a)+pz*Math.cos(a)+d/2+.01)<.001);
    const y=Y+height/2-v;
    assert.ok(y>ground(x,z)+.35&&y<by+h-.25);
    lines[i]+=ch;
  }},width,height);
  assert.deepEqual(lines,['人民有信仰','国家有力量','民族有希望','不忘初心 牢记使命']);
});
