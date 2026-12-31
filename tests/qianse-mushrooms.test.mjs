import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg,roadIndex} from '../navigation.js';
import {parkRoute,parkPlants} from '../park-walk.js';
import {edgeVerge,sections,eastKerb} from '../qianse-edge.js';
import {courtVerge} from '../qianse-court.js';
import {martVerge} from '../qianse-mart.js';
import {qianseGrove} from '../qianse-grove.js';
import {inQiansePlaza} from '../qianse.js';
import {gardenSteps} from '../qianse-crossings.js';
import {mushroomGarden,recessLift} from '../qianse-mushrooms.js';

W.setData(data);W.prepRoads();
const estate=W.pts(W.D.estate[0]),{nearRoad}=roadIndex(W.roads);
const cells={},solids=[],walls=[],beams=[],boxes=[],stems=[],canvases=[];
const noop=()=>{},ctx=new Proxy({},{get:()=>noop,set:()=>true});
mushroomGarden({...W,walls,V:(...p)=>p,beam:(...p)=>beams.push(p),
  solid:(...a)=>solids.push(a),box:(...a)=>boxes.push(a),cyl:(...a)=>stems.push(a),
  mats:{},cv:(w,h)=>{canvases.push(w*h*4);return [null,ctx]},tx:()=>({}),
  buf:m=>cells[m]??=new W.Buf()});
const distance=(x,z)=>Math.min(...walls.map(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]),
  ...solids.map(([a,b,w,d])=>Math.hypot(Math.max(0,Math.abs(x-a)-w/2),Math.max(0,Math.abs(z-b)-d/2))));
const close=(x,y,tol=.00001)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y);
const banks=[walls.slice(0,19),walls.slice(20,37)].map(chain=>chain.map(p=>p.slice(0,2)));
const caps=[[114.78,-276.44,2.69,28.51],[112.33,-239.03,2.79,28.29]];

test('both raised plinths stop outside the court and park walk and rejoin the earlier wall',()=>{
  for(const [a,b,c,d] of walls)for(let j=0;j<=40;j++){
    const x=a+(c-a)*j/40,z=b+(d-b)*j/40;
    assert.ok(!inQiansePlaza(x,z),[x,z].join());
    assert.ok(W.inside(estate,x,z)&&nearRoad(x,z).e>1.54);
  }
  for(const [x,z] of parkRoute)assert.ok(distance(x,z)>2.65);
  for(const i of [19,37]){
    const [x,z]=walls[i];
    assert.ok(sections.some(([a,b])=>a===z||b===z));
    close(x,eastKerb(z),.061);
  }
  for(const [x,z] of [[103.42,-282.2],[118.1,-282.2],[103.42,-231.43],[118.1,-231.43]])
    assert.ok(estate.every((p,i)=>seg(x,z,p,estate[(i+1)%estate.length])[0]>625));
});

