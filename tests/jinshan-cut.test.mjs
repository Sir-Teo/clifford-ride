import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {jinshanCut} from '../jinshan-cut.js';
import {jinshanBores} from '../jinshan-bores.js';
import {cutRamps} from '../hongfu-cut.js';

W.setData(data);W.prepRoads();
const route=W.tunnel,cut=route.motorway;

test('the expressway openings remove the surface above both carriageways only',()=>{
  assert.equal(jinshanCut({roads:[]}),undefined);
  const g=W.terrainGeometry(W.terr,W.box);
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  const probe=(s,o)=>{
    const q=cut.section(s);
    ray.ray.origin.set(q.x-q.v*o,90,q.z+q.u*o);
    return ray.intersectObject(mesh)[0]?.point.y;
  };
  const stations=[10,67,125,234];
  const verge=stations.map(s=>probe(s,-16));
  for(const s of stations)for(const o of [-8,8])assert.ok(Number.isFinite(probe(s,o)));
  cutRamps(g,route);
  for(const [i,s] of stations.entries()){
    for(const o of [-8,8])assert.equal(probe(s,o),undefined,'opening at '+s);
    assert.ok(Math.abs(verge[i]-probe(s,-16))<.001);
  }
});

test('both graphics modes build the expressway walls clear of the exit lane',()=>{
  for(const compact of [true,false]){
    const buffers={},walls=[];
    jinshanBores({...W,walls,box:()=>{},mats:{road:{map:null}},
      buf:m=>buffers[m]??=new W.Buf()},cut,compact);
    assert.ok(buffers.expressBed.ni>0&&buffers.boreLight.ni>0);
    for(const b of Object.values(buffers))assert.ok(b.P.subarray(0,3*b.nv).every(Number.isFinite));
    assert.ok(walls.length>2*cut.spans.length);
    for(let s=route.exit;s<route.length;s++){
      const p=route.sample(s);
      for(const [x,z,X,Z] of walls){
        const u=X-x,v=Z-z;
        const t=Math.max(0,Math.min(1,((p.x-x)*u+(p.z-z)*v)/(u*u+v*v)));
        assert.ok(Math.hypot(x+u*t-p.x,z+v*t-p.z)>4);
      }
    }
  }
});

test('the full six metre width of the Jinshan joint meets road grade',()=>{
  const q=route.sample(route.length);
  for(let o=-3;o<=3;o+=.25){
    const level=W.ground(q.x-o*q.v,q.z+o*q.u)+.164;
    assert.ok(Math.abs(level-q.y)<.025,'step at offset '+o);
  }
});
