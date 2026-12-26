import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {parkingHeights} from '../parking-pose.js';
import {zebraMaterial} from '../zebra-paint.js';
import {hongfuRoad} from '../hongfu-road.js';

W.setData(data);
W.prepRoads();

test('school paint clears the uppermost road triangle through the bends and the overlap',()=>{
  // Build just the six roads around the corner, with the same kerb cuts.
  const roads=W.roads.slice(),scene=new T.Scene();
  for(const m of ['road','lane','paint','pave','kerb'])W.mats[m]=new T.MeshBasicMaterial();
  W.mats.zebra=zebraMaterial();
  try{
    W.roads.splice(0,W.roads.length,...[568,11,571,267,282,332].map(i=>roads[i]));
    W.makeRoads([]);
  }finally{
    W.roads.splice(0,W.roads.length,...roads);
  }
  hongfuRoad(W);
  W.flush(scene);
  assert.notEqual(W.mats.flatpaint,W.mats.zebra);
  assert.equal(W.mats.flatpaint.map,W.mats.zebra.map);
  assert.equal(W.mats.flatpaint.color.r,1);
  const paint=scene.children.filter(m=>m.material===W.mats.flatpaint);
  assert.equal(paint.length,1);
  assert.equal(paint[0].castShadow,false);
  const {position,uv}=paint[0].geometry.attributes;
  assert.ok(position.count>1000&&position.count<4000);
  const X=[],Y=[],Z=[];
  for(let i=0;i<position.count;i+=4){
    const tile=Math.floor(uv.getY(i)*8);
    for(let j=0;j<4;j++){
      assert.equal(Math.floor(uv.getY(i+j)*8),tile);
      X.push(position.getX(i+j));Y.push(position.getY(i+j));Z.push(position.getZ(i+j));
    }
    for(const axis of [X,Y,Z])axis.push((axis.at(-4)+axis.at(-2))/2);
  }
  const height=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(let i=0;i<X.length;i++){
    const gap=Y[i]-height[i];
    assert.ok(gap>.003&&gap<.041,`paint ${gap} m from road at ${X[i]}, ${Z[i]}`);
  }
});

test('broken service markings leave the existing parked row and both travel lanes intact',()=>{
  const cars=W.D.items.filter(([x,z,k])=>k===4&&x>3100&&x<4800&&z> -6120&&z< -5950);
  const paint=[];
  hongfuRoad({...W,mats:{},buf:()=>({quad(a,b,c,d){paint.push([a,b,c,d])}})});
  const near=(x,z,r)=>paint.some(p=>p.some(([a,,b])=>Math.hypot(a-x,b-z)<r));
  for(const [X,Z,A] of [[248.7,-599,3],[248.7,-590,3],[249.2,-613,3],
    [331,-603,2],[361,-602,2],[474,-603,3],[394,-610,4],[394,-595,4]])
    assert.ok(near(X,Z,A));
  for(const [x,z,,h] of cars)for(const side of [-.83,.83])for(const axle of [-1.4,1.4]){
    const X=x/10+side*Math.cos(h/100)+axle*Math.sin(h/100);
    const Z=z/10-side*Math.sin(h/100)+axle*Math.cos(h/100);
    assert.ok(!near(X,Z,.19),`line near a wheel at ${x/10}, ${z/10}`);
  }
  const roads=W.roads.slice();
  roads[267]=roads[568];
  hongfuRoad({...W,roads,buf:()=>assert.fail('cannot mark an unknown road layout')});
});
