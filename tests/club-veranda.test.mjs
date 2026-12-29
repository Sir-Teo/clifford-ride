import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {clubVeranda,verandaPlan} from '../club-veranda.js';

const panels={},boxes=[];
clubVeranda({buf:k=>panels[k]??=new W.Buf(),lin:W.lin,box:(...b)=>boxes.push(b)});

test('veranda ties to the court wall with a single shallow bow in the middle',()=>{
  const p=W.pts(data.buildings[923][4]);
  assert.deepEqual(verandaPlan[0],p[18]);
  assert.deepEqual(verandaPlan.at(-1),p[17]);
  let east=-Infinity;
  for(let i=1;i<verandaPlan.length-1;i++){
    const [x,z]=verandaPlan[i];
    assert.ok(z>verandaPlan[i-1][1]&&z<verandaPlan[i+1][1]);
    assert.ok(!W.inside(p,x,z));
    if(z< -824||z> -797)assert.equal(x,681.5);
    if(x>east)east=x;
  }
  assert.ok(east>685&&east<685.25);
  assert.ok(W.inside(verandaPlan,684.8,-810.65));
  assert.ok(!W.inside(verandaPlan,685.5,-810.65));
});

test('paired ground doors open through the colonnade and the upper guard clears the court',()=>{
  const doors=panels.lobbyGlass;
  const positions=[];
  for(let i=0;i<doors.nv;i+=4){
    const [x,y,z]=doors.P.subarray(3*i,3*i+3);
    if(y<34)positions.push([x,z]);
  }
  assert.equal(positions.length,6);
  for(const centre of [-835.05,-810.65,-782.8]){
    assert.equal(positions.filter(([x,z])=>Math.abs(x-678)<.08&&Math.abs(z-centre)<1.1).length,2);
    for(const [,x,y,z,w,h,d,,yaw=0] of boxes){
      const dx=(Math.abs(w*Math.cos(yaw))+Math.abs(d*Math.sin(yaw)))/2;
      const dz=(Math.abs(w*Math.sin(yaw))+Math.abs(d*Math.cos(yaw)))/2;
      if(y>=49)assert.ok(x-dx>676.3);
      if(x+dx<678.2||y>35.4||y+h<33.35)continue;
      assert.ok(Math.abs(z-centre)-dz>1.1);
    }
  }
});

test('the flower sprays, iron rings and curved ledges have finite geometry and face their normals',()=>{
  let triangles=12*boxes.length;
  for(const [,x,y,z,w,h,d,,yaw=0] of boxes){
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0&&y+h<52);
    const east=x+(w*Math.abs(Math.cos(yaw))+d*Math.abs(Math.sin(yaw)))/2;
    if(x>690)assert.ok(y>41.6&&z>=-766.5&&east<714.4);
    else assert.ok(east<685.4);
  }
  for(const b of Object.values(panels)){
    b.orient();
    triangles+=b.ni/3;
    for(let i=0;i<b.ni;i+=3){
      const [a,c,d]=b.I.subarray(i,i+3);
      const delta=k=>[0,1,2].map(j=>b.P[3*k+j]-b.P[3*a+j]);
      const [X,Y,Z]=delta(c),[x,y,z]=delta(d),[u,v,w]=b.N.subarray(4*a,4*a+3);
      assert.ok((Y*z-y*Z)*u+(Z*x-z*X)*v+(X*y-x*Y)*w>1e-5);
    }
  }
  assert.ok(triangles<9000,triangles+' triangles');
});

test('both profiles light the iron screens, piers and last three clerestories together',()=>{
  for(const compact of [false,true]){
    const mats={},night=[],cells={};
    let count=0;
    clubVeranda({compact,mats,night,buf:k=>cells[k]??=new W.Buf(),lin:W.lin,box:()=>count++});
    assert.equal(night.length,1);
    assert.equal(night[0][0],mats.clubWash);
    assert.equal(mats.clubWash.emissiveIntensity,0);
    assert.equal(cells.clubWash.nv,(18+2+2+3)*4);
    const {data,width,height}=mats.clubWash.emissiveMap.image;
    assert.equal(width*height,1024);
    assert.ok(data[64]>data[0]&&data[64]>data.at(-4));
    assert.ok(cells.clubWash.P.slice(0,cells.clubWash.nv*3).every(Number.isFinite));
    if(compact){
      assert.equal(cells.dquFoliage,undefined);
      assert.ok(count*12+Object.values(cells).reduce((s,b)=>s+b.ni/3,0)<6000);
    }
  }
});
