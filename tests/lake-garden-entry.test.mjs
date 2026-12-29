import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {boothStep,boothVerge,gardenEntry} from '../lake-garden-entry.js';

W.setData(data);
W.prepRoads();

test('booth 55 and the BBQ Garden marker keep the walk, bridge and avenue clear',()=>{
  const solids=[],boxes=[],labels=[],text=[],discs=[];
  gardenEntry({ground:W.ground,box:(...a)=>boxes.push(a),cyl(){},
    solid:(...a)=>solids.push(a),sign:(title,x,y,z,angle,w,h,style)=>{
      labels.push(title);
      if(style.draw){
        assert.equal(style.bg,undefined);
        assert.ok(w*style.pixelsPerMetre*h*style.pixelsPerMetre<26000);
        style.draw({save(){},restore(){},scale(){},translate(){},rotate(){},fillRect(){},
          beginPath(){},arc:(x,y,r)=>discs.push([x,y,r]),fill(){},fillText:t=>text.push(t)},121,209);
      }
    }});
  assert.equal(solids.length,2);
  assert.ok(labels.includes('55'));
  assert.equal(text.join(''),'烧烤园BBQ Garden');
  assert.equal(labels.length,2);
  assert.deepEqual(discs,[[75,19,15],[75,19,13]]);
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

test('the garden step clears the door and gives way to the higher 620 pavement',()=>{
  const plants=data.items.filter(([x,z,k])=>k===2&&Math.abs(x-5490)<30&&Math.abs(z-5940)<12);
  let moved=0;
  for(const [x,z,k] of plants){
    const t={x:x/10,z:z/10,k};
    boothVerge(t);
    if(t.x!==x/10||t.z!==z/10)moved++;
    assert.ok(Math.hypot(t.x-550.34,t.z-594.7)>1.65);
    assert.ok(Math.hypot(t.x-546.88,t.z-595.18)>1);
  }
  assert.equal(moved,4);
  const r=W.roads[620],i=r.p.findIndex(([x,z])=>x===550.9&&z===575.4);
  for(let x=549.74;x<551.5;x+=.01){
    const z=594.7-(x-550.34)*.326;
    assert.equal(boothStep(x,z),segmentDistance(x,z,r.p[i-1],r.p[i])>=r.w/2+2.1);
  }
});
