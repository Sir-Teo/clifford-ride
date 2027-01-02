import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {academyEntrance} from '../academy-entrance.js';
import {academyLift} from '../academy-site.js';
import {gate,piers,gateLanding} from '../academy-entrance-plan.js';
import {schoolGatehouses} from '../landmarks.js';
import {parkingHeights} from '../parking-pose.js';
import {Mesh,Raycaster,Vector3} from '../lib/three.module.min.js';

W.setData(data);
W.prepRoads();
const {ground}=W;
const {x,z,k}=gate,foot=ground(x,z),level=h=>foot+k*(h+.39);
const mesh={},boxes=[],columns=[],posts=[],signs=[];
academyEntrance({...W,box:(...v)=>boxes.push(v),cyl:(...v)=>columns.push(v),
  solid:(...v)=>posts.push(v),buf:m=>mesh[m]??=new W.Buf(),sign:(...v)=>signs.push(v),ball(){},beam(){},V:(...p)=>p},schoolGatehouses);

const close=(a,b,e=.002)=>Math.abs(a-b)<e;

test('the two bands of the gate gable meet at the peak and shade both faces',()=>{
  const {P,C,N,nv}=mesh.white;
  let panels=0,seams=0;
  for(let i=0;i<nv;i+=4){
    const points=Array.from({length:4},(_,j)=>new Vector3().fromArray(P,(i+j)*3));
    if(!points.some(p=>p.y>level(10)&&Math.abs(p.z-z)<.001))continue;
    panels++;
    const [a,b,c]=points,n=new Vector3().fromArray(N,i*4);
    assert.ok(b.clone().sub(a).cross(c.clone().sub(a)).dot(n)>0);
    if(close(Math.abs(a.x-x),1.605*k)&&n.x){
      assert.ok(C[i*4]>C[(i+2)*4]);
      seams++;
    }
  }
  assert.equal(seams,8);
  assert.equal(panels,24);
});

test('the crest rises above the lettering and both slopes meet over the open triangle',()=>{
  const gable=new Mesh(mesh.white.geo());
  const hit=(a,b,d)=>new Raycaster(new Vector3(a,b,d),new Vector3(a<x?1:-1,0,0),0,5)
    .intersectObject(gable)[0]?.point.x;
  for(const s of [-1,1]){
    const [cn,en,crest]=signs.filter(q=>q[4]===s*Math.PI/2&&q[5]>1);
    assert.ok(cn[3]*s>crest[3]*s&&en[3]*s<crest[3]*s);
    assert.equal(crest[3],z);
    assert.ok(crest[2]+crest[6]/2>cn[2]+cn[6]/2+.5);
    // Read at three stops, both names fill 7 m on each side of the centre.
    for(const q of [cn,en])assert.ok(Math.abs(q[3]-z)+q[5]/2>6.9&&Math.abs(q[3]-z)+q[5]/2<7.5);
    for(const u of [-.01,0,.01]){
      assert.equal(hit(x+4*s,level(10.99),z+u),undefined);
      for(const [y,w] of [[11.08,3.21],[11.91,3.59],[12.12,3.94]])
        assert.ok(close(hit(x+4*s,level(y),z+u),x+s*w*k/2));
    }
  }
  // The centre downlight fits immediately below the street-side ledge.
  const lamp=new Raycaster(new Vector3(x-1.811*k,level(4.6),z),new Vector3(0,1,0),0,.6);
  assert.ok(close(lamp.intersectObject(gable)[0].point.y,level(4.964)));
  gable.geometry.dispose();gable.material.dispose();
});

