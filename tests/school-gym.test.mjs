import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {gymExit,gymViews,makeGym} from '../school-gym.js';

for(const compact of [true,false])test('Lower gym doorway, storage clearance and return to the gallery, compact='+compact,()=>{
  const saved=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(makeGym,compact);
    const floor=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
    // Look up through gaps in the trusses at the flat underside, both
    // folds and the roof between ribs. Check both ends of the hall too.
    for(const i of [-28,0,28])for(const s of [-1,1]){
      for(const [d,h] of [[0,11.307],[.03325,11.3335],[.065,11.36]]){
        const ray=new Raycaster(new Vector3(1.3,11.28,i*.385+s*d),new Vector3(0,1,0));
        assert.ok(Math.abs(ray.intersectObjects(meshes,false)[0].point.y-h)<.001);
      }
    }
    const hit=(x,y)=>new Raycaster(new Vector3(x,y,9.75),new Vector3(0,0,1),0,1.8)
      .intersectObjects(meshes,false)[0]?.point.z;
    // The skirting, tiled wall and horizontal wall trim must all end
    // before the opening. Test both sides just inside and outside.
    for(const y of [.055,1.58,2.38,2.395]){
      for(const x of [0,-.94,.94])assert.equal(hit(x,y),undefined);
      for(const x of [-.95,.95])assert.ok(hit(x,y)>11.26);
    }
    assert.ok(hit(0,2.405)>11.26);
    // Stage-right pier as seen from the court. Check the marker, the
    // downward-facing cabinet and the uncovered pier on the other side.
    const pier=(x,y)=>new Raycaster(new Vector3(x,y,-10.6),new Vector3(0,0,-1),0,.8)
      .intersectObjects(meshes,false)[0].point.z;
    assert.ok(Math.abs(pier(5.66,.35)+11.123)<.001);
    assert.ok(pier(5.66,4.64)>pier(5.66,4.24)&&pier(5.66,4.24)>-10.92);
    for(const y of [.35,4.24])assert.ok(Math.abs(pier(-5.66,y)+11.132)<.001);
    for(const s of [-1,1]){
      for(const x of [1.31,1.91,2.51])assert.ok(Math.abs(hit(x*s,1.55)-11.27)<.01);
      assert.ok(hit(3.42*s,1.6)>11.21&&hit(3.42*s,4.21)<10.27);
    }
    // The sloping reflection spans two panes behind the dark frame.
    for(const x of [0,.8925])assert.ok(Math.abs(hit(x,6.43)-11.185)<.001);
    for(const x of [.45,1.04])assert.ok(Math.abs(hit(x,6.43)-11.256)<.001);
    assert.ok(Math.abs(hit(.45,6.78)-11.262)<.001);
    assert.ok(Math.abs(hit(1.04,6.78)-11.256)<.001);
    assert.ok(Math.abs(hit(.45,6.04)-11.1875)<.001);
    // Walk from the actual sill margin across the centre circle to
    // the stage, then out to both ends and back past the benches.
    const p={x:0,z:11.16};
    function walk(x,z){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.1);
      for(let i=n;i>0;i--)floor.move(p,(x-p.x)/i,(z-p.z)/i);
      assert.ok(Math.hypot(p.x-x,p.z-z)<.001,'Blocked near '+[p.x,p.z]);
    }
    assert.ok(floor.safe(p.x,p.z)&&floor.safe(0,10.8));
    walk(0,9.64);walk(0,-8.42);
    for(const s of [-1,1]){
      walk(13.84*s,-8.42);walk(13.84*s,8.6);walk(0,8.6);walk(0,-8.42);
      assert.ok(!floor.safe(15*s,0)&&!floor.safe(8.38*s,9.54));
    }
    assert.ok(!floor.safe(0,-9.12));
    // The deck joints are staggered across the two rows.
    const deck=(x,z)=>new Raycaster(new Vector3(x,1.1,z),new Vector3(0,-1,0),0,.34)
      .intersectObjects(meshes,false)[0]?.point.y;
    for(const x of [-3.54,0,3.54]){
      assert.ok(Math.abs(deck(x,-9.25)-.789)<.001);
      assert.equal(deck(x,-10.5),undefined);
      for(const s of [-1,1])assert.ok(Math.abs(deck(x+s*.885,-10.5)-.789)<.001);
    }
    for(const x of [-1.77,1.77])assert.equal(deck(x,-9.25),undefined);
    const starts=[...gymViews.map(([x,,z])=>[x,z]),[-15,-8],[15,-8],
      [1.55,10.93],[-13,-10.6],[15.7,10.61],[-3.41,10.74],[9.06,-10.83],[7.17,-9.88]];
    for(let [x,z] of starts){
      for(let i=0;i<550&&z<11.05;i++){
        assert.ok(floor.safe(x,z)&&!(z>10.88&&Math.abs(x)<1.33&&Math.abs(x)>.606),'Compass directs into furniture near '+[x,z]);
        const [u,v]=gymExit(x,z)??[0,11.89],f=.058/Math.hypot(u-x,v-z);
        x+=(u-x)*f;z+=(v-z)*f;
      }
      assert.ok(Math.abs(x)<.62&&z>=11.05,'Missed the exit near '+[x,z]);
    }
    assert.equal(gymExit(0,10.8),undefined);
    // One batch holds the window glass, which follows the sky at night.
    assert.ok(meshes.length===9&&meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<18300);
  }finally{
    room?.dispose();
    if(saved)globalThis.document=saved;else delete globalThis.document;
  }
});
