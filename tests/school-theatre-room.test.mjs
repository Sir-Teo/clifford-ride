import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeTheatreRoom,theatreViews,theatreExit} from '../school-theatre-room.js';
import {makeSchoolRoom} from '../school-room.js';
import {roomFloor,walkLevels} from '../school-walk.js';

for(const compact of [true,false])test('Presentation Theatre west door and stepped return, compact='+compact,()=>{
  const old=globalThis.document,grad={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(W=>{
      makeTheatreRoom(W);
      // Extend only the floor to represent the top landing of the portico.
      W.plane('plain',-6.955,0,2.11,1.5,1.55);
    },compact,walkLevels('theatre'));
    const meshes=room.scene.children.filter(m=>m.isMesh);
    assert.ok(meshes.length<=15);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<(compact?28050:30350));
    const pixels=meshes.map(m=>m.material.map?.image).filter(Boolean);
    assert.ok(pixels.reduce((n,t)=>n+t.width*t.height,0)<=(compact?1328704:2165312));
    for(const m of meshes)m.material.side=DoubleSide;
    const ray=(x,y,z,d,t)=>new Raycaster(new Vector3(x,y,z),new Vector3(...d),0,t)
      .intersectObjects(meshes,false)[0];
    const entry=(y,z)=>ray(-6.5,y,z,[1,0,0],.66);
    for(const x of [.737,1.411]){
      const brace=y=>ray(x,y,3.41,[0,0,1],.35);
      assert.ok(Math.abs(brace(.112).point.z-3.625)<.001);
      assert.ok(!brace(.07)&&!brace(.15));
    }
    // Sight along the slim gap beside a folded seat. The shared upright
    // and the pivot still have their full depth with the closed ends gone.
    for(const s of [-1,1]){
      const rail=(x,y)=>ray(s*x,y,8.55,[0,0,1],.55).point.z;
      assert.ok(Math.abs(rail(.581,.25)-8.88)<.001);
      assert.ok(Math.abs(rail(.611,.3825)-8.9435)<.001);
    }
    for(const y of [.06,1.61,2.34]){
      for(const z of [1.34,2.11,2.88])assert.ok(!entry(y,z),'doorway '+[y,z]);
      for(const z of [1.33,2.89])assert.ok(entry(y,z),'jamb '+[y,z]);
    }
    assert.ok(entry(2.36,2.11),'transom');
    const glass=y=>ray(.22,y,13.87,[0,0,1],.65).point.z;
    assert.ok(glass(2.35)<glass(2.7)-.09&&glass(2.2)>glass(2.35)+.12,'tilted sash and gap');
    const p={x:-6.69,y:0,z:2.11},floor=roomFloor('theatre',room.floors,p);
    const path=[[0,2.11,0],[0,8.11,0],[0,13.67,.595],[4.94,13.67,.595]];
    for(const [x,z,Y] of [...path,...path.slice(0,-1).reverse(),[-6.69,2.11,0]]){
      for(let i=Math.ceil(Math.hypot(p.x-x,p.z-z)/.13);i>0;i--){
        const y=p.y;
        floor.move(p,(x-p.x)/i,(z-p.z)/i);
        assert.ok(Math.abs(y-p.y)<.06&&floor.safe(p.x,p.z),'stair height '+[p.x,p.z]);
      }
      assert.ok(Math.hypot(p.x-x,p.z-z,p.y-Y)<.01,'blocked '+[x,z,p.x,p.y,p.z]);
    }
    assert.equal(theatreViews.length,6);
    assert.equal(theatreExit(-5.55,2.11,0),undefined);
    const aisles=[-4.74,-2.18,2.18,4.74].map(x=>[x,0,6.9]);
    for(const [x,y,z] of [...theatreViews,...aisles,[4.94,2.1,13.67],[-4.94,2.1,13.67]]){
      Object.assign(p,{x,y:y>2?.595:0,z});
      assert.ok(floor.safe(x,z),'view '+[x,z]);
      for(let i=0;i<400&&p.x> -6.3;i++){
        const [X,Z]=theatreExit(p.x,p.z,p.y)??[-6.69,2.11];
        const scale=.073/Math.hypot(X-p.x,Z-p.z);
        floor.move(p,(X-p.x)*scale,(Z-p.z)*scale);
      }
      assert.ok(p.x<=-6.3,'compass route from '+[x,z]+' stopped at '+[p.x,p.z]);
    }
  }finally{
    room?.dispose();
    if(old)globalThis.document=old;else delete globalThis.document;
  }
});
