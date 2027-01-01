import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeLibrary,libraryExit,libraryViews} from '../school-library.js';

for(const compact of [true,false])test('Lower Elementary library entrance, shelf routes and reading rug, compact='+compact,()=>{
  const saved=globalThis.document,gradient={addColorStop(){}},words=[];
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
    fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(makeLibrary,compact);
    const floor=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
    const hit=(y,z)=>new Raycaster(new Vector3(-6.77,y,z),new Vector3(1,0,0),0,1)
      .intersectObjects(meshes,false).length;
    for(const y of [.057,1.58,2.45]){
      for(const z of [6.645,7.51,8.375])assert.equal(hit(y,z),0);
      for(const z of [6.615,8.405])assert.ok(hit(y,z));
    }
    assert.ok(hit(2.47,7.51));
    // Two vent columns, a break in each run, slots and a lower seam.
    const cabinet=(y,z)=>new Raycaster(new Vector3(-5,y,z),new Vector3(-1,0,0),0,.3)
      .intersectObjects(meshes,false)[0].point.x;
    for(const s of [-1,1]){
      const z=6.007+s*.286;
      for(const y of [1.2,1.349,1.949])assert.ok(Math.abs(cabinet(y,z)+5.272)<.0001);
      for(const y of [.79,1.669])assert.ok(Math.abs(cabinet(y,z)+5.276)<.0001);
    }
    assert.ok(Math.abs(cabinet(.5,6.007)+5.272)<.0001);
    // Two staggered round decorations, with plain outer end panels.
    const end=(x,y)=>new Raycaster(new Vector3(x,y,4.6),new Vector3(0,0,-1),0,.2)
      .intersectObjects(meshes,false)[0].point.z;
    for(const [x,y] of [[-.31,1.39],[1.36,1.24]]){
      assert.ok(end(x,y) > 4.455 && end(x+.12,y) > 4.452);
      assert.ok(Math.abs(end(x,y-.22)-4.448)<.0001);
      assert.ok(Math.abs(end(x+.14,y+.14)-4.442)<.0001);
    }
    for(const x of [-4.41,-2.86,3.61])assert.ok(Math.abs(end(x,1.22)-4.442)<.0001);
    // The table edge has clear space underneath. Check each dark
    // support from the centre, and the pale top between the books.
    for(const [x,z,r] of [[-3.312,6.14,.609],[.684,6.11,.609],[3.934,12.21,.72]]){
      const down=new Raycaster(new Vector3(x,1,z),new Vector3(0,-1,0),0,.97)
        .intersectObjects(meshes,false);
      assert.ok(down.length>0&&down.every(h=>Math.abs(h.point.y-.698)<.0001));
      for(let i=0;i<3;i++){
        const a=2*i*Math.PI/3,dir=new Vector3(Math.sin(a),0,Math.cos(a));
        const leg=new Raycaster(new Vector3(x,.35,z),dir,0,r).intersectObjects(meshes,false)[0];
        assert.ok(leg.distance>r*.64-.04&&leg.distance<r*.64-.03);
      }
    }
    // On the chair nearest the rug the small oval sits just proud
    // of the back, with the dark detail confined below the midpoint.
    const d=Math.SQRT1_2,back=y=>new Raycaster(new Vector3(.684+d*1.1,y,6.11+d*1.1),
      new Vector3(-d,0,-d),0,.18).intersectObjects(meshes,false)[0].distance;
    assert.ok(Math.abs(back(.672)-back(.599)-.003)<.0001);
    // Walk in across the rug, then turn past the two tables to each aisle.
    const p={x:-5.7,z:7.51};
    function walk(x,z){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.085);
      for(let i=n;i>0;i--)floor.move(p,(x-p.x)/i,(z-p.z)/i);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.001,'Blocked near '+[p.x,p.z]);
    }
    assert.ok(floor.safe(p.x,p.z));
    walk(-4.526,7.51);walk(-4.526,6.007);walk(-4.526,7.51);
    walk(4.95,7.51);walk(-1.34,7.51);walk(-1.34,4.86);
    const aisles=[-5.1,-3.65,-1.34,.53,2.84,4.66];
    for(const x of aisles){walk(x,4.86);walk(x,.54);walk(x,4.86)}
    // Check the arrow with no sliding. It should keep feet off the
    // furniture even around the pillars and between chair backs.
    const starts=[...libraryViews.map(([x,,z])=>[x,z]),...aisles.map(x=>[x,.54]),
      [-4.99,12.89],[2.39,12.41],[-3.31,5.12],[.68,7.1],[2.16,3.53]];
    for(let [x,z] of starts){
      for(let i=0;i<400&&x> -5.72;i++){
        assert.ok(floor.safe(x,z),'Exit route blocked near '+[x,z]);
        const [u,v]=libraryExit(x,z)??[-6.42,7.51],step=.057/Math.hypot(u-x,v-z);
        x+=(u-x)*step;z+=(v-z)*step;
      }
      assert.ok(x<=-5.72&&Math.abs(z-7.51)<.57,'Missed the entrance near '+[x,z]);
    }
    for(const z of [8.87,9.62,10.25,10.88])assert.ok(!floor.safe(-5.07,z));
    for(let i=1;i<=10;i++)assert.equal(words.filter(t=>t===i).length,3);
    assert.ok(words.includes('WE GO BANANAS FOR BOOKS'));
    const spines=meshes.find(m=>m.material.map?.image.height===192);
    assert.equal(spines.geometry.index.count,3130*6);
    // Includes the grilles, speaker and hanging in the gallery photographs.
    assert.ok(meshes.length<=10&&meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<=34360);
  }finally{
    room?.dispose();
    if(saved)globalThis.document=saved;else delete globalThis.document;
  }
});
