import {luyiMirror} from '../luyi-mirror.js';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {hujingNorth} from '../hujing-site.js';
import {hujingNorthHouse} from '../hujing-north.js';
import {hujingLook,streetPitch} from '../hujing-ride.js';

W.setData(data);
W.prepRoads();
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);
const homes=hujingNorth.map(s=>{
  const batches={},walls=[],tops=[],fits=[],parts=[];
  const buf=m=>batches[m]??=new W.Buf();
  const box=(m,x,y,z,w,h,d,c,ry,rx,rz)=>{
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
    parts.push({m,x:x-s.x,y,z:z-s.z,w,h,d,c,rz});
  };
  hujingNorthHouse({box,ground:W.ground,buf,lin:W.lin,walls,tops,fits},s);
  return {s,batches,walls,top:tops[0],fits,parts};
});

test('nine detached houses share their footprints and three levels with the street plan',()=>{
  assert.equal(homes.length,9);
  for(const {s,walls,top,fits,parts} of homes){
    const b=W.D.hujing.buildings.at(s.index-9);
    assert.equal(top.floors,3);
    assert.equal(top.floors,b[1]);
    assert.equal(top.p,s.p);
    if(s.index%3!==2){
      const gate=walls.shift();
      close(gate[0],s.x+5.076);
      close(gate[2],hujingNorth[s.index+1].x-5.076);
      assert.ok(gate[2]>gate[0]);
      assert.ok(gate[1]-s.z> -1.42&&gate[1]-s.z<.94);
    }
    assert.equal(walls.length,4);
    for(const [j,[x,z]] of s.p.entries()){
      assert.deepEqual(walls[j],[x,z,...s.p[(j+1)%4]]);
      assert.ok(W.ground(x,z)<top.lo);
    }
    assert.equal(fits.length,4);
    for(const [,x] of fits)close(Math.abs(x-s.x),5.108);
    assert.equal(parts.filter(p=>p.rz&&p.w>1).length,22);
    const steps=parts.filter(p=>p.m==='pave'&&p.z< -4.35);
    let edge=-4.35,last=top.lo+.07;
    for(const {z,d,y,h} of steps){
      assert.ok(z+d/2>=edge&&z-d/2<edge);
      assert.ok(y+h<last&&last-y-h<.19);
      edge=z-d/2;last=y+h;
    }
    assert.ok(edge< -5.4&&s.z+edge>96.3);
  }
});

test('the six tiled slopes meet the L-shaped deck without uncovered roof area',()=>{
  for(const {s,batches,top} of homes){
    const tile=batches.tile;
    assert.equal(tile.nv,24);
    let area=0;
    for(let j=0;j<tile.ni;j+=3){
      const [a,b,c]=[0,1,2].map(k=>3*tile.I[j+k]);
      const p=tile.P;
      const cross=(p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2]);
      assert.ok(cross>0,'reversed slope at house '+s.index);
      area+=.5*cross;
    }
    const opening=6.2*3.01+1.75*1.67;
    close(area,10.72*(4.49+4.46)+5.7*.69-opening);
    const plain=batches.plain;
    close(Math.max(...plain.P.subarray(0,plain.nv*3).filter((_,j)=>j%3===1)),top.lo+10.72);
  }
});

test('shuttered façades and the ground level entrances look onto 绿怡南路',()=>{
  for(const {top,batches} of homes){
    const b=batches.dquPane;
    const front=[];
    for(let i=0;i<b.nv;i+=4)if(b.N[i*4+2]===-127){
      const [x,y,z]=b.P.subarray(3*i,3*i+3);
      assert.ok(z<top.hujingNorth.z-4.35);
      front.push([x,Math.min(y,b.P[i*3+7])-top.lo]);
    }
    assert.equal(front.length,9);
    assert.equal(front.filter(([,y])=>y<.25).length,1);
    for(const level of [0,3,6])assert.equal(front.filter(([,y])=>y>level&&y<level+3).length,3);
  }
  const {x,z,d,yaw,p,focus,clearance}=hujingLook('#hujing26');
  const X=x+d*Math.sin(yaw)*Math.cos(p),Z=z+d*Math.cos(yaw)*Math.cos(p);
  const h=W.ground(x,z)+focus+d*Math.sin(p)-W.ground(X,Z);
  assert.ok(h>=clearance&&h<2.1);
  assert.ok(X>109&&X<=115.4&&Math.abs(Z-W.roads[4].p[1][1])<4.9);
});