test('two circular spotted caps and continuous curved walls use one small shared stone texture',()=>{
  assert.deepEqual(canvases,[131072]);
  assert.equal(cells.parkTiles.ni,36*6);
  const {ni,nv,N,P,U}=cells.parkRubble;
  assert.equal(ni,(36+7+4)*6);
  // The wall and paving sample separate strips of one image, with
  // room at the seam for linear filtering.
  let paving=0;
  for(let i=0;i<nv;i++){
    const v=U[2*i+1];
    if(N[4*i+1]===127){
      assert.ok(v>.01&&v<.30);
      close(P[3*i+1],W.ground(P[3*i],P[3*i+2])+recessLift,.001);
      paving++;
    }else assert.ok(v>.33&&v<=1);
  }
  assert.equal(paving,11*4);
  assert.ok(cells.hedge.ni>900);
  for(const b of Object.values(cells)){
    assert.ok(b.nv>0&&b.ni>0&&b.P.every(Number.isFinite)&&b.U.every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  for(const [i,[u,v,r,y]] of caps.entries()){
    assert.ok(W.inside(banks[i],u,v));
    assert.ok(W.inside(W.pts(W.D.areas[135][1]),u,v));
    const stem=stems.find(([,x,,z,,,c])=>x===u&&z===v&&c==='#f3e4a9');
    assert.ok(stem);close(stem[2],y+.22);
    const b=cells.white,R=r/Math.sin(1.16),cy=y+2.32-R*Math.cos(1.16);
    let dots=0,shell=0;
    for(let j=0;j<b.nv;j++){
      const [x,h,z]=b.P.subarray(j*3,j*3+3);
      if(Math.hypot(x-u,z-v)>3)continue;
      const spot=b.C[j*4]>31000;
      close(Math.hypot(x-u,h-cy,z-v),R+(spot ? .017 : 0),.000021);
      if(spot)dots++;else shell++;
    }
    assert.equal(dots,18*15);assert.equal(shell,481);
  }
});

test('the booth, parasol, bicycle and scooter stay behind the through footway',()=>{
  assert.ok(boxes.some(([m,x,,z,,,d,c])=>x===104.95&&z===-268.97&&d===1.46&&c==='#efe2bc'));
  assert.ok(stems.some(([,x,,z,,h])=>x===104.94&&z===-275.39&&h>2.4));
  for(let z=-274.37;z<=-266.17;z+=.056)assert.ok(distance(103.879,z)>.36);
  for(let z=-243.67;z<=-235.46;z+=.06)assert.ok(distance(104.94,z)>.89);
  for(const [,a,b] of beams){
    for(const [x,h,z] of [a,b]){
      const y=gardenSteps(x,z,W.ground);
      assert.ok(x>105.22&&z< -238.9&&z> -241&&h>y-.012&&h<y+1.12);
    }
  }
  assert.ok(beams.some(([,a,b,,,c])=>c==='#bf3c24'&&a[1]-b[1]>.2));
  assert.ok(distance(105.49,-272.72)>.64);
});

test('only planted beds occupy the new decks, keeping the trunks clear of both roofs',()=>{
  const items=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  qianseGrove(items);parkPlants(items);martVerge(items);courtVerge(items);
  const count=items.length;
  edgeVerge(items);
  const scooter=items.find(t=>t.k===5&&t.x===105.49&&t.z===-272.72);
  close(scooter.y,gardenSteps(scooter.x,scooter.z,W.ground));
  const newPlants=items.slice(count).filter(t=>t.k<3);
  assert.equal(newPlants.length,14);
  assert.ok(newPlants.every(t=>t.c&&t.stretch&&t.azimuth));
  for(const {x,z,k,y} of items){
    if(k===5||x<103||x>119||z< -282||z> -231)continue;
    assert.ok(W.inside(estate,x,z));
    for(const [i,[u,v,r,deck]] of caps.entries()){
      if(k<2)assert.ok(Math.hypot(u-x,v-z)>r+.53);
      if(W.inside(banks[i],x,z)){
        assert.equal(k,2);close(y,deck,.104);
      }else assert.ok(!y||Math.abs(y-deck)>.104);
    }
  }
});

test('the bicycle has two closed treads, contrasting rims and a smaller mesh than the box wheels',()=>{
  const {P,C,nv,ni}=cells.metal;
  const front=-240.491,rear=-239.469;
  assert.ok(ni/3+12*beams.length<1500);
  for(const z of [front,rear]){
    const angles=new Set();
    const y=W.ground(106.09,-239.98)+recessLift+.327;
    let rim=0;
    for(let i=0;i<nv;i++){
      const dy=P[i*3+1]-y,dz=P[i*3+2]-z,r=Math.hypot(dy,dz);
      if(Math.abs(r-.327)<.0001)angles.add((32+Math.round(Math.atan2(dy,dz)*16/Math.PI))%32);
      if(Math.abs(r-.263)<.0001){
        assert.ok(z===front?C[i*4+1]>.9*C[i*4]:C[i*4+1]<.2*C[i*4]);
        rim++;
      }
    }
    assert.equal(angles.size,32);
    assert.equal(rim,64);
  }
});
