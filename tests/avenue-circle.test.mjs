import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin} from '../mesh-buffer.js';
import {avenuePalms,avenueCircle,insideBeds} from '../avenue-circle.js';
import {ground,setData} from '../world.js';
import data from '../data/world.json' with {type:'json'};

setData(data);
const buffers={},walls=[],posts=[];
avenueCircle({ground,lin,buf:m=>buffers[m]??=new Buf(),cyl(){},box(){},walls,
  solid:(x,z)=>posts.push([x,z])});
const radius=(x,z)=>Math.hypot(x+138.6,z-87);

test('the perimeter belt leaves space for the five existing lamps and the carriageway',()=>{
  const palms=avenuePalms();
  assert.equal(palms.length,48);
  const lamps=data.items.filter(([x,z,k])=>k===3&&radius(x/10,z/10)<38);
  assert.equal(lamps.length,5);
  for(const {x,z,k,c,azimuth,stretch} of palms){
    assert.equal(k,1);
    assert.ok(c.length===3&&Number.isFinite(azimuth)&&stretch>1);
    assert.ok(radius(x,z)>33.8&&radius(x,z)<34.5);
    for(const [u,v] of lamps)assert.ok(Math.hypot(x-u/10,z-v/10)>2.7);
    for(const [u,v] of posts)assert.ok(Math.hypot(x-u,z-v)>1);
    assert.ok(!insideBeds(x,z));
  }
  assert.equal(posts.length,6);
  assert.ok(posts.every(p=>radius(...p)<36));
});

test('the reflecting pool clears the sloping terrain and the rim blocks entry on every side',()=>{
  const {yueWater:water}=buffers;
  const y=water.P[1];
  for(let i=0;i<water.nv;i++){
    const [x,h,z]=water.P.subarray(i*3,i*3+3);
    assert.equal(h,y);
    assert.ok(y>ground(x,z)+.07&&insideBeds(x,z));
  }
  const rim=walls.filter(([x,z])=>radius(x,z)<17.2);
  assert.equal(rim.length,96);
  for(const [i,[x,z,u,v]] of rim.entries()){
    const [X,Z]=rim[(i+1)%rim.length];
    assert.ok(Math.abs(radius(x,z)-17.12)<.001&&Math.hypot(u-X,v-Z)<.001);
  }
  let triangles=0;
  for(const b of Object.values(buffers)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    triangles+=b.ni/3;
  }
  assert.ok(triangles<3300);
});

test('each chevron board clears the main pole and lands on both feet',()=>{
  const legs=[];
  avenueCircle({ground,lin,buf:()=>new Buf(),cyl:(m,x,y,z,r,h,color)=>{
    if(color==='#343c39')legs.push({x,y,z,r,h});
  },box(){},walls:[],solid(){}});
  assert.equal(legs.length,12);
  const {P,nv}=buffers.metal;
  for(let j=0;j<legs.length;j+=3){
    const pole=legs[j],c=(pole.x+138.6)/35.36,s=(pole.z-87)/35.36;
    const y=ground(pole.x,pole.z),panel=[];
    for(let i=0;i<nv;i++){
      const x=P[3*i]-pole.x,z=P[3*i+2]-pole.z,h=P[3*i+1]-y;
      if(Math.hypot(x,z)<1.2&&h<1)panel.push([s*x-c*z,h,c*x+s*z]);
    }
    // Two faces and five pairs of chevron strips.
    assert.equal(panel.length,48);
    const [left,bottom,back]=[0,1,2].map(k=>Math.min(...panel.map(p=>p[k])));
    const [right,top,front]=[0,1,2].map(k=>Math.max(...panel.map(p=>p[k])));
    assert.ok(left>pole.r&&bottom>.5&&top<1);
    assert.ok(Math.abs((right-left)/.852-1.26)<.02);
    for(const leg of legs.slice(j+1,j+3)){
      const x=leg.x-pole.x,z=leg.z-pole.z,u=s*x-c*z,d=c*x+s*z;
      assert.ok(u>left+leg.r&&u<right-leg.r);
      assert.ok(d+leg.r>back&&d+leg.r<front);
      assert.ok(leg.y+leg.h>y+bottom&&leg.y+leg.h<y+top);
    }
  }
});
