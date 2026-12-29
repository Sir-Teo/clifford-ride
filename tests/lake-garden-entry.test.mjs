import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {gardenEntry} from '../lake-garden-entry.js';

W.setData(data);
W.prepRoads();

test('booth 55 and the BBQ Garden marker keep the walk, bridge and avenue clear',()=>{
  const solids=[],boxes=[],labels=[],text=[];
  gardenEntry({ground:W.ground,box:(...a)=>boxes.push(a),cyl(){},
    solid:(...a)=>solids.push(a),sign:(title,x,y,z,angle,w,h,style)=>{
      labels.push(title);
      style.draw?.({translate(){},rotate(){},fillRect(){},fillText:t=>text.push(t)},117,218);
    }});
  assert.equal(solids.length,2);
  assert.ok(labels.includes('55'));
  assert.equal(text.join(''),'烧烤园BBQ Garden');
  assert.ok(boxes.length<22);
  for(const [x,z,w,d,a] of solids)for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
    const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
    for(const i of [620,713,717]){
      const r=W.roads[i];
      for(let j=1;j<r.p.length;j++)
        assert.ok(segmentDistance(X,Z,r.p[j-1],r.p[j])>r.w*.5+.1,[X,Z,i]);
    }
  }
});
