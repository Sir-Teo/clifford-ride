import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,roadLift} from '../navigation.js';
import {hongfuShelter} from '../hongfu-shelter.js';
import {schoolPlant} from '../academy-front.js';

W.setData(data);
W.prepRoads();
const {roads,ground}=W,{roadH}=roadIndex(roads);
const items=[],walls=[],parts=[],hoops=[],batch=new W.Buf();
const site={...W,box:(...p)=>parts.push(p),cyl:(...p)=>parts.push(p),buf:()=>batch,
  solid:(...p)=>walls.push(p),at:(...p)=>p,put:(m,g,p)=>hoops.push([g,p])};
hongfuShelter(site,items);

test('the north booth, barrier and separators stay off the through and slip lanes',()=>{
  assert.ok(walls.length>=12);
  assert.ok(batch.nv>0);
  for(const [x,z,w,d,a=0] of walls){
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
      assert.ok(W.roadGap(X,Z)>.09,[x,z,X,Z].join());
    }
    // Allow a walker to pass between the barrier and the front sill.
    for(let X=212.9;X<223;X+=.05){
      const Z=-603.61-.05*(X-212.9),dx=X-x,dz=Z-z;
      assert.ok(Math.abs(dx*Math.cos(a)-dz*Math.sin(a))>w/2+.39||
        Math.abs(dx*Math.sin(a)+dz*Math.cos(a))>d/2+.39,[x,z,X,Z].join());
    }
  }
  for(const i of [332,568,570]){
    const stale=roads.with(i,{...roads[i],p:[]});
    hongfuShelter({roads:stale},[]);
  }
});

test('the white hoops follow the pavement grade and the roof curves across the end window',()=>{
  assert.equal(hoops.length,21);
  for(const [{parameters:g},[x,y,z]] of hoops){
    const h=y-ground(x,z)-roadLift(roadH,x,z,W.roadY);
    assert.ok(h>.81&&h<.95&&g.arc===Math.PI);
  }
  const folds=parts.filter(p=>p[4]===2.957);
  assert.ok(folds.length>8&&folds.every(p=>p.slice(1,7).every(Number.isFinite)));
  assert.ok(folds[0][9]<0&&folds.at(-1)[9]>0);
  assert.ok(folds[Math.floor(folds.length/2)][2]-folds[0][2]>.14);
});

test('both red scooters and their neighbour stand on paving clear of the junction',()=>{
  assert.equal(items.length,3);
  assert.equal(items.filter(t=>t.c[0]>.3).length,2);
  for(const {x,z,k,s} of items){
    assert.ok(k===5&&Math.cos(s)<-.58);
    assert.ok(roadLift(roadH,x,z,W.roadY)>.24);
    for(const d of [.662,-.57])assert.ok(roadLift(roadH,x+d*Math.sin(s),z+d*Math.cos(s),W.roadY)>.24);
    assert.ok(W.roadGap(x,z)>1);
    assert.ok(Math.hypot(x-244.8,z+605.4)>1);
  }
  const trees=data.items.filter(([x,z,k])=>x>2160&&x<2220&&z< -6040&&z> -6070&&!k);
  assert.equal(trees.length,2);
  for(const [x,z,k] of trees){
    const tree={x:x/10,z:z/10,k};
    assert.equal(schoolPlant(tree),false);
    assert.ok(tree.crownPose.stretch>1.3);
  }
});
