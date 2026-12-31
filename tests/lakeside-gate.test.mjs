import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {schoolGate} from '../lakeside-gate.js';
import {angle,gatePoint,lakesideLift} from '../lakeside-site.js';

W.setData(data);
W.prepRoads();
const [X,Z]=gatePoint(0,0),base=W.ground(X,Z)+.102;
const boxes=[];
schoolGate({...W,walls:[],solid(){},sign(){},
  box(m,x,y,z,w,h,d,c,a,rx,rz){
    assert.ok(w>0&&h>0&&d>0);
    const u=(x-X)*Math.cos(angle)-(z-Z)*Math.sin(angle);
    const v=(x-X)*Math.sin(angle)+(z-Z)*Math.cos(angle);
    boxes.push({m,x,z,y:y-base,u,v,w,h,rz});
  }});

test('the two parked leaves have clear lower slots and grounded leading guides',()=>{
  for(const side of [-1,1]){
    const leaf=boxes.filter(b=>Math.abs(b.v+.13)<1e-7&&b.u*side>0);
    assert.ok(leaf.every(b=>Math.abs(b.u)-b.w/2>2));
    const guide=leaf.find(b=>b.y<.32);
    assert.ok(Math.abs(guide.y+base-W.ground(guide.x,guide.z)-lakesideLift(guide.x,guide.z))<1e-6);
    const across=y=>leaf.filter(b=>b.y<=y&&b.y+b.h>=y);
    assert.equal(across(.95).length,11);
    assert.equal(across(.7).length,23);
    assert.equal(across(1.33).length,23);
  }
});

test('each fence has two continuous rails fitted to the slope',()=>{
  const rails=boxes.filter(b=>Math.abs(b.v+1.17)<1e-7&&b.w>2);
  assert.equal(rails.length,4);
  for(const r of rails)for(const t of [-1,1]){
    const q=gatePoint(r.u+t*1.16,-1.17);
    const height=base+r.y+t*1.16*Math.tan(r.rz)-W.ground(...q);
    assert.ok(Math.min(Math.abs(height-.32),Math.abs(height-1.66))<1e-6);
  }
});
