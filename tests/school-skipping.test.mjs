import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {Buf,lin} from '../mesh-buffer.js';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import {createDeck} from '../campus-deck.js';
import {schoolSportsPlan} from '../school-sports.js';
import {skippingBlocks,skippingStation} from '../school-skipping.js';

W.setData(data);
W.prepRoads();
const deck=createDeck(W),level=deck.height(305.5,-549);
const north=schoolSportsPlan(data).goals.find(g=>g.dz<0);

test('both canopy peaks line up with the football markings in the 02:41 end-line frame',()=>{
  const camera=new PerspectiveCamera(41.3,853/480,.05,1000);
  camera.position.set(335.14,W.ground(335.14,-543.9)+3.11,-543.9);
  camera.rotation.set(-6.1*Math.PI/180,-274*Math.PI/180,0,'YXZ');
  camera.updateMatrixWorld();
  const check=(x,y,z,u,v)=>{
    const q=new Vector3(x,y,z).project(camera);
    assert.ok(Math.hypot((1+q.x)*426.5-u,(1-q.y)*240-v)<4);
  };
  check(north.x+20.16,level,north.z,389,294);
  check(north.x+9.16,level,north.z+5.5,211,230);
  const peaks=[];
  skippingStation({mats:{},lin,buf:()=>new Buf(false),beam(){},cyl(){},box(m,x,y,z,w,h){
    if(y>level+2.9)peaks.push([x,y+h,z]);
  }},level);
  assert.equal(peaks.length,2);
  check(...peaks[0],486,147);
  check(...peaks[1],496,143);
});

test('two canopies run along the north goal line with clear space behind the net',()=>{
  const roofs=[];
  skippingBlocks((x,z,w,d,overhead)=>{
    assert.ok(!deck.clear(x,z));
    if(overhead)roofs.push({x,z,w,d});
    else assert.ok(!deck.safe(x,z));
  });
  assert.equal(roofs.length,2);
  const [a,b]=roofs;
  assert.ok(a.x+a.w/2<b.x-b.w/2&&a.z===b.z);
  assert.ok(a.z+a.d/2<north.z-north.d-1);
  for(const f of [deck.safe,deck.clear]){
    for(let x=299;x<=312;x+=.05){
      assert.ok(f(x,-546.8),'behind the net');
      assert.ok(f(x,-552.6),'across the loose rope');
    }
    for(let z=-568;z<=-541;z+=.05){
      assert.ok(f(300,z)&&f(311,z),'both paths from lane one to the box');
    }
  }
  for(const {x,z} of roofs){
    // Stand in front of each table. The roof excludes the raised camera.
    for(let Z=z-1.4;Z<z-1.01;Z+=.05)assert.ok(deck.safe(x,Z)&&!deck.clear(x,Z));
  }
});

test('the posts, desks and stools match their masks while both ropes lie flat on the deck',()=>{
  const cloth=new Buf(false),ink=new Buf(false),ropes=[],bottles=[],legs=[],feet=[];
  let desks=0;
  skippingStation({mats:{white:true},buf:m=>m==='white'?cloth:ink,lin,
    box(m,x,y,z,w,h,d){
      if(w===1.48&&d===.64)desks++;
      if(m==='metal'&&d>.53&&w<.08)feet.push({x,y,z,h,d});
      if(m==='metal'&&h>.6&&h<.7)legs.push({x,y,z,h});
      if(y>level+1.85)return;
      for(const s of [-1,1])for(const t of [-1,1]){
        const X=x+s*w/2,Z=z+t*d/2;
        assert.ok(!deck.safe(X,Z)&&!deck.clear(X,Z));
      }
    },
    beam(m,a,b,d){
      if(Math.max(a.y,b.y)>level+.1)return;
      for(const {x,y,z} of [a,b]){
        assert.ok(y-d/2>=level-1e-6&&y+d/2<level+.07);
        assert.ok(deck.safe(x,z));
      }
      ropes.push([a,b]);
    },cyl(m,x,y,z,r){
      if(y===level+.764&&x>306)bottles.push({x,z,r});
    }},level);
  assert.equal(desks,2);
  assert.equal(feet.length,4);
  assert.equal(legs.length,4);
  for(const foot of feet){
    const leg=legs.find(p=>p.x===foot.x&&p.z===foot.z);
    assert.equal(foot.y,level);
    assert.equal(foot.y+foot.h,leg.y);
    assert.ok(Math.abs(leg.y+leg.h-level-.704)<1e-6);
    assert.ok(foot.d<.64&&Math.abs(foot.z+549.27)<.001);
  }
  // Each clipboard has seven printed lines, inside the paper edges.
  assert.equal(ink.ni,2*7*6);
  for(let i=0;i<ink.nv;i++){
    const [x,h,z]=ink.P.subarray(3*i,3*i+3);
    assert.ok(Math.abs(x-(x<305?303.993:307.125))<.109);
    assert.ok(Math.abs(z+549.27)<.151&&Math.abs(h-level-.785)<.00001);
  }
  // Looking south, the spare lies below the bottles on the left.
  assert.equal(bottles.length,2);
  const [a,b]=bottles;
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>a.r+b.r);
  for(const {x,z,r} of bottles){
    assert.ok(x-r>307.3&&x+r<307.62&&Math.abs(z+549.27)+r<.32);
  }
  const coil=ropes.filter(([a])=>a.z>-551);
  assert.ok(coil.every(pair=>pair.every(p=>p.x>307.15&&p.x<307.8&&p.z<-550)));
  assert.ok(coil[0][0].distanceTo(coil.at(-1)[1])>.15);
  assert.equal(ropes.filter(([a],i)=>!i||!a.equals(ropes[i-1][1])).length,2);
  assert.ok(ropes.some(([a])=>a.z<-552)&&ropes.some(([a])=>a.z>-551));
  assert.ok(cloth.nv>0);
  for(let i=0;i<cloth.nv;i++){
    const [x,h,z]=cloth.P.subarray(3*i,3*i+3);
    assert.ok(h>level+2&&h<level+3.1&&!deck.clear(x,z));
  }
});