test('the 4∶3 corner view keeps the canopy, apex and mirror near their photo positions',()=>{
  const {x,z,d,yaw,p,focus,fov}=hujingLook('#hujing26');
  const g=W.ground(x,z)+focus;
  const camera=new PerspectiveCamera(fov,4/3,.085,2000);
  camera.position.set(x+d*Math.sin(yaw)*Math.cos(p),g+d*Math.sin(p),z+d*Math.cos(yaw)*Math.cos(p));
  camera.lookAt(x,g,z);
  camera.updateMatrixWorld();
  function photo(X,Y,Z,u,v){
    const q=new Vector3(X,Y,Z).project(camera);
    assert.ok(Math.hypot((1+q.x)*900-u,(1-q.y)*675-v)<60);
  }
  // Approximate landmarks on the 1800 by 1350 绿怡南路 exterior.
  const {s,top:{lo}}=homes.at(-1);
  photo(s.x,lo+.09,s.z-4.67,617,1064);
  photo(s.x,lo+3.438,s.z-5.19,638,796);
  const front=homes.at(-1).batches.plain;
  const peaks=[];
  for(let j=0;j<front.nv;j++){
    const [X,Y,Z]=front.P.subarray(3*j,3*j+3);
    if(Y-lo>10.6&&Z<s.z-4.5&&front.N[4*j+2]===-127)peaks.push([X,Y,Z]);
  }
  assert.equal(peaks.length,2);
  photo(...peaks[0],747,326);
  photo(...peaks[1],666,326);
  photo(108.6,W.ground(108.6,96.5)+2.38,96.5,95,905);
});

test('the junction mirror faces both approaches and has a smooth convex surface',()=>{
  const glass=new W.Buf(),frame=new W.Buf(),mats={};
  luyiMirror({ground:W.ground,mats,lin:W.lin,box(){},buf:m=>m==='metal'?frame:glass});
  assert.ok(mats.luyiMirror.metalness>.9&&frame.ni>0);
  const normal=i=>new Vector3().fromArray(glass.N,i*4).normalize();
  const pos=i=>new Vector3().fromArray(glass.P,i*3);
  const O=pos(0).addScaledVector(normal(0),-.76);
  for(let i=0;i<glass.nv;i++){
    const V=pos(i).sub(O);
    close(V.length(),.76,.006);
    assert.ok(V.normalize().dot(normal(i))>.9998);
  }
  for(let i=0;i<glass.ni;i+=3){
    const [a,b,c]=glass.I.subarray(i,i+3);
    const n=pos(b).sub(pos(a)).cross(pos(c).sub(pos(a))).normalize();
    assert.ok(n.dot(normal(a))>.98);
  }
});

test('blinds and room interiors remain upright on all four exposures',()=>{
  for(const {batches:{dquPane:b}} of homes){
    for(let j=0;j<b.nv;j+=4){
      const p=i=>new Vector3().fromArray(b.P,3*(j+i));
      const right=p(1).sub(p(0)),up=p(3).sub(p(0));
      assert.ok(up.y>1&&b.U[2*j+1]<b.U[2*j+7]);
      assert.ok(right.cross(up).dot(new Vector3().fromArray(b.N,4*j))>0);
    }
  }
});

test('zooming out of the corner view lifts the eye over the opposite frontage',()=>{
  const pose=hujingLook('#hujing26');
  for(const d of [6,12,pose.d])close(streetPitch({...pose,d},pose),pose.p);
  let height=0;
  for(let d=pose.d;d<4200;d*=1.01){
    const p=streetPitch({...pose,d},pose);
    const h=pose.focus+d*Math.sin(p);
    assert.ok(h>height&&p<.56);
    if(d>55)assert.ok(h>24);
    height=h;
  }
  assert.ok(height>2000);
  close(streetPitch({...pose,p:.79,d:84},pose),.79);
});
