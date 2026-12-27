import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {laneMarks} from '../road-markings.js';
import {jinshanMerge} from '../jinshan-merge.js';

W.setData(data);
W.prepRoads();
const r=W.roads[188];
function model(compact){
  const boxes=[],poles=[],faces=[],road=new W.Buf(),batches={road};
  // Include another 11 m road before this ribbon. Use a known sloping
  // surface so each paint vertex can be checked against the asphalt.
  const grade=(x,z)=>26+.025*(x-725)+.04*(z+1332);
  road.v(0,2,0,0,1,0,-5.5,0,1,1,1);
  const n=compact?1:5;
  for(let d=0;d<=510;d+=3){
    const [x,z,u,v]=W.at(r,d);
    for(let i=0;i<=n;i++){
      const o=-5.5+11*i/n,X=x-v*o,Z=z+u*o;
      road.v(X,grade(X,Z),Z,0,1,0,o,d,1,1,1);
    }
  }
  jinshanMerge({...W,box:(...args)=>boxes.push(args),cyl:(...args)=>poles.push(args),
    sign:(...args)=>faces.push(args),buf:m=>batches[m]??=new W.Buf()},W.tunnel,compact);
  return {boxes,poles,faces,batches,grade};
}
const models=[model(false),model(true)];

test('the collector only decorates the registered ramp-to-Jinshan connection',()=>{
  jinshanMerge({roads:W.roads},null);
  jinshanMerge({roads:[]},W.tunnel);
  const roads=W.roads.slice();
  roads[291]={p:[[0,0]]};
  jinshanMerge({roads},W.tunnel);
  assert.equal(models[0].boxes.length,models[1].boxes.length);
});

test('two raised booms and a short divider leave a clear line on the tunnel exit heading',()=>{
  for(const {boxes,poles,batches} of models){
    assert.equal(boxes.filter(b=>b[5]===2.94).length,2);
    assert.equal(boxes.filter(b=>b[5]===.774).length,14);
    for(const [,x,y,z] of [...boxes,...poles]){
      assert.ok([x,y,z].every(Number.isFinite));
      const dx=x-725.5,dz=z+1331.9;
      const along=dx*Math.sin(.335)-dz*Math.cos(.335);
      if(along>=-1&&along<32)assert.ok(Math.abs(dx*Math.cos(.335)+dz*Math.sin(.335))>1.4);
    }
    assert.equal(batches.metal.nv,23*4*4);
  }
});

test('merge paint and yellow speed marks conform to both road mesh resolutions',()=>{
  const marks=laneMarks(r);
  assert.deepEqual(marks.filter(([a,b,l])=>a>=176&&a<=206&&l>0).map(([a])=>a),[176,206]);
  assert.deepEqual(marks.filter(([a,b,l])=>a>=176&&a<=206&&l<0).map(([a])=>a),[176,186,196,206]);
  for(const {batches,grade} of models){
    for(const b of [batches.paint,batches.white]){
      assert.ok(b.nv>75&&b.nv<2500);
      for(let i=0;i<b.nv;i++){
        const [x,y,z]=b.P.subarray(3*i,3*i+3);
        const offset=y-grade(x,z);
        assert.ok(offset>.008&&offset<.018);
        if(b===batches.white)assert.ok(b.C[4*i]>b.C[4*i+1]&&b.C[4*i+1]>b.C[4*i+2]);
      }
    }
  }
});

test('signs face the approach and both gantry panels sit above the carriageway',()=>{
  for(const {faces} of models){
    const labels=[],g={fillRect(){},beginPath(){},lineTo(){},arc(){},closePath(){},
      stroke(){},fill(){},scale(){},fillText:s=>labels.push(s)};
    assert.equal(faces.length,6);
    for(const [,x,y,z,yaw,w,h,{draw,pixelsPerMetre}] of faces){
      assert.ok(Math.cos(yaw)>.85);
      if(h>2)assert.ok(y-h*.5-W.ground(x,z)>5.15);
      draw(g,w*pixelsPerMetre,h*pixelsPerMetre);
    }
    for(const s of ['让','60','500 m','注意非机动车','请绕行'])assert.ok(labels.includes(s));
  }
});
