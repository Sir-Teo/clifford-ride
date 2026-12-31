import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {gatePoint} from '../lakeside-site.js';
import {sidePoint,lakesideVerge,sideLot,yihuBend} from '../lakeside-verge.js';
import {segmentDistance} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,estate=W.pts(D.estate[0]);
const boxes=[],walls=[],solids=[],signs=[],balls=[],mesh={userData:{}};
const posts=new W.Buf(),front=[],poles=[],wires=[];
class Metal extends W.Buf{
  quad(a,b,c,d,n,...rest){
    wires.push({a,b,c,d,n});
    super.quad(a,b,c,d,n,...rest);
  }
}
const metal=new Metal(false);
const items=lakesideVerge({...W,walls,V:(...a)=>new Vector3(...a),
  buf:m=>m==='plain'?posts:m==='metal'?metal:new W.Buf(),
  solid:(...p)=>solids.push(p),sign:(...p)=>signs.push(p),box:(...p)=>boxes.push(p),
  ball:(...p)=>balls.push(p),beam(m,a,b,w,h){
    if(h===.073)poles.push(a);
    if(h===.218||h===.052||h===.056)front.push([a,b,w]);
  },patch:()=>mesh,cyl(){}});
const cars=D.items.filter(t=>t[2]===4);

test('the kindergarten and 7座 parking rows leave a continuous riding lane',()=>{
  assert.equal(yihuBend(D,new Set()),D);
  assert.equal(D.yihuBend.size,11);
  assert.equal(D.yihuParallel.length,5);
  const row=[...D.yihuBend].map(([a,b,h])=>{
    const car=cars.find(([x,z])=>x===a&&z===b);
    assert.ok(Math.abs(Math.sin((car[3]-h)/100))<.01);
    return car;
  });
  for(const [X,Z,,A] of [...row,...D.yihuParallel]){
    const a=A/100;
    for(const i of [-1,0,1])for(const j of [-1,1]){
      const x=X/10+2.49*i*Math.sin(a)+j*Math.cos(a),z=Z/10+2.49*i*Math.cos(a)-j*Math.sin(a);
      assert.ok(W.inside(estate,x,z));
      assert.ok(W.roadGap(x,z)>-1.13,[X,Z,x,z].join());
      for(const b of D.buildings.slice(1124,1132))assert.ok(!W.inside(W.pts(b[4]),x,z));
    }
  }
});

test('the west bend by 1座 is free of generated cars and bay paint',()=>{
  for(const [x,z] of [...cars,...D.bays])
    assert.ok(x<1234||x>1343||z<8802||z>9103);
  assert.equal(signs.filter(s=>s[1]<130).length,2);
  assert.equal(balls.length,9);
  for(const [x,z] of solids)assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>0,[x,z].join());
  for(const [,x,y,z,w,h,d] of boxes)assert.ok(W.inside(estate,x,z)&&Number.isFinite(y)&&w*h*d>0);
});

test('both gates and the fenced scooter entrance have a clear centre, including the kerbs',()=>{
  const cut=W.kerbCuts(D.bays);
  for(const [fn,u,begin,end] of [[gatePoint,0,0,7.5],[sidePoint,0,0,10],[sidePoint,-7.93,0,14]]){
    let crossed=false;
    for(let t=begin;t<end;t+=.1){
      const [x,z]=fn(u,t);
      for(const [a,b,w,d] of solids)assert.ok(Math.hypot(x-a,z-b)>Math.min(w,d)/2+.7);
      for(const [a,b,c,d] of walls)assert.ok(segmentDistance(x,z,[a,b],[c,d])>.8);
      if(Math.abs(W.roadGap(x,z))<.1){
        assert.ok(cut(x,z,roads[19],.01),[x,z].join());
        crossed=true;
      }
    }
    assert.ok(crossed);
  }
});

