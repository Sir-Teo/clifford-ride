import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {shanBays,shanShade} from '../shan-parking.js';
import {paveShanBay} from '../shan-pavers.js';
import {shanWalks,shanSites} from '../shan-site.js';
import {shanLift} from '../shan-gardens.js';
import {parkingHeights} from '../parking-pose.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const inside=(x,z)=>W.inside(estate,x,z)&&W.inside(garden,x,z)&&(z<102||z>225);
const garden=W.pts(data.zones[4][3]);
const estate=W.pts(data.estate[0]),bays=shanBays(),blocks=new W.Buf(),rims=new W.Buf(),mats={};
const buf=k=>k==='shanPaver'?blocks:rims;
const rows=bays.filter(b=>paveShanBay(b,W.ground,buf,mats));
const w=168,h=288;

test('Only registered perpendicular pads get the shared grass lattice and white inserts',()=>{
  assert.equal(rows.length,132);
  assert.equal(bays.length-rows.length,14);
  assert.equal(blocks.nv,4*(132+18)); // 18 spaces share a centre seam.
  assert.equal(rims.nv,4*(132+2*30+6)); // Six end lips now follow two slabs.
  assert.equal(paveShanBay([...rows[0]],W.ground,buf,mats),false);
  assert.ok(data.bays.every(b=>!paveShanBay(b,W.ground,buf,mats)));
  const {width,height,data:rgba}=mats.shanPaver.map.image;
  assert.deepEqual([width,height,rgba.length],[w,h,w*h*4]);
  let white=0;
  for(let j=0;j<h;j++){
    assert.equal(rgba[4*w*j],rgba[4*(w*j+w-1)],'same marker on adjoining edges');
    if(rgba[4*w*j]>226)white++;
    assert.ok(rgba[4*(w*j+w/2)]<200);
  }
  assert.equal(white,16*4);
});

test('Both parking diagonals support the bicycle above the existing hill, inside the estate',()=>{
  const scene=new T.Scene(),X=[],Z=[];
  scene.add(new T.Mesh(blocks.geo(),mats.shanPaver));
  for(const [x,z,a] of rows){
    const s=Math.sin(a/100),c=Math.cos(a/100);
    for(const u of [-2.9,2.9])for(const v of [-1.75,1.75])
      assert.ok(inside(x/10+s*u+c*v,z/10+c*u-s*v));
    for(let j=-10;j<=10;j++)for(let k=-6;k<=6;k++){
      const u=.289*j,v=.29*k;
      X.push(x/10+s*u+c*v);Z.push(z/10+c*u-s*v);
    }
  }
  const y=parkingHeights(X,Z,scene,mats,W.ground);
  for(const [i,x] of X.entries()){
    const z=Z[i],d=y[i]-W.ground(x,z);
    assert.ok(d>.019&&d<.119,[x,z,d].join());
    assert.ok(Math.abs(d-shanLift(x,z,shanSites,W.ground))<.0001,[x,z,d].join());
  }
  assert.equal(shanLift(-1190,79,shanSites,W.ground),0);
});

test('The tree line stands on the verge and keeps both walks and vehicle pads clear',()=>{
  const plants=shanShade();
  assert.equal(plants.length,24);
  for(const {x,z,k,s,stretch,azimuth,c} of plants){
    assert.equal(k,0);
    assert.ok(stretch>1&&Number.isFinite(azimuth)&&c.length===3);
    for(const d of [-6.25*s,6.25*s])for(const e of [-6.25*s,6.25*s])assert.ok(inside(x+d,z+e));
    assert.ok(W.roadGap(x,z)>5);
    for(const [X,Z,S] of bays){
      const a=S/100,dx=x-X/10,dz=z-Z/10;
      const u=Math.abs(dx*Math.sin(a)+dz*Math.cos(a));
      const v=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));
      assert.ok(Math.hypot(Math.max(0,u-2.9),Math.max(0,v-1.75))>.69,[x,z].join());
    }
    for(const w of shanWalks)assert.ok(seg(x,z,...w.p)[0]>w.width/2+4);
    for(const s of shanSites){
      assert.ok(!W.inside(s.p,x,z));
      for(const [i,p] of s.p.entries())assert.ok(seg(x,z,p,s.p[(i+1)%s.p.length])[0]>.7);
    }
  }
});
