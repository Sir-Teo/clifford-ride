import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {parkingHeights} from '../parking-pose.js';
import {zebraMaterial} from '../zebra-paint.js';
import {fuhuaEdges,fuhuaKerb,fuhuaPaving} from '../fuhua-paving.js';

W.setData(data);
W.prepRoads();
const road=W.roads[245];

test('the east bridge approach widens only the visible paving and misses both bridge piers',()=>{
  assert.ok(!fuhuaKerb(road,-892)&&fuhuaKerb(road,-891));
  assert.ok(!fuhuaKerb(road,-789)&&fuhuaKerb(road,-790));
  assert.ok(!fuhuaKerb({...road,i:246},-840));
  assert.ok(!fuhuaKerb({...road,w:8},-840));
  const layout=road.p.with(3,[596.6,-881.3]);
  fuhuaPaving({roads:W.roads.with(245,{...road,p:layout}),buf:()=>assert.fail('stale layout')});
  assert.equal(road.w,7.6);
  for(const z of [-891,-790]){
    const [l,r]=fuhuaEdges(z);
    assert.ok(Math.abs(r-l-road.w)<.001);
  }
  for(let z=-834;z<=-830;z+=.25){
    const [l,r]=fuhuaEdges(z);
    assert.ok(l>589+.72&&r<609-.72);
    assert.ok(Math.abs(r-l-16.9)<.001);
  }
});

test('the old inside kerbs are clear and all lane paint hugs the new road',()=>{
  const roads=W.roads.slice(),scene=new T.Scene();
  for(const m of ['road','lane','paint','pave','kerb'])W.mats[m]=new T.MeshBasicMaterial();
  W.mats.zebra=zebraMaterial();
  try{
    W.roads.splice(0,W.roads.length,...[245,614,724].map(i=>roads[i]));
    W.makeRoads([]);
  }finally{
    W.roads.splice(0,W.roads.length,...roads);
  }
  fuhuaPaving(W);
  W.flush(scene);
  const paint=scene.children.filter(m=>m.material===W.mats.flatpaint);
  assert.equal(paint.length,1);
  assert.equal(W.mats.flatpaint.map,W.mats.zebra.map);
  assert.equal(paint[0].castShadow,false);
  const {position,uv}=paint[0].geometry.attributes;
  const X=[],Y=[],Z=[];
  for(let i=0;i<position.count;i+=4){
    const tile=Math.floor(uv.getY(i)*8);
    for(let j=0;j<4;j++){
      const x=position.getX(i+j),z=position.getZ(i+j),[l,r]=fuhuaEdges(z);
      assert.ok(x>l+.14&&x<r-.14);
      assert.equal(Math.floor(uv.getY(i+j)*8),tile);
      X.push(x);Y.push(position.getY(i+j));Z.push(z);
    }
    for(const axis of [X,Y,Z])axis.push((axis.at(-4)+axis.at(-2))/2);
  }
  const height=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(let i=0;i<X.length;i++){
    const gap=Y[i]-height[i];
    assert.ok(gap>.003&&gap<.025,`paint ${gap} m above pavement at ${X[i]}, ${Z[i]}`);
  }
  const A=[],B=[];
  for(let z=-889;z<=-792;z+=.5){
    const [l,r]=fuhuaEdges(z);
    for(let x=l+.2;x<r-.12;x+=.42){A.push(x);B.push(z)}
  }
  const surface=parkingHeights(A,B,scene,W.mats,W.ground);
  for(let i=0;i<A.length;i++){
    const h=surface[i]-W.ground(A[i],B[i]);
    assert.ok(h>.16&&h<.18,`raised stone or missing asphalt at ${A[i]}, ${B[i]}`);
  }
});

test('both kerbs, the sidewalks and the two directions of arrows face the light',()=>{
  const seen=new Set();
  const buf=m=>({quad(a,b,c,d,n){
    seen.add(m);
    const [A,B,C,D,N]=[a,b,c,d,n].map(v=>new T.Vector3(...v));
    for(const t of [new T.Triangle(A,B,C),new T.Triangle(A,C,D)]){
      assert.ok(t.getNormal(new T.Vector3()).dot(N)>0,`reversed ${m} at ${a}`);
    }
  }});
  fuhuaPaving({roads:W.roads,ground:W.ground,roadY:W.roadY,rng:W.rng,buf});
  assert.deepEqual(seen,new Set(['road','pave','kerb','paint']));
});
