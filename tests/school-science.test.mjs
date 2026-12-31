import assert from 'node:assert/strict';
import test from 'node:test';
import {DoubleSide,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeScience,scienceExit,scienceViews} from '../school-science.js';
import {makeSchoolRoom} from '../school-room.js';

function exhibit(compact){
  const before=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{
    return makeSchoolRoom(W=>{
      makeScience(W);
      // Include a metre of hall floor beyond the rear opening.
      W.plane('plain',-1.83,.01,6.62,1.7,1);
    },compact);
  }finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false])test('Science Lab passage, medals and exit bearings, compact='+compact,()=>{
  const room=exhibit(compact);
  try{
    const [floor]=room.floors,meshes=room.scene.children.filter(o=>o.isMesh);
    for(const m of meshes)m.material.side=DoubleSide;
    for(const d of [-1,1]){
      const ray=(x,y)=>new Raycaster(new Vector3(x,y,6.2-.44*d),new Vector3(0,0,d))
        .intersectObjects(meshes,false)[0]?.distance??Infinity;
      for(const x of [-2.67,-1.83,-.99])for(const y of [.12,1.6,2.39])assert.ok(ray(x,y)>.86);
      for(const [x,y] of [[-2.71,1.6],[-.95,1.6],[-1.83,2.43]])assert.ok(ray(x,y)<.48);
    }
    // The luminous strips of the shallow and deep cases face the
    // gallery through glass, with no metal backing in front of them.
    const opaque=meshes.filter(m=>!m.material.transparent);
    for(const [x,y,z] of [[.323,2,.09],[.786,1.741,.09],[1.559,2,.15],[2.043,1.736,.15]]){
      const hit=new Raycaster(new Vector3(x,y,.3),new Vector3(0,0,-1))
        .intersectObjects(opaque,false)[0];
      assert.ok(Math.abs(hit.point.z-z)<.0001&&hit.object.material.isMeshBasicMaterial);
    }
    // The teaching wall poster must be visible after stepping through
    // the glass leaves, including both columns closest to the board.
    const entry=new Vector3(-1.83,1.62,-.9);
    for(const z of [-6.5,-5.9])for(const y of [1.41,2.42]){
      const dir=new Vector3(-4.309,y,z).sub(entry).normalize();
      const hit=new Raycaster(entry,dir).intersectObjects(opaque,false)[0];
      assert.equal(hit.object.material.map?.image.width,384);
      assert.ok(Math.abs(hit.point.x+4.309)<.001);
    }
    // Sight straight at the model house above its blue platform.
    // The arch narrows toward the crown, exposing the blocks on both sides.
    const house=(x,y)=>new Raycaster(new Vector3(-1.242+x,y,-5.4),new Vector3(0,0,-1),0,.4)
      .intersectObjects(meshes,false)[0]?.point.z;
    for(const s of [-1,1]){
      assert.ok(Math.abs(house(s*.06,1.4)+5.683)<.0001);
      assert.ok(Math.abs(house(s*.02,1.52)+5.683)<.0001);
      assert.ok(Math.abs(house(s*.057,1.52)+5.6855)<.0001);
    }
    // Clear the open leaf before turning towards the model at the back.
    const walker={x:-1.83,z:2};
    for(const [x,z] of [[-1.83,-1.5],[-1.31,-1.5],[-1.31,-5.03],[-1.31,-1.5],[-1.83,-1.5],[-1.83,2]]){
      const n=Math.ceil(Math.hypot(x-walker.x,z-walker.z)/.07);
      for(let k=n;k>0;k--)floor.move(walker,(x-walker.x)/k,(z-walker.z)/k);
      assert.ok(Math.hypot(x-walker.x,z-walker.z)<.001);
    }
    // The two trailing camera offsets must clear the glass doors and
    // their pull handles in either direction as well as the outer jambs.
    for(let z=-1.9;z<6.77;z+=.02){
      assert.ok(floor.safe(-1.83,z),'walking at '+z);
      for(const x of [-2.19,-1.47])assert.ok(floor.safe(x,z,true),'camera at '+[x,z]);
    }
    assert.equal(scienceViews.length,13);
    const starts=scienceViews.map(([x,,z])=>{
      assert.ok(floor.safe(x,z)&&floor.safe(x,z,true),'obstructed view at '+[x,z]);
      return floor.start(x,z);
    });
    // Exercise the bench ends, centre aisle and space behind the bridge.
    for(const [x,z] of [[-4,-1.12],[-2.56,-3.62],[3.925,-6.194],[1.35,-6.14],[1.35,-1.81],[-3.87,5.65]]){
      assert.ok(floor.safe(x,z));
      starts.push({x,z});
    }
    for(let {x,z} of starts){
      for(let i=0;i<600&&z<6.42;i++){
        const [u,v]=scienceExit(x,z)??[-1.83,6.54],a=Math.atan2(u-x,z-v);
        x+=.056*Math.sin(a);z-=.056*Math.cos(a);
        assert.ok(floor.safe(x,z),'blocked at '+[x,z]);
      }
      assert.ok(z>=6.42&&Math.abs(x+1.83)<.5,'exit bearing at '+[x,z]);
    }
    let medals=0,pixels=0,triangles=0;
    for(const m of meshes){
      const image=m.material.map?.image,pos=m.geometry.attributes.position;
      if(image)pixels+=image.width*image.height;
      if(image?.width===896&&image.height===480)
        for(let i=0;i<pos.count;i++)if(Math.abs(pos.getX(i)-4.186)<.0001)medals++;
      triangles+=m.geometry.index.count/3;
    }
    assert.equal(medals,26*4);
    assert.ok(meshes.length<=14&&pixels<=(compact?2179840:2671360));
    assert.ok(triangles<=(compact?26450:27170));
  }finally{room.dispose()}
});
