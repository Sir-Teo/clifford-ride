import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {academyEntrance} from '../academy-entrance.js';
import {academyLift} from '../academy-site.js';
import {schoolGatehouses} from '../landmarks.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {ground}=W;
const x=251.5,z=-154.45;
const mesh={},boxes=[],columns=[],posts=[];
academyEntrance({...W,box:(...v)=>boxes.push(v),cyl:(...v)=>columns.push(v),
  solid:(...v)=>posts.push(v),buf:m=>mesh[m]??=new W.Buf(),sign(){},ball(){}},schoolGatehouses);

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
