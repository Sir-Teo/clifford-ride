import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import tops from '../data/compact.json' with {type:'json'};
import {yihuPlan} from '../lake-towers.js';
import {lakeLook,lakePromenade,compactCrowns} from '../lake-view.js';
import {pierTop,pierStation} from '../lake-pier.js';
import {sailMasts} from '../lake-lighting.js';
import {lawnTrees} from '../lake-planting.js';
import {bankFloor,lakePaving} from '../lake-walk.js';
import {reflectionBlocks} from '../lake-reflection.js';

W.setData(data);
W.prepRoads();
const [height,ring]=data.water.find(w=>w[3]==='祈福湖'),level=height/100;
const towers=tops.filter(t=>t.floors===30&&t.st===2&&t.p[0][1]>680&&t.p[0][1]<930&&
  t.p[0][0]>100&&t.p[0][0]<750);

test('the west lawn camera aligns the gold panels and both shelters in the portrait photograph',()=>{
  const {x,z,d,p,yaw,focus,fov,bankRoll}=lakeLook('#lakeview',W.ground);
  const c=new T.PerspectiveCamera(fov,.75,.1,9000),y=W.ground(x,z)+focus;
  c.position.set(x+d*Math.cos(p)*Math.sin(yaw),y+d*Math.sin(p),z+d*Math.cos(p)*Math.cos(yaw));
  c.lookAt(x,y,z);c.rotateZ(bankRoll);c.updateMatrixWorld();
  assert.ok(!W.inside(W.pts(ring),c.position.x,c.position.z));
  const check=(point,u,v,dx,dy)=>{
    const projected=new T.Vector3(...point).project(c);
    assert.ok(projected.z>0&&projected.z<1);
    assert.ok(Math.abs((1+projected.x)*540-u)<dx);
    assert.ok(Math.abs((1-projected.y)*720-v)<dy);
  };
  for(const [n,u,v] of [[13,365,652],[12,485,665],[11,580,632],[10,654,599],[9,768,569],[8,918,480]]){
    const t=towers.find(b=>b.name===n+'座');
    check(yihuPlan(t.p).P([0,27.58],t.top-4.5),u,v,28,36);
  }
  check([562,22,795],402,895,17,23);
  for(const [i,[x,z,h]] of sailMasts.entries()){
    check([x,level+h,z],i===0?828:873,i===0?873:883,17,23);
  }
});

test('compact crowns and the reflected skyline follow all fourteen tower footprints',()=>{
  const blocks=reflectionBlocks(tops,level);
  assert.equal(blocks.length,14);
  const panels=[];
  compactCrowns({tops,buildings:data.buildings,box:(...a)=>{
    if(a[7]==='#b58a48')panels.push(a);
  }});
  assert.equal(panels.length,14);
  for(const [i,b] of blocks.entries()){
    assert.ok(W.inside(towers[i].p,b.x,b.y));
    assert.ok(b.z>17&&b.z<26);
    assert.ok(Math.abs(b.w+level-towers[i].top-3)<.001);
    assert.ok(Math.hypot(panels[i][1]-b.x,panels[i][3]-b.y)<19);
  }
});

test('both sails, the twelve arches and the west hedge have finite geometry clear of the roads',()=>{
  const boxes=[],items=[],meshes={};
  const site={ground:W.ground,mats:{},items,box:(...a)=>boxes.push(a),cyl(){},solid(){},
    beam(){},V:(...p)=>new T.Vector3(...p),buf:m=>meshes[m]??=new W.Buf()};
  lakePromenade(site,level);
  const {P,nv}=meshes.white;
  let sections=0;
  for(let i=0;i<nv;i+=8){
    if(P[i*3]<550)continue;
    if(sections%17){
      const a=new T.Vector3().fromArray(P,i*3),b=new T.Vector3().fromArray(P,(i-8)*3);
      assert.ok(a.distanceTo(b)>.1&&a.distanceTo(b)<.9);
    }
    sections++;
  }
  assert.equal(sections,12*17);
  const cloth=meshes.lakeCloth.geo();
  assert.ok(cloth.boundingBox.min.y>level+3&&cloth.boundingBox.max.y<level+8);
  for(const [,x,y,z,w,h,d] of boxes)assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y)&&W.roadGap(x,z)>1);
  for(const {x,z,k} of items){
    assert.ok(!W.inside(W.pts(ring),x,z)&&W.roadGap(x,z)>1);
    if(k!==0)continue;
    for(const [u,v,w,h] of [[329,820,4.5,4.75],[437.5,819.5,4,4],[588,790,7,6.5]])
      assert.ok(Math.abs(x-u)>=w||Math.abs(z-v)>=h);
  }
});

