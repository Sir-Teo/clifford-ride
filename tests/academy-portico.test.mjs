import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {academyEntrance} from '../academy-entrance.js';
import {academyLift} from '../academy-site.js';
import {schoolGatehouses} from '../landmarks.js';
import {parkingHeights} from '../parking-pose.js';
import {Mesh,Raycaster,Vector3} from '../lib/three.module.min.js';

W.setData(data);
W.prepRoads();
const {ground}=W;
const x=251.5,z=-154.45;
const mesh={},boxes=[],columns=[],posts=[],signs=[];
academyEntrance({...W,box:(...v)=>boxes.push(v),cyl:(...v)=>columns.push(v),
  solid:(...v)=>posts.push(v),buf:m=>mesh[m]??=new W.Buf(),sign:(...v)=>signs.push(v),ball(){}},schoolGatehouses);

test('the two bands of the gate gable meet at the peak and shade both faces',()=>{
  const {P,C,N,nv}=mesh.white,h=ground(x,z)+.39;
  let panels=0,seams=0;
  for(let i=0;i<nv;i+=4){
    const points=Array.from({length:4},(_,j)=>new Vector3().fromArray(P,(i+j)*3));
    if(!points.some(p=>p.y>h+10&&Math.abs(p.z-z)<.001))continue;
    panels++;
    const [a,b,c]=points,n=new Vector3().fromArray(N,i*4);
    assert.ok(b.clone().sub(a).cross(c.clone().sub(a)).dot(n)>0);
    if(Math.abs(Math.abs(a.x-x)-1.605)<.001&&n.x){
      assert.ok(C[i*4]>C[(i+2)*4]);
      seams++;
    }
  }
  assert.equal(seams,8);
  assert.equal(panels,24);
});

test('the crest rises above the lettering and both slopes meet over the open triangle',()=>{
  const h=ground(x,z)+.39;
  const gable=new Mesh(mesh.white.geo());
  const hit=(a,b,d)=>new Raycaster(new Vector3(a,b,d),new Vector3(a<x?1:-1,0,0),0,5)
    .intersectObject(gable)[0]?.point.x;
  for(const s of [-1,1]){
    const [cn,en,crest]=signs.filter(q=>q[4]===s*Math.PI/2&&q[5]>1);
    assert.ok(cn[3]*s>crest[3]*s&&en[3]*s<crest[3]*s);
    assert.equal(crest[3],z);
    assert.ok(crest[2]+crest[6]/2>cn[2]+cn[6]/2+.65);
    for(const u of [-.01,0,.01]){
      assert.equal(hit(x+4*s,h+10.99,z+u),undefined);
      for(const [y,w] of [[11.08,3.21],[11.91,3.59],[12.12,3.94]])
        assert.ok(Math.abs(hit(x+4*s,h+y,z+u)-x-s*w/2)<.001);
    }
  }
  // The centre downlight fits immediately below the street-side ledge.
  const lamp=new Raycaster(new Vector3(x-1.811,h+4.6,z),new Vector3(0,1,0),0,.6);
  assert.ok(Math.abs(lamp.intersectObject(gable)[0].point.y-h-4.964)<.001);
  gable.geometry.dispose();gable.material.dispose();
});

test('paired shafts carry the school name across the central bays',()=>{
  // New Express photo at its published width of 550 pixels. Approximate
  // the scale using the 459 pixel span of the outer 40.66 m cornice.
  for(const [side,px] of [[-1,[232,185,138]],[1,[321,369,415]]]){
    for(const centre of px){
      const pair=columns.filter(([m,X,,Z,r,h])=>m==='white'&&h>4&&
        Math.abs(X-x)<1.5&&Math.abs(277+(Z-z)*459/40.66-centre)<4);
      assert.equal(pair.length,2);
      assert.ok((pair[0][1]-x)*(pair[1][1]-x)<0);
      for(const [,X,y,Z,r,h] of pair){
        assert.ok(y<=ground(X,Z)&&side*(Z-z)>3.8);
        assert.ok(boxes.some(([m,u,v,w,b,H])=>m==='white'&&u===X&&w===Z&&b>=2*r&&
          v<y+h&&v+H>y+h));
        assert.ok(posts.some(([u,v,w])=>u===X&&v===Z&&w>=2*r));
      }
    }
  }
});

test('the folded gate opens toward the palms with a clear passage on either side of the centre line',()=>{
  for(const s of [-1,1]){
    const leaf=posts.find(([X,Z,w,d])=>Math.abs(X-252)<1&&w>3.5&&d<.1&&s*(Z-z)>3.6&&s*(Z-z)<3.9);
    assert.ok(leaf);
    const [cx,cz,w]=leaf;
    assert.ok(cx-w/2<250.5&&cx+w/2>254.1);
    const frame=mesh.metal;
    let braces=0;
    for(let i=0;i<frame.nv;i++){
      const [X,y,Z]=frame.P.subarray(i*3,i*3+3);
      if(Math.abs(Z-cz)<.034&&Math.abs(X-cx)<w/2){
        assert.ok(y-ground(X,Z)>1.8);
        braces++;
      }
    }
    assert.ok(braces>100);
    for(let X=250.9;X<255.2;X+=.1)for(const [u,v,b,d] of posts)
      assert.ok(Math.abs(u-X)>b/2+.37||Math.abs(v-z-s*3.1)>d/2+.37);
  }
});

test('walking height follows the expanded tiled threshold while the grass-block walk remains narrow',()=>{
  const X=[],Z=[];
  for(let u=250.49;u<254.15;u+=.13)for(let v=-3.56;v<=3.56;v+=.13){
    X.push(u);Z.push(z+v);
  }
  const pave={},scene={children:[{isMesh:true,material:pave,geometry:mesh.pave.geo()}]};
  const Y=parkingHeights(X,Z,scene,{pave},ground);
  for(let i=0;i<X.length;i++){
    const y=ground(X[i],Z[i]),rise=academyLift(X[i],Z[i],ground);
    assert.ok(rise>.1&&Math.abs(Y[i]-y-rise)<.006);
  }
  for(const s of [-1,1]){
    assert.equal(academyLift(249.4,z+2.19*s,ground),0);
    assert.equal(academyLift(252.4,z+4.16*s,ground),0);
  }
});

test('fixed pickets stop above the sill and leave the paired frame joints clear',()=>{
  const face=x-1.13;
  const sills=boxes.filter(([m,X,,,w,h])=>m==='white'&&X===face&&w===.286&&h===.046);
  assert.equal(sills.length,10);
  for(const [,,y,Z,,H,d] of sills){
    const frame=boxes.filter(([m,X,,v])=>m==='metal'&&X===face&&Math.abs(v-Z)<d/2);
    const rails=frame.filter(p=>Math.abs(p[6]-d)<1e-6).sort((a,b)=>a[2]-b[2]);
    assert.equal(rails.length,4);
    const [base,thin]=rails;
    assert.ok(base[2]>y+H+.1&&thin[5]<base[5]/2);
    const pickets=frame.filter(p=>p[4]===.032);
    assert.ok(pickets.length&&pickets.every(p=>p[2]===base[2]));
    if(d>3){
      assert.equal(frame.filter(p=>p[4]===.089).length,2);
      assert.ok(pickets.every(p=>Math.abs(p[3]-Z)>.1));
    }
  }
});
