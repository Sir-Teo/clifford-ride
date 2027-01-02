import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeInternationalHall} from '../school-international-hall.js';
import {makeSchoolRoom} from '../school-room.js';
import {floors,libraryFloor,frontZ} from '../international-plan.js';

for(const compact of [true,false])test('locker gallery in '+(compact?'compact':'full'),()=>{
  const old=globalThis.document,labels=[];
  const ctx=new Proxy({fillText(s){labels.push(s)}},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  let gallery;
  try{
    gallery=makeSchoolRoom(W=>makeInternationalHall(W,libraryFloor),compact);
    const meshes=gallery.scene.children.filter(o=>o.isMesh);
    // The fifth floor now carries the signed flight up to 608. The flight is its eighth
    // batch and adds the 2,300 triangles that the other galleries have.
    assert.ok(meshes.length<=8);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<13500);
    for(const m of meshes){
      const {position,uv}=m.geometry.attributes;
      assert.ok(position.array.every(Number.isFinite));
      if(uv)assert.ok(uv.array.every(Number.isFinite));
    }
    const sheets=meshes.filter(m=>m.material.map?.image.width===512);
    assert.equal(sheets.length,1);
    const uv=sheets[0].geometry.attributes.uv;
    assert.ok(uv.normalized&&uv.array instanceof Uint16Array);
    for(let i=0;i<uv.count;i++)
      assert.ok(uv.getX(i)>=0&&uv.getX(i)<=1&&uv.getY(i)>=0&&uv.getY(i)<=1);
    for(let i=534;i<=545;i++)assert.ok(labels.includes(String(i)));

    // Sample the chip above 540's pull from the aisle. The higher
    // tip is nearer the centre of the door. Its neighbours are intact.
    const face=(z,y)=>new Raycaster(new Vector3(3.77,y,z),new Vector3(1,0,0),0,.2)
      .intersectObjects(meshes,false)[0]?.point.x;
    for(const [z,y,x] of [[16.282,1.263,3.905],[16.294,1.284,3.905],
      [16.282,1.284,3.907],[16.598,1.263,3.907]])
      assert.ok(Math.abs(face(z,y)-x)<.0001,String([z,y,face(z,y)]));
    const {safe,clear}=gallery.floors[0];
    // Clear sight line to the chairs, clear turns at 510 and the stairs.
    for(const [x,z] of [[1.24,15.97],[1.41,15.31],[2.21,19.59],[3.14,14.7]]){
      assert.ok(safe(x,z)&&clear(x,z));
    }
    for(const x of [2.25,2.76,3.37]){
      for(let z=10.27;z<25.9;z+=.04)assert.ok(safe(x,z),String([x,z]));
    }
    for(const d of floors[libraryFloor])for(let x=1.26;x<4.36;x+=.04)
      assert.ok(safe(x,d.z-frontZ),'door '+d.no);
    // Plant, both seats, column, locker lip, bench and pipe.
    for(const [x,z] of [[.64,11.51],[4,12.46],[4,13.27],[4,13.927],
      [3.91,16.25],[3.98,19.12],[4.27,20.34]])assert.equal(safe(x,z),false,String([x,z]));
    assert.equal(clear(3.91,16.25),false);
  }finally{gallery?.dispose();globalThis.document=old}
});