test('all 15 scooters fit their paved court and the two-way gate stays open',()=>{
  assert.equal(items.length,15);
  for(const {x,z,k} of items){
    assert.equal(k,5);
    assert.ok(sideLot(x,z)&&mesh.userData.parkingSurface(x,z));
    assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>2);
    for(const [a,b,c,d] of walls)assert.ok(segmentDistance(x,z,[a,b],[c,d])>.84);
    assert.ok(Math.hypot(x-sidePoint(-7.93,11)[0],z-sidePoint(-7.93,11)[1])>3);
  }
});

test('each gate post carries three yellow bands over a dark foot and one exposed cap',()=>{
  const {P,N,I,C,nv,ni}=posts;
  const centres=solids.filter(([,,w])=>w===.132);
  assert.equal(centres.length,10);
  assert.equal(nv,10*120);
  assert.equal(ni,10*118*3);
  const point=i=>new Vector3().fromArray(P,i*3);
  for(const [j,[x,z]] of centres.entries()){
    const y=W.ground(x,z)+.139,start=j*120;
    for(let i=start;i<start+120;i++){
      const p=point(i);
      assert.ok(Math.abs(Math.hypot(p.x-x,p.z-z)-.054)<.0001);
      assert.equal(C[4*i]>10000,Math.floor((i-start)/16)%2===1&&i<start+112);
      if(i>=start+112)assert.ok(Math.abs(p.y-y-.87)<.0001);
      else if(i>=start+16&&i%2===0)assert.equal(p.y,P[(i-15)*3+1]);
    }
  }
  for(let i=0;i<ni;i+=3){
    const a=point(I[i]),b=point(I[i+1]),c=point(I[i+2]);
    assert.ok(b.sub(a).cross(c.sub(a)).dot(new Vector3().fromArray(N,I[i]*4))>0);
  }
});

test('the raised kerb and brace stop beside the scooter gate drain',()=>{
  const left=sidePoint(-5.75,5.6),right=sidePoint(-2.54,5.6);
  assert.equal(front.length,3);
  for(const [a,b,w] of front)for(const {x,z} of [a,b]){
    assert.ok(segmentDistance(x,z,left,right)<1e-6);
    const [X,Z]=sidePoint(-7.93,5.6);
    assert.ok(Math.hypot(x-X,z-Z)-w/2>2);
  }
});

test('the scooter screen follows the sloping rails with one post per joint and jamb',()=>{
  const panels=walls.slice(-14);
  assert.equal(poles.length,15);
  for(const [x,z,X,Z] of panels){
    for(const [u,v] of [[x,z],[X,Z]])
      assert.equal(poles.filter(p=>Math.hypot(p.x-u,p.z-v)<1e-6).length,1);
    const length=Math.hypot(X-x,Z-z);
    const lift=([a,y,b])=>y-W.ground(x,z)-(W.ground(X,Z)-W.ground(x,z))*Math.hypot(a-x,b-z)/length;
    const on=([a,,b])=>segmentDistance(a,b,[x,z],[X,Z])<1e-6;
    let rising=0,falling=0;
    for(const {a,b,c,d,n} of wires)if(on(a)&&on(b)){
      for(const p of [a,b,c,d])assert.ok(on(p)&&lift(p)>=.18&&lift(p)<=1.88);
      const slope=(lift(b)-lift(a))/Math.hypot(a[0]-b[0],a[2]-b[2]);
      assert.ok(Math.abs(Math.abs(slope)-1)<1e-6);
      if(slope>0)rising++;else falling++;
      assert.ok((a[2]-b[2])*n[0]+(b[0]-a[0])*n[2]>0);
    }
    assert.ok(rising>20&&rising===falling);
  }
  assert.ok(wires.length*2+poles.length*12<=1520);
  const brace=front.find(([,,w])=>w===.052)[0];
  const [x,z]=sidePoint(-5.75,5.6);
  assert.ok(Math.hypot(brace.x-x,brace.z-z)<1e-6);
});
