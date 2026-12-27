import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import tops from '../data/compact.json' with {type:'json'};
import {laundryLook,laundryFront} from '../laundry-view.js';

W.setData(data);
W.prepRoads();
const V=(...args)=>new T.Vector3(...args);
const items=[],boxes=[],bars=[],mesh=new W.Buf();
laundryFront({tops,items,V,lin:W.lin,buf:()=>mesh,
  box:(...a)=>boxes.push(a),beam:(...a)=>bars.push(a)});

test('the roof and four visible condenser positions follow the portrait reference',()=>{
  assert.equal(laundryLook('#lakeview',W.ground),undefined);
  const {x,z,d,p,yaw,focus,fov}=laundryLook('#laundry',W.ground);
  const c=new T.PerspectiveCamera(fov,.75,.1,9000),y=W.ground(x,z)+focus;
  c.position.set(x+d*Math.cos(p)*Math.sin(yaw),y+d*Math.sin(p),z+d*Math.cos(p)*Math.cos(yaw));
  c.lookAt(x,y,z);c.updateMatrixWorld();
  assert.ok(!tops.some(t=>W.inside(t.p,c.position.x,c.position.z)));
  const project=([,x,y,z,,h,d])=>{
    const v=V(x,y+h/2,z+d/2).project(c);
    assert.ok(v.z>0&&v.z<1);
    return [(1+v.x)*480,(1-v.y)*640];
  };
  const condensers=boxes.filter(b=>b[4]===.827).map(project);
  assert.equal(condensers.length,5);
  for(const [u,v] of [[171,716],[428,728],[603,717],[168,855]])
    assert.ok(condensers.some(([X,Y])=>Math.abs(X-u)<51&&Math.abs(Y-v)<35));
  const [,top]=project(boxes.find(b=>b[4]===23.31));
  assert.ok(Math.abs(top-641)<10);
});

test('eleven hanging shirts have solid folds and separate hooks on two rods',()=>{
  const hooks=bars.filter(([,a,b,w])=>w===.014&&a.distanceTo(b)<.12);
  assert.equal(hooks.length,11);
  assert.equal(new Set(hooks.map(([,a])=>a.y)).size,2);
  assert.ok(mesh.nv>4000&&mesh.nv<5500);
  for(const [,a,b] of bars)assert.ok(a.distanceTo(b)>.01);
  for(const [,x,y,z,w,h,d] of boxes)
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0&&y>35);
  for(let k=0;k<mesh.nv;k++){
    const i=3*k,j=4*k;
    assert.ok(Math.hypot(mesh.N[j],mesh.N[j+1],mesh.N[j+2])>125);
    assert.ok(Number.isFinite(mesh.P[i]+mesh.P[i+1]+mesh.P[i+2]));
  }
});

test('the courtyard trees stay clear of mapped lanes and other buildings',()=>{
  assert.equal(items.length,5);
  for(const {x,z} of items){
    assert.ok(W.roadGap(x,z)>1);
    assert.ok(!tops.some(t=>W.inside(t.p,x,z)));
  }
  // No geometry should attach to a partially matched or altered row.
  laundryFront({tops:tops.filter(t=>t.p[0][0]!==-33.8)});
});
