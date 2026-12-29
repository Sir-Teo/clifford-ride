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