test('paired shafts carry the school name and four more stand under each end',()=>{
  // New Express photo of May 2026, 550 pixels wide. The outer cornice
  // spans 446 pixels there and 36.3 m in the street view circles.
  const px=[45.5,92.5,138.5,160.5,169,177,204,214.5];
  const shafts=columns.filter(([m,X,,,r,h])=>m==='white'&&h>3.6&&Math.abs(X-x)<1.6);
  assert.equal(shafts.length,32);
  for(const side of [-1,1])for(const p of px){
    const pair=shafts.filter(([,,,Z])=>Math.abs(side*(Z-z)*446/36.3-p)<4.5);
    assert.equal(pair.length,2,[side,p]+'');
    assert.ok((pair[0][1]-x)*(pair[1][1]-x)<0);
    for(const [,X,y,Z,r,h] of pair){
      assert.ok(y<=ground(X,Z)&&side*(Z-z)>3.5);
      assert.ok(boxes.some(([m,u,v,w,b,H])=>m==='white'&&u===X&&w===Z&&b>=2*r&&v<y+h&&v+H>y+h));
      assert.ok(posts.some(([u,v,w])=>u===X&&v===Z&&w>=2*r-1e-9));
    }
  }
});

test('the folded gate opens toward the palms with a clear passage on either side of the centre line',()=>{
  for(const s of [-1,1]){
    const leaf=posts.find(([X,Z,w,d])=>Math.abs(X-259)<1&&w>3&&d<.1&&s*(Z-z)>3.2&&s*(Z-z)<3.5);
    assert.ok(leaf);
    const [cx,cz,w]=leaf;
    assert.ok(cx-w/2<257.5&&cx+w/2>260.7);
    const frame=mesh.metal;
    let braces=0;
    for(let i=0;i<frame.nv;i++){
      const [X,y,Z]=frame.P.subarray(i*3,i*3+3);
      if(Math.abs(Z-cz)<.034&&Math.abs(X-cx)<w/2){
        assert.ok(y-ground(X,Z)>1.6);
        braces++;
      }
    }
    assert.ok(braces>100);
    for(let X=256.9;X<262;X+=.1)for(const [u,v,b,d] of posts)
      assert.ok(Math.abs(u-X)>b/2+.37||Math.abs(v-z-s*2.7)>d/2+.37);
  }
});

test('walking height follows the expanded tiled threshold while the grass-block walk remains narrow',()=>{
  const X=[],Z=[],{x:a,end:b,half}=gateLanding;
  for(let u=a+.01;u<b;u+=.13)for(let v=-half+.3;v<=half-.3;v+=.13){
    X.push(u);Z.push(z+v);
  }
  const pave={},scene={children:[{isMesh:true,material:pave,geometry:mesh.pave.geo()}]};
  const Y=parkingHeights(X,Z,scene,{pave},ground);
  for(let i=0;i<X.length;i++){
    const y=ground(X[i],Z[i]),rise=academyLift(X[i],Z[i],ground);
    assert.ok(rise>.1&&Math.abs(Y[i]-y-rise)<.012);
  }
  for(const s of [-1,1]){
    assert.equal(academyLift(255,z+2.19*s,ground),0);
    assert.equal(academyLift(258.4,z+3.75*s,ground),0);
  }
});

test('fixed pickets stop above the sill and leave the paired frame joints clear',()=>{
  const sills=boxes.filter(([m,,,,w,h])=>m==='white'&&close(w,.286*k)&&close(h,.046*k));
  // Six panels on each side. The one between the two fronts is a step.
  assert.equal(sills.length,12);
  for(const [,X,y,Z,,H,d] of sills){
    const frame=boxes.filter(([m,u,,v])=>m==='metal'&&close(u,X)&&Math.abs(v-Z)<d/2);
    const rails=frame.filter(p=>close(p[6],d,1e-6)).sort((a,b)=>a[2]-b[2]);
    assert.equal(rails.length,4);
    const [base,thin]=rails;
    assert.ok(base[2]>y+H+.09&&thin[5]<base[5]/2);
    const pickets=frame.filter(p=>close(p[4],.032*k,1e-6));
    assert.ok(pickets.every(p=>close(p[2],base[2],1e-6)));
    if(d>3){
      assert.ok(pickets.length);
      assert.equal(frame.filter(p=>close(p[4],.089*k,1e-6)).length,2);
      assert.ok(pickets.every(p=>Math.abs(p[3]-Z)>.09));
    }
  }
});
