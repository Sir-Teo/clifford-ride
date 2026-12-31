import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeMusic,musicViews,musicExit} from '../school-music.js';
import {makeSchoolRoom} from '../school-room.js';

for(const compact of [true,false])test('Lower Elementary music room, compact='+compact,()=>{
  const old=globalThis.document,grad={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>grad},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(W=>{
      makeMusic(W);
      // A flush hall entrance. Keep the room mask on the same 1/16 m grid.
      W.plane('plain',-4.705,0,1.46,1.16,1.66);
    },compact);
    const floor=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
    assert.equal(musicViews.length,9);
    assert.ok(meshes.length<=11&&meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<19200);
    // Look at both speakers from the rug. The centres close above the
    // grille and the grille samples the strip beside the laptop meters.
    for(const x of [-3.043,-1.845]){
      const front=(u,y)=>new Raycaster(new Vector3(x+u,y,7),new Vector3(0,0,1),0,.2)
        .intersectObjects(meshes,false)[0];
      const grille=front(.087,1.116);
      assert.ok(grille.uv.x>.82&&grille.uv.y<.36);
      assert.equal(grille.object.material.map.image.width,320);
      for(const y of [1.053,1.192])assert.ok(grille.point.z-front(.0006,y).point.z>.019);
    }
    // The pleats face the rug, stop at the sill and widen below the rail.
    for(const z of [4.953,7.133]){
      const fold=(u,y)=>new Raycaster(new Vector3(3.61,y,z+u),new Vector3(1,0,0),0,.15)
        .intersectObjects(meshes,false)[0];
      assert.ok(!fold(0,.77)&&fold(0,.91));
      assert.ok(fold(.164,1)&&!fold(.164,3));
      assert.ok(fold(.021,1.2).distance>fold(0,1.2).distance+.04);
    }
    for(const m of meshes)m.material.side=DoubleSide;
    const hit=(p,d,l)=>new Raycaster(new Vector3(...p),new Vector3(...d),0,l).intersectObjects(meshes,false)[0];
    const opening=(y,z)=>hit([-4.55,y,z],[1,0,0],.8);
    for(const y of [.06,.91,1.57,2.45]){
      for(const z of [.64,1.46,2.28])assert.ok(!opening(y,z),'opening '+[y,z]);
      for(const z of [.62,2.3])assert.ok(opening(y,z),'jamb '+[y,z]);
    }
    assert.ok(opening(2.47,1.46));
    assert.ok(hit([-2.671,1.039,6.64],[0,0,1],.19),'desktop microphone');
    assert.ok(hit([2.225,.8,7.351],[0,-1,0],.16),'drum head');
    // Across the blue cupboard from left to right, the red drum widens
    // toward the pale rim, then two baskets have contents above the lip.
    const height=z=>hit([3.315,1.25,z],[0,-1,0],.5).point.y;
    assert.ok(Math.abs(height(2.428)-1.007)<.001);
    const side=y=>hit([2.99,y,2.428],[1,0,0],.45).point.x;
    assert.ok(side(.995)<side(.87)-.03);
    for(const z of [2.847,3.22]){
      assert.ok(height(z)>1.01);
      assert.ok(Math.abs(height(z+.125)-.967)<.001);
    }
    // Look across the rug. Daylight passes under the middle panel,
    // while the two pedestal fronts reach down beside the opening.
    const desk=(y,z)=>hit([1.92,y,z],[1,0,0],1);
    assert.ok(!desk(.25,5.53));
    for(const z of [5.044,6.016])assert.ok(desk(.08,z));
    assert.ok(desk(.69,5.53).distance<desk(.45,5.53).distance-.03);
    const p={x:-4.52,z:1.46};
    floor.move(p,5.52,0);
    assert.ok(Math.abs(p.x-1)<.001,'straight across the rug from the corridor');
    // Shots can be composed from above an instrument. Start the visitor
    // on nearby clear floor and verify a return without sliding off props.
    for(const [x,,z] of musicViews){
      const q=floor.start(x,z);
      assert.ok(q,'walkable position near '+[x,z]);
      for(let j=0;j<400&&q.x> -4.25;j++){
        const [X,Z]=musicExit(q.x,q.z)??[-4.465,1.46],d=.056/Math.hypot(X-q.x,Z-q.z);
        q.x+=(X-q.x)*d;q.z+=(Z-q.z)*d;
        assert.ok(floor.safe(q.x,q.z),'route from '+[x,z]+' past '+[q.x,q.z]);
      }
      assert.ok(q.x<=-4.25&&Math.abs(q.z-1.46)<.5,'clear return from '+[x,z]);
    }
  }finally{room?.dispose();globalThis.document=old}
});
