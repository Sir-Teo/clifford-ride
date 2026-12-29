import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {carLow} from '../models.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {kangyiArcLift,kangyiArcVerge} from '../kangyi-arc.js';
import {approachBays,approachCars,approachCut} from '../kangyi-approach.js';

W.setData(data);W.prepRoads();
const {ground}=W,a=approachCars();
const site=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
kangyiArcVerge(site);

test('617 and 618 have open parking shoulders outside their respective traffic lanes',()=>{
  const district=W.pts(data.zones[7][3]),cut=W.kerbCuts([]);
  assert.equal(a.length,7);
  for(const {x,z} of a){
    const r=W.roads[z>484?617:618];
    for(const u of [-1.14,1.14])for(const v of [-2.55,2.55]){
      assert.ok(kangyiArcLift(x+u,z+v)>.1);
      assert.ok(W.roadGap(x+u,z+v)>.39);
      assert.ok(W.inside(district,x+u,z+v));
    }
    for(const t of site)if(t.k<4){
      const d=Math.hypot(Math.max(0,Math.abs(t.x-x)-1.14),Math.max(0,Math.abs(t.z-z)-2.55));
      assert.ok(d>(t.k===2?t.s:.53),[x,z,t.x,t.z,t.s,d].join());
    }
    const lip=z>484?491.25:476.51;
    assert.ok(approachCut(r.i,x,lip)&&cut(x,lip,r,-.05));
    assert.ok(!approachCut(r.i,x,z>484?486.7:481.1));
  }
  for(const t of site)if(t.k<4&&t.x>=-293&&t.x< -269&&t.z>469&&t.z<498)
    assert.equal(kangyiArcLift(t.x,t.z),0);
  for(const z of [478.8,483.8,489])for(let x=-296;x<=-265;x++)
    assert.equal(kangyiArcLift(x,z),0);
});

test('the paved bays stay inside the geometry budget and all tyres meet the sloping slabs',()=>{
  const scene=new T.Scene(),B=new W.Buf(),kerb=new T.MeshBasicMaterial();
  approachBays({...W,buf:k=>{assert.equal(k,'kerb');return B}});
  assert.ok(B.ni/3<=170);
  scene.add(new T.Mesh(B.geo(),kerb));
  const m=new Float32Array(16*a.length);
  a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,ground(x,z),z).toArray(m,i*16));
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,{kerb},ground);
  const tyres=[];
  for(let i=0;i<a.length;i++){
    const mat=new T.Matrix4().fromArray(m,16*i);
    for(const x of [-.82,.82])for(const z of [-1.35,1.35])tyres.push(new T.Vector3(x,0,z).applyMatrix4(mat));
  }
  const H=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,{kerb},ground);
  for(const [i,p] of tyres.entries()){
    assert.ok(Math.abs(p.y-H[i])<.006,[p.y,H[i]].join());
    assert.ok(Math.abs(H[i]-ground(p.x,p.z)-.105)<.009);
  }
});
