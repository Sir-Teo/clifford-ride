import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {banshanLift,banshanBlocked,makeBanshanGarden} from '../banshan-garden.js';
import {northApproach,approachDecks} from '../banshan-forecourt.js';
import {eastReturn,returnDecks} from '../banshan-return.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {ground,lin}=W,estate=W.pts(data.estate[0]),zone=W.pts(data.zones.find(r=>r[0]==='祈福·半山臻品')[3]);
const floor=(x,z)=>ground(x,z)+banshanLift(x,z,ground);
const spray=new W.Buf(),buffer=new W.Buf(),boxes=[],cylinders=[],solids=[],walls=[],signs=[];
northApproach({ground,lin,buf:m=>m==='white'?spray:buffer,box:(...b)=>boxes.push(b),cyl:(...b)=>cylinders.push(b),
  solid:(...b)=>solids.push(b),walls,sign:(...b)=>signs.push(b)},32.81);

test('The forecourt fits behind 福宁路. Three solid fountain levels exclude the water.',()=>{
  for(const p of approachDecks.flat()){
    assert.ok(W.inside(zone,...p)&&W.inside(estate,...p)&&W.roadGap(...p)>0);
  }
  const tanks=solids.filter(s=>s[1]<227);
  assert.equal(tanks.length,3);
  assert.equal(signs.length,1);
  assert.match(signs[0][0],/CLIFFORD GRANDEUR/);
  assert.equal(spray.ni/3,9*36);
  assert.ok(spray.I.subarray(0,spray.ni).every(i=>i<spray.nv));
  for(let i=0;i<spray.nv;i++){
    const [x,,z]=spray.P.subarray(i*3,i*3+3);
    assert.ok(tanks.some(([X,Z,w,d])=>Math.abs(X-x)<w/2&&Math.abs(Z-z)<d/2));
  }
  const triangles=(buffer.ni+spray.ni)/3+boxes.length*12+cylinders.reduce((n,c)=>n+c[7]*4,0);
  assert.ok(triangles>0&&triangles<2608,triangles);
  assert.ok(buffer.I.subarray(0,buffer.ni).every(i=>i<buffer.nv));
});

test('The round columns carry the beam above the sign without blocking the east walk',()=>{
  const pots=cylinders.filter(j=>j[8]===.181);
  const posts=cylinders.filter(j=>j[0]==='plain'&&j[4]===.126);
  assert.equal(pots.length,4);
  for(const [,x,y,z,r] of pots){
    assert.ok(Math.abs(z-230.06)+r<.51&&Math.abs(x-1217.03)+r<3.03);
    assert.equal(y,35.09);
    assert.ok(posts.every(p=>Math.abs(p[1]-x)>.4));
  }
  assert.equal(posts.length,3);
  for(const [,x,y,z,r,h] of posts){
    assert.ok(z-r>229.8&&x-r>1214&&x+r<1220);
    for(const [level,end] of [[y,true],[y+h,false]]){
      assert.ok(boxes.some(([,X,Y,Z,w,H,d])=>Math.abs(X-x)<w/2&&Math.abs(Z-z)<d/2&&
        Math.abs(level-Y-(end?H:0))<.001));
    }
  }
});

test('All seven steps on each run meet the upper deck and leave a turn through the old rail',()=>{
  for(const compact of [false,true]){
    const edges=[];
    makeBanshanGarden({compact,ground,lin,box(){},solid(){},cyl(){},sign(){},walls:edges,buf:()=>new W.Buf()});
    function clear(x,z){
      assert.ok(banshanBlocked({x,z,k:1,s:.9}));
      for(const [a,b,c,d] of edges)assert.ok(seg(x,z,[a,b],[c,d])[0]>.54,[x,z,a,b,c,d].join());
    }
    for(const x of [1208,1211.4,1213.1]){
      const treads=boxes.filter(([,X,Y,Z,w,h,d])=>Math.abs(x-X)<w/2&&d===.5&&Z>230&&Z<234);
      assert.equal(treads.length,7);
      for(const [,X,Y,Z,w,h] of treads)assert.ok(Math.abs(floor(x,Z)-Y-h)<.001);
      let y=floor(x,227);
      for(let j=0;j<=180;j++){
        const z=227+j*.05,next=floor(x,z);
        clear(x,z);
        assert.ok(Math.abs(y-next)<.162);
        y=next;
      }
      assert.ok(Math.abs(y-32.81)<.001);
    }
    for(let i=0;i<90;i++){
      const x=1204+i*.1;
      clear(x,236);
      assert.ok(Math.abs(floor(x,236)-32.81)<.001);
    }
  }
});

test('The pale return joins the street kerb, shelter and miter without paving over 241',()=>{
  const path=new W.Buf();
  eastReturn({ground,lin,buf:name=>{assert.equal(name,'pave');return path}});
  assert.ok(path.ni>0&&path.ni/3<380);
  // Test the actual surface triangles so a truncated corner or a cut
  // through the bend cannot silently become walkable grass.
  for(let i=0;i<path.ni;i+=3){
    const [a,b,c]=path.I.subarray(i,i+3);
    if(path.N[4*a+1]!==127)continue;
    const avg=k=>(path.P[3*a+k]+path.P[3*b+k]+path.P[3*c+k])/3;
    const x=avg(0),z=avg(2);
    assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>0);
    assert.ok(Math.abs(avg(1)-floor(x,z))<.018,[x,z]);
    assert.ok(banshanBlocked({x,z,k:2}));
  }
  for(const p of returnDecks[1].slice(2))assert.ok(W.roadGap(...p)>0&&W.roadGap(...p)<.08);
  for(const [[a,b],[c,d]] of [[[1217,226.7],[1232,226.7]],[[1232,226.7],[1241.63,223.66]],
    [[1227.9,226.7],[1227.9,256.55]],[[1224,233],[1224,260.5]],[[1224,256.5],[1227.9,256.5]]]){
    for(let j=0;j<=100;j++){
      const x=a+(c-a)*j/100,z=b+(d-b)*j/100;
      assert.ok(banshanLift(x,z,ground)>.08&&banshanBlocked({x,z,k:0,s:.85}));
    }
  }
  assert.equal(banshanLift(1235.5,236.3,ground),0);
  assert.equal(banshanBlocked({x:1235.5,z:236.3,k:0,s:.86}),false);
});

test('the launch mural fits the fascia and its four panel bays in a single sign',()=>{
  const [[text,x,y,z,a,w,h,o]]=signs;
  assert.equal(a,Math.PI);
  assert.equal(x,1217.03);
  assert.ok(Math.abs(y+h/2-34.58)<.001&&Math.abs(y-h/2-31.19)<.001);
  assert.ok(z>228.77+.6&&z<229.66);
  assert.ok(Math.round(w*o.pixelsPerMetre)*Math.round(h*o.pixelsPerMetre)<81000);
  const labels=[],bars=[];
  o.draw({scale(){},createLinearGradient:()=>({addColorStop(){}}),beginPath(){},arc(){},fill(){},
    fillText:t=>labels.push(t),fillRect:(u,v,w,h)=>{if(h===195)bars.push([u,v,w])}},400,250);
  assert.equal(labels[0],text);
  assert.deepEqual(labels.slice(1),['天湖','推窗见林']);
  assert.equal(bars.length,5);
  assert.ok(bars.every(([u,v,w],i)=>u===i*99&&v===55&&w===4));
});
