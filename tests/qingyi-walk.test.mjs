import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {qiNorthMarker} from '../qingyi-north.js';
import {parkingHeights} from '../parking-pose.js';
import * as T from '../lib/three.module.min.js';

W.setData(data);
W.prepRoads();
const road=W.roads[77];
const [x,z,tx,tz]=W.at(road,0);
const local=(a,b)=>[(a-x)*tx+(b-z)*tz,(b-z)*tx-(a-x)*tz];

test('the striped post stands outside both the passage and usable shoulder',()=>{
  const boxes=[];
  qiNorthMarker({...W,box:(...q)=>boxes.push(q)});
  assert.equal(boxes.length,5);
  const [,a,,b]=boxes[0];
  const [d,v]=local(a,b);
  assert.ok(v-.165>3.82&&d+.165<48.51-2.35);
  let y=W.ground(a,b)-.025;
  for(const [,X,Y,Z,w,h,l] of boxes){
    assert.ok(X===a&&Z===b&&Math.abs(y-Y)<.0001&&w<=.33&&l<=.33);
    y+=h;
  }
  assert.ok(Math.abs(y-W.ground(a,b)-.677)<.001);
  qiNorthMarker({roads:[],box:assert.fail});
});

for(const compact of [false,true])test('青怡路 right cover follows the road triangles and gridded bays face the drive, compact='+compact,()=>{
  const scene=new T.Scene();
  const all=W.roads.slice();
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  try{
    W.roads.splice(0,W.roads.length,road);
    W.makeRoads([],compact);
    W.flush(scene);
  }finally{ W.roads.splice(0,W.roads.length,...all); }
  const X=[],Z=[],Y=[];
  let bays=0,area=0;
  for(const mesh of scene.children){
    const grid=mesh.material===W.mats.shanPaver;
    if(!grid&&mesh.material!==W.mats.laneIron)continue;
    const {position:p}=mesh.geometry.attributes;
    if(grid)bays+=mesh.geometry.index.count/18;
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getZ(i),[d,v]=local(a,b);
      if(grid){
        assert.ok(d>=8.99&&d<43.61&&Math.abs(v)>3.819&&Math.abs(v)<9.421);
      }else{
        assert.ok(Math.abs(d-26.52)<.461&&Math.abs(v-1.49)<.461);
        X.push(a);Z.push(b);Y.push(p.getY(i));
      }
    }
    if(!grid){
      const idx=mesh.geometry.index.array;
      for(let i=0;i<idx.length;i+=3){
        const a=idx[i],b=idx[i+1],c=idx[i+2];
        area+=Math.abs((p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))-
          (p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a)))/2;
      }
    }
  }
  assert.equal(bays,17);
  assert.ok(Math.abs(area-.92**2)<.0001,area);
  const heights=parkingHeights(X,Z,scene,W.mats,W.ground);
  Y.forEach((h,i)=>assert.ok(Math.abs(h-heights[i]-.009)<.0001,[i,h,heights[i]].join()));
});
