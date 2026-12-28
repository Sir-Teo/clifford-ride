import test from 'node:test';
import assert from 'node:assert/strict';
import {surveyHash,surveyLook} from '../survey-camera.js';
import {readFileSync,readdirSync} from 'node:fs';
import * as W from '../world.js';
W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();

test('street and overhead camera links recover the selected eye above a slope',()=>{
  for(const pose of [[98.7,-292,112,-3,57,2.42],[-2341,-100,83,42,55,2.31],
    [540,-402,234,-63,69,88],[600.5,-604.26,180,8,55,2.42]]){
    const t=surveyLook(surveyHash(pose),W.ground,W.D.box);
    const [x,z,bearing,pitch,fov,height]=pose;
    const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);
    near(t.x+t.d*Math.sin(t.yaw)*Math.cos(t.p),x);
    near(t.z+t.d*Math.cos(t.yaw)*Math.cos(t.p),z);
    near(W.ground(t.x,t.z)+t.focus+t.d*Math.sin(t.p),W.ground(x,z)+height);
    near(t.yaw*180/Math.PI,-bearing);
    near(t.p*180/Math.PI,-pitch);near(t.fov,fov);
  }
});
test('broken links and other bookmarks leave the normal camera selection alone',()=>{
  for(const s of ['#survey/1//2/3/4/5/6','#mart','#survey/1/0/0/90/65/12',
    '#survey/3000/2/3/4/65/2','#survey/1/0/0/0/45/NaN','#survey/1/0/0/0/0/1'])
    assert.equal(surveyLook(s,W.ground,W.D.box),undefined);
});

test('documented in-estate camera links open at the selected street or roof',()=>{
  const estate=W.pts(W.D.estate[0]),docs=new URL('../docs/',import.meta.url);
  let checked=0;
  for(const name of readdirSync(docs).filter(f=>f.endsWith('.md'))){
    const source=readFileSync(new URL(name,docs),'utf8');
    for(const [hash] of source.matchAll(/#survey\/[-.\d/]+/g)){
      const [x,z]=hash.slice(8).split('/').map(Number);
      if(!W.inside(estate,x,z))continue;
      assert.ok(surveyLook(hash,W.ground,W.D.box),name+' '+hash);
      checked++;
    }
  }
  assert.ok(checked>300);
});