test('the two arcades share warm recessed fittings and the sails transmit light',()=>{
  const mats={white:new T.MeshStandardMaterial({vertexColors:true}),
    plain:new T.MeshStandardMaterial({vertexColors:true})};
  const night=[],lights=[],mesh={};
  const site={ground:W.ground,mats,night,items:[],box(){},solid(){},beam(){},
    cyl:(m,x,y,z)=>{if(m==='lakeDownlight')lights.push([x,y,z])},
    V:(...p)=>new T.Vector3(...p),buf:m=>mesh[m]??=new W.Buf()};
  lakePromenade(site,level);
  assert.equal(lights.filter(([x])=>x<300).length,8);
  const east=lights.filter(([x])=>x>500);
  assert.equal(east.length,14);
  assert.equal(east.filter(([,y])=>Math.abs(y-level-pierTop-5.012)<1e-6).length,12);
  for(const v of [-2.7,2.7]){
    assert.ok(east.some(([x,y,z])=>{
      const [s,t]=pierStation(x,z);
      return Math.hypot(s+7.825-v,t+.8,y-level-pierTop-3.81)<1e-6;
    }));
  }
  for(const [a,b] of sailMasts)
    assert.equal(lights.filter(([x,,z])=>x===a&&z===b).length,1);
  assert.equal(night.length,4);
  for(const [m,k] of night){
    assert.notEqual(m,mats.white);
    assert.notEqual(m,mats.plain);
    assert.equal(m.emissiveIntensity,0);
    assert.ok(k>0);
  }
  const cloth=mesh.lakeCloth;
  let min=65535,max=0;
  for(let i=0;i<cloth.nv;i++){
    min=Math.min(min,cloth.C[i*4+3]);
    max=Math.max(max,cloth.C[i*4+3]);
  }
  assert.ok(max>min&&max>5000);
});

test('the two photo trees are grounded outside the cycle path and leave the landing in view',()=>{
  const tree=new W.Buf(),trunks=[],mats={white:{}};
  lawnTrees({mats,ground:W.ground,solid:(x,z)=>trunks.push([x,z]),
    V:(...p)=>new T.Vector3(...p),buf:()=>tree},level);
  assert.equal(mats.lakeLeaves,mats.white);
  assert.equal(trunks.length,2);
  assert.ok(tree.nv<65536&&tree.nv>0);
  assert.ok(tree.I.subarray(0,tree.ni).every(i=>i<tree.nv));
  const {x,z,d,p,yaw,focus,fov,bankRoll}=lakeLook('#lakeview',W.ground);
  const c=new T.PerspectiveCamera(fov,959/1280,.1,9000),y=W.ground(x,z)+focus;
  c.position.set(x+d*Math.cos(p)*Math.sin(yaw),y+d*Math.sin(p),z+d*Math.cos(p)*Math.cos(yaw));
  c.lookAt(x,y,z);c.rotateZ(bankRoll);c.updateMatrixWorld();
  assert.ok(!lakePaving(c.position.x,c.position.z));
  for(const [X,Z] of trunks){
    assert.ok(!lakePaving(X,Z)&&!W.inside(W.pts(ring),X,Z));
    const foot=bankFloor(X,Z,W.ground,level);
    const q=new T.Vector3(X,foot,Z).project(c);
    if(Z>740){
      // Pixel positions of the sapling and low fork in the 959×1280 original.
      assert.ok(Math.abs(479.5*(1+q.x)-912)<14&&Math.abs(640*(1-q.y)-1044)<43);
    }else assert.ok(q.x< -1);
  }
  let left=0,right=0;
  for(let i=0;i<tree.nv;i++){
    const q=new T.Vector3().fromArray(tree.P,i*3).project(c);
    const px=(1+q.x)*479.5,py=(1-q.y)*640;
    if(py>0&&py<1280){
      if(py>740&&py<830)assert.ok(px<320||px>756,px+','+py);
      if(px>0&&px<260)left++;
      if(px<959&&px>818)right++;
    }
  }
  assert.ok(left>5000&&right>1000);
});
