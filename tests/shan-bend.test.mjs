import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {bendCabinet,bendLift,bendPaving,bendPlanting,onBendPavers} from '../shan-bend.js';
import {shanParkingLift,shanCars,shanBays} from '../shan-parking.js';
import {shanSites} from '../shan-site.js';
import {shanGardens} from '../shan-gardens.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[4][3]);
function inside(x,z,r=0){
  for(const i of [-r,r])for(const j of [-r,r])
    assert.ok(W.inside(estate,x+i,z+j)&&W.inside(zone,x+i,z+j),[x,z,r].join());
}
const buffers={},buf=m=>buffers[m]??=new W.Buf();
bendPaving({buf,ground:W.ground,mats:{shanPaver:true}});

test('The seven tapered panels and two covers follow the twist of the parking surface',()=>{
  const {shanPaver:b,laneIron:lid}=buffers;
  assert.equal(b.ni,14*3);
  assert.equal(lid.ni,12);
  for(let i=0;i<b.ni;i+=3){
    const [a,c,d]=Array.from(b.I.subarray(i,i+3),j=>b.P.subarray(3*j,3*j+3));
    assert.ok((c[2]-a[2])*(d[0]-a[0])>(c[0]-a[0])*(d[2]-a[2]));
    for(const [x,,z] of [a,c,d])inside(x,z);
    for(let m=1;m<=20;m++)for(let n=1;m+n<22;n++){
      const [x,y,z]=a.map((v,j)=>v+(c[j]-v)*m/22+(d[j]-v)*n/22);
      const h=y-W.ground(x,z);
      assert.ok(h>.02&&h<.14,[x,z,h].join());
      assert.ok(Math.abs(h-bendLift(x,z,W.ground))<.0001);
      assert.ok(Math.abs(h-shanParkingLift(x,z,W.ground))<.0001);
    }
  }
  for(let i=0;i<lid.nv;i++){
    const [x,y,z]=lid.P.subarray(i*3,i*3+3);
    assert.ok(onBendPavers(x,z));
    assert.ok(Math.abs(y-W.ground(x,z)-bendLift(x,z,W.ground)-.012)<.0001);
  }
});

test('Three parked cars face out across the corner. The cabinet, lamp and crowns stay in 山泉居',()=>{
  const cars=shanCars().filter(t=>t.c&&t.z>370&&t.x< -1182);
  assert.equal(cars.length,3);
  for(const {x,z,s} of cars){
    assert.ok(W.roadGap(x,z)>2.86);
    assert.ok(W.roadGap(x+2.5*Math.sin(s),z+2.5*Math.cos(s))<.42);
  }
  const walls=[],boxes=[];
  bendCabinet({box:(...b)=>boxes.push(b),walls,ground:W.ground});
  assert.equal(walls.length,1);
  for(const [,x,,z,w,,l] of boxes)inside(x,z,Math.hypot(w,l)/2);
  const plants=bendPlanting();
  assert.equal(plants.filter(p=>p.k===3).length,1);
  assert.equal(plants.filter(p=>p.k===0).length,5);
  for(const {k,s,x,z} of [...plants,...shanGardens(shanSites,W.roads,W.D.items)]){
    assert.ok(!onBendPavers(x,z));
    if(x< -1200||x> -1174||z<364||z>385)continue;
    inside(x,z,k===3?1.5:k===0?6.25*s:s);
    if(k===2)continue;
    for(const [X,Z,S] of shanBays()){
      const u=x-X/10,v=z-Z/10,t=S/100;
      assert.ok(Math.abs(u*Math.sin(t)+v*Math.cos(t))>3.35||
        Math.abs(u*Math.cos(t)-v*Math.sin(t))>2.2);
    }
  }
});

test('the inner square and dotted divider rows follow the parking fan',()=>{
  const {plain:b,shanPaver:blocks}=buffers;
  const edge=[];
  for(let i=0;i<blocks.nv;i++)if(blocks.U[2*i]===0||blocks.U[2*i]===1)
    edge.push(blocks.P[3*i]);
  assert.equal(edge.length,18);
  assert.ok(edge.every(x=>x> -1185));
  let count=0;
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(3*i,3*i+3);
    if(Math.hypot(x+1181.22,z-374.65)>.56)continue;
    inside(x,z);
    assert.ok(onBendPavers(x,z));
    assert.ok(Math.abs(y-W.ground(x,z)-shanParkingLift(x,z,W.ground)-.012)<.0001);
    count++;
  }
  assert.equal(count,20);
});
