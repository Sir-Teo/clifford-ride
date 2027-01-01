import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {cafeViews,cafeteriaExit,makeCafeteria} from '../school-cafeteria.js';

for(const compact of [true,false])test('Cafeteria door, window aisle and serving counter, compact='+compact,()=>{
  const saved=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(makeCafeteria,compact);
    const floor=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
    const hit=(x,y,z,dir=-1)=>new Raycaster(new Vector3(x,y,z),new Vector3(dir,0,0),0,1.17)
      .intersectObjects(meshes,false)[0]?.point.x;
    // Check the actual clear opening, including the height of the skirting.
    for(const y of [.05,1.56,2.349]){
      for(const z of [.226,1,1.774])assert.equal(hit(-5.04,y,z),undefined);
      for(const z of [.224,1.776])assert.ok(hit(-5.04,y,z)>-5.9);
    }
    assert.ok(hit(-5.04,2.351,1)>-5.9);
    // The raised sash projects into the room, leaving an open slot beneath it.
    assert.ok(hit(5,1,7.42,1)<5.72&&hit(5,.899,7.42,1)>5.86);
    // Sweep both sides of each window hanger from the screen rim to
    // the central drop rod. The wall behind the fixture is at x=5.9.
    for(const z of [2.717,8.336]){
      for(const s of [-1,1])for(let i=0;i<=61;i++){
        const u=i*.004,y=u<.172?3.233+.03*u/.172:3.263-.116*(u-.172)/.072;
        assert.ok(hit(5,y,z+s*u,1)<5.64,'hanger at '+[z,s,u]);
      }
      for(let k=-6;k<=6;k++)assert.ok(Math.abs(hit(5,2.9,z+k*.037,1)-5.553)<.0001);
      for(let k=1;k<5;k++)assert.ok(Math.abs(hit(5,2.728+k*.066,z,1)-5.551)<.0001);
    }
    // Look between the flared slips. Each tumbler has a complete level lip
    // and an inset centre above the worktop, including the closing segment.
    for(const x of [-2.367,-.544,1.279,3.102])for(let i=0;i<5;i++){
      const z=2.275+i*1.554;
      const height=(u,v)=>new Raycaster(new Vector3(x+u,1,z+v),new Vector3(0,-1,0),0,.2)
        .intersectObjects(meshes,false)[0]?.point.y;
      assert.ok(Math.abs(height(0,0)-.862)<.001);
      assert.ok(Math.abs(height(.036,-.004)-.918)<.001);
      assert.ok(height(.038,.021)>.97);
    }
    assert.ok(!floor.safe(-4.613,4.81)&&!floor.safe(-2.93,1.87));
    // The serving dishes have a hollow centre and a level rim. Check
    // the closing segment as well as the two sides facing the aisles.
    for(const [i,z] of [4.137,4.876,5.55,6.1,6.81].entries()){
      const x=-4.793+.061*Math.cos(i*5.1);
      const top=(dx,dz)=>new Raycaster(new Vector3(x+dx,1.7,z+dz),new Vector3(0,-1,0),0,.3)
        .intersectObjects(meshes,false)[0].point.y;
      for(const s of [-1,1]){
        assert.ok(Math.abs(top(.154*s,-.009)-1.474)<.0001);
        assert.ok(Math.abs(top(.002*s,.001)-1.453)<.001);
        assert.ok(Math.abs(top(.173*s,0)-1.447)<.0001);
      }
    }
    const p={x:-5.62,z:1};
    function walk(x,z){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.108);
      for(let i=n;i>0;i--)floor.move(p,(x-p.x)/i,(z-p.z)/i);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.001,'Blocked near '+[p.x,p.z]);
    }
    assert.ok(floor.safe(p.x,p.z));
    walk(-4.12,1);walk(4.52,1);walk(4.52,9.7);walk(-3.55,9.7);
    walk(-3.55,1);walk(-5.53,1);walk(-5.53,9.7);
    for(const [u,,v] of [...cafeViews,[-5.54,0,8.7],[4.96,0,8.96],[-.74,0,9.45],[-1.85,0,.29]]){
      let {x,z}=floor.start(u,v);
      assert.ok(Math.hypot(u-x,v-z)<.15);
      for(let i=0;i<400&&(x> -5.55||Math.abs(z-1)>.4);i++){
        const [a,b]=cafeteriaExit(x,z)??[-6.81,1];
        const step=.089/Math.hypot(.8*(a-x),b-z);
        x+=(a-x)*step;z+=(b-z)*step;
        assert.ok(floor.safe(x,z),'Return from '+[u,v]+' blocked at '+[x,z]);
      }
      assert.ok(x<=-5.55&&Math.abs(z-1)<=.4);
    }
    assert.equal(meshes.length,8);
    // Includes the switches, sockets and other small wall fittings.
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<14800);
    const pixels=meshes.reduce((n,m)=>{
      const img=m.material.map?.image;
      return n+(img?img.width*img.height:0);
    },0);
    assert.ok(pixels<=2*256**2+464*288+896*96+(compact?640*568:1024*906));
  }finally{
    room?.dispose();
    if(saved===undefined)delete globalThis.document;
    else globalThis.document=saved;
  }
});
