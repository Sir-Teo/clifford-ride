import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {qingyiSite} from '../qingyi-site.js';
import {compactQingyi} from '../qingyi-fronts.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {sevenEnd} from '../qingyi-seven-end.js';

W.setData(data);
W.prepRoads();
const bi=424,estate=W.pts(data.estate[0]),district=W.pts(data.zones[6][3]);
const b=data.buildings[bi],p=W.pts(b[4]),qingyi=qingyiSite(b,W.roads);
const mesh={},context={setTransform(){},fillRect(){},strokeRect(){},fillText(){}};
const s={...W,tops:[],walls:[],fits:[],mats:{},night:[],
  cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
  buf:m=>mesh[m]??=new W.Buf(),box(){}};
compactQingyi(s,roofs.filter(t=>t.p[0][0]===p[0][0]&&t.p[0][1]===p[0][1]));
const t=s.tops.find(t=>t.bi===bi);
const plan=qingluPlan(p,{qingyi,walkup:t.walkup});

test('only the nine east faces of 七街1栋 use the avenue survey',()=>{
  assert.ok(sevenEnd(p,qingyi)&&sevenEnd(t.p,t.qingyi));
  assert.equal(sevenEnd(p,{...qingyi,address:'七街2栋'}),false);
  for(const [i,[x,z]] of p.entries()){
    assert.equal(sevenEnd(p.with(i,[x,z+.1]),qingyi),false);
    assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z));
    assert.equal(plan[i].seven,i>=11);
    if(i>=11)assert.ok(plan[i].cells.every(c=>c==='solid'));
  }
  assert.equal(t.walkup.edge,0);
  assert.equal(plan[0].cells.filter(c=>c==='stair').length,1);
});

test('paired service windows, projecting shelves and racks fit inside the recess on both profiles',()=>{
  const parts={},buf=k=>parts[k]??=new W.Buf(),fits=[],lights=[],units=[];
  for(let i=11;i<20;i++){
    const a=p[i],b=p[(i+1)%20],start=fits.length;
    qingluTrim(plan[i],{a,b,bi,top:t.top-1,hi:t.lo,par:1,Q:buf('plain'),buf,fits,cx:p[0][0],cz:p[0][1]});
    const added=fits.slice(start);
    lights.push(added.filter(([k])=>k===0).length);
    units.push(added.filter(([k])=>k===3).length);
  }
  assert.deepEqual(lights,[0,0,5,0,10,0,5,0,0]);
  assert.deepEqual(units,[0,3,0,4,0,3,0,3,0]);
  const Q=parts.plain;
  const count=colour=>{
    const rgb=colour.map(c=>Math.floor(32768*c)),points=[];
    for(let k=0;k<Q.nv;k+=4)if(rgb.every((v,j)=>Q.C[4*k+j]===v))
      points.push(Q.P.subarray(k*3,k*3+3));
    return points;
  };
  const slats=count([.042,.123,.113]),joints=count([.347,.351,.328]);
  assert.equal(slats.length,11);
  assert.equal(joints.length,5*9);
  for(const [j,[x,y,z]] of slats.entries()){
    assert.ok(x> -173.32&&z< -309&&z> -311.2);
    assert.ok(Math.abs(y-t.lo-.866-j*.132)<.001);
  }
  assert.equal(parts.dquPane.nv,80);
  assert.equal(parts.metal.nv,8*7*4);
  for(const B of Object.values(parts))for(let i=0;i<B.nv;i++){
    const [x,y,z]=B.P.subarray(i*3,i*3+3);
    assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z));
    assert.ok(x> -178.41&&x< -171.92&&y>=t.lo-.001&&y<t.top&&z> -315.81&&z< -299.99);
  }
  for(const fit of fits){
    const [kind,x,y,z,angle]=fit;
    assert.ok(!W.inside(p,x,z)&&s.fits.some(g=>g.every((v,j)=>j>6||Math.abs(v-fit[j])<1e-5)));
    if(kind!==3)continue;
    for(const u of [-.423,.423])for(const d of [0,.36]){
      const X=x+u*Math.cos(angle)+d*Math.sin(angle),Z=z-u*Math.sin(angle)+d*Math.cos(angle);
      assert.ok(!W.inside(p,X,Z)&&W.inside(district,X,Z));
    }
    assert.ok(y>t.lo&&y<t.top);
  }
});
