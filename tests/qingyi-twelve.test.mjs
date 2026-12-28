import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import all from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {qingyiSite} from '../qingyi-site.js';
import {compactQingyi,qingyiDoorDetail} from '../qingyi-fronts.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {atTwelve} from '../qingyi-twelve.js';

W.setData(data);
W.prepRoads();
const zones=[data.estate[0],data.zones[6][3]].map(W.pts);
const p=W.pts(data.buildings[413][4]);
const roof=all.find(r=>r.p.join()===p.join());

function site(){
  const mesh={},boxes=[],text=[];
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText:s=>text.push(s)};
  return {...W,mesh,boxes,text,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
}
const compact=site();
compactQingyi(compact,[roof]);
const [t]=compact.tops,plans=qingluPlan(p,t);

test('only the mapped west recess and south entrance of 七街12栋 get this fit',()=>{
  const selected=data.buildings.flatMap((b,i)=>atTwelve(W.pts(b[4]),qingyiSite(b,W.roads))?[i]:[]);
  assert.deepEqual(selected,[413]);
  assert.equal(atTwelve(p.with(15,[-302.5,-340.8]),t.qingyi),false);
  assert.equal(atTwelve(p,{...t.qingyi,address:'七街16栋'}),false);
  assert.equal(compact.tops.length,1);
  assert.deepEqual(t.p,p);
  assert.equal(t.top,roof.top);
  assert.deepEqual(compact.text,['祈福青怡七街','12']);
  assert.deepEqual(plans[0].cells,['solid','balcony','stair','balcony','solid']);
  for(const w of plans.slice(11))assert.ok(w.cells.every(c=>c==='solid'));
  assert.ok(zones.every(r=>p.every(a=>W.inside(r,...a))));
});

test('broad end walls stay clear and the paired returns hold the shelves in the cut',()=>{
  const side=site(),units=[];
  for(const i of [0,11,12,13,14,15]){
    const fits=[];
    qingluTrim(plans[i],{a:p[i],b:p[(i+1)%16],top:t.top-1,hi:t.lo,par:1,
      trim:[1,1,1],tint:[1,1,1],bi:413,cx:0,cz:0,Q:side.buf('plain'),buf:side.buf,rng:W.rng,fits});
    units.push(fits.length);
    for(const [kind,x,y,z] of fits){
      assert.equal(kind,3);
      assert.ok(y<t.top-1&&y>t.lo);
      if(i===0)assert.ok(Math.abs(Math.abs(x+292.5)-7.748)<.002);
      else assert.ok(x> -301.7&&x< -301.38&&z> -346.8&&z< -340.6);
    }
  }
  assert.deepEqual(units,[7,0,3,0,4,0]);
  assert.ok(side.mesh.cloth.nv>0);
  assert.equal(side.mesh.white.nv,8*4); // two blue lengths, four folds each
  assert.equal(side.mesh.flowerRail.nv,2*4*7*4);
  for(const {P,nv} of Object.values(side.mesh))for(let j=0;j<nv*3;j+=3){
    const [x,y,z]=P.subarray(j,j+3);
    assert.ok(zones.every(r=>W.inside(r,x,z)));
    assert.ok(x> -303.19&&z< -335.28&&y<=t.top+.001,[x,y,z]);
  }
});

test('both renderers retain the original doorway, with inward fans and four tilted stair lights',()=>{
  const detail=site();
  qingyiDoorDetail(detail,[t]);
  assert.equal(detail.walls.length,0);
  assert.equal(detail.tops.length,0);
  assert.equal(detail.fits.length,8);
  assert.deepEqual(compact.fits.slice(-8),detail.fits);
  for(const [kind,x,y,z,angle] of detail.fits){
    assert.equal(kind,3);
    assert.ok(Math.abs(Math.abs(x+292.5)-5.775)<.01);
    assert.ok(z> -336.4&&z< -336.2);
    assert.ok((x+292.5)*Math.sin(angle)< -5.7);
  }
  assert.equal(detail.mesh.dquPane.nv,20*4);
  const vents=detail.mesh.white;
  assert.equal(vents.nv,4*4);
  for(let j=0;j<vents.nv*3;j+=12){
    assert.ok(Math.abs(vents.P[j+2]-vents.P[j+11]-.405)<.001);
    assert.ok(vents.P[j+1]>t.lo+5);
  }
  assert.ok(detail.boxes.some(([,x,y,z,w])=>w===3.816&&Math.abs(x+292.5)<.01&&y>t.walkup.y+2.95));
  for(const [,x,y,z,w,h,d] of detail.boxes){
    assert.ok(zones.every(r=>W.inside(r,x,z)));
    if(Math.abs(x+292.5)<.96&&z+d/2> -336.33)assert.ok(y>t.walkup.y+2.4);
  }
});
