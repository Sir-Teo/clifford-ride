import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {berths,hull} from '../lake-marina.js';
import {lakeRecreation,promenadeRail,beachWidth} from '../lake-recreation.js';

W.setData(data);W.prepRoads();
const [height,ring,holes]=W.D.water.find(q=>q[3]==='祈福湖');
const level=height/100,lake=W.pts(ring),island=W.pts(holes[0]);
const boats=berths(W.rng);

test('all 24 boats clear the bank, the fingers and each other',()=>{
  assert.equal(boats.length,24);
  assert.equal(new Set(boats.map(b=>b.finger)).size,6);
  for(const [i,b] of boats.entries()){
    const {s,t,point,finger}=b;
    assert.ok(finger-s>.455+.8);
    assert.ok(Math.abs(t)>1.7+1.37);
    for(const [u,v] of hull){
      const [x,z]=point(u,v);
      assert.ok(W.inside(lake,x,z)&&!W.inside(island,x,z));
      assert.ok(W.ground(x,z)<level-.24);
    }
    for(const q of boats.slice(i+1))assert.ok(Math.abs(q.s-s)>1.6||Math.abs(q.t-t)>2.98);
  }
});

function draw(compact){
  const buffers={},tents=[],houses=[],poles=[],posts=[],walls=[],feet=[];
  const noop=()=>{},pen=new Proxy({},{get:()=>noop});
  let pixels=0;
  const site={...W,compact,mats:{},walls,V:(...args)=>new Vector3(...args),
    buf:m=>buffers[m]??=new W.Buf(),water:noop,put:noop,at:noop,pool:noop,
    inBld:()=>false,beam:noop,speck:noop,solid:noop,
    box:(m,x,y,z,w,h,d)=>{
      assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
      if(m==='white'&&w===.14)posts.push([x,y,z]);
    },
    patch:(x,z,X,Z,d,paint)=>{pixels+=Math.round((X-x)*d)*Math.round((Z-z)*d);paint(pen,X-x,Z-z)},
    hip:(...a)=>houses.push(a),pavilion:(...a)=>tents.push(a),
    cyl:(m,x,y,z,r,h)=>{
      assert.ok(h>0);
      if(m==='white'&&r===.049)poles.push([x,y,z]);
      if(m==='plain'&&(r===.107||r===.083))feet.push([x,y,z]);
    }};
  lakeRecreation(site,level);
  for(const [i,a] of lake.entries())if(a[0]>536&&a[1]>700&&a[1]<790)
    promenadeRail(site,a,lake[i+1],level);
  return {buffers,tents,houses,poles,posts,feet,walls,pixels};
}
test('both settings keep the same waterline, shelters, dock piles and crossings',()=>{
  const full=draw(false),compact=draw(true);
  for(const k of ['tents','houses','poles','posts','feet','walls'])assert.deepEqual(compact[k],full[k]);
  assert.ok(compact.pixels<64000&&compact.pixels<full.pixels*.42);
  assert.equal(full.houses.length,6);
  assert.equal(full.tents.length,2);
  assert.equal(full.feet.length,38);
  for(const q of Object.values(full.buffers)){
    assert.ok(q.P.subarray(0,q.nv*3).every(Number.isFinite));
    assert.ok(q.I.subarray(0,q.ni).every(v=>v<q.nv));
  }
  const fleet=full.buffers.lakeFleet;
  assert.ok(fleet.nv<6000);
  for(const {point} of boats){
    const [x,z]=point(0,0);
    let high=-Infinity,low=Infinity;
    for(let i=0;i<fleet.nv*3;i+=3){
      if(Math.hypot(fleet.P[i]-x,fleet.P[i+2]-z)>1.65)continue;
      const h=fleet.P[i+1]-level;
      high=Math.max(high,h);low=Math.min(low,h);
    }
    assert.ok(high>.36&&low<-.22);
  }
  assert.ok(full.posts.length>40);
  for(const [x,y,z] of full.posts){
    assert.ok(y>W.ground(x,z)&&Math.hypot(x-562,z-795)>6.42);
  }
});

test('the beach follows the traced island and the umbrellas meet the sand',()=>{
  assert.deepEqual(beachWidth(555),[330,354]);
  const {poles,buffers,tents}=draw(true);
  assert.equal(poles.length,6);
  for(const [x,y,z] of poles){
    assert.ok(W.inside(island,x,z));
    assert.ok(y+.17>level&&y+.17>W.ground(x,z));
  }
  for(const [x,z,,,,,,base] of tents)assert.ok(base>W.ground(x,z));
  const {P,I,ni}=buffers.plain;
  let area=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=Array.from(I.subarray(i,i+3),j=>j*3);
    if(P[a]>360||P[a+2]>580)continue;
    const x=(P[a]+P[b]+P[c])/3,z=(P[a+2]+P[b+2]+P[c+2])/3;
    const [left,right]=beachWidth(z);
    if(x<=left||x>=right||z>=578)continue;
    const y=(P[a+1]+P[b+1]+P[c+1])/3;
    assert.ok(y>W.ground(x,z)+.078);
    area+=Math.abs((P[b]-P[a])*(P[c+2]-P[a+2])-(P[c]-P[a])*(P[b+2]-P[a+2]))/2;
  }
  assert.ok(area>785&&area<1000,area);
});
