import assert from 'node:assert/strict';
import test from 'node:test';
import {DoubleSide,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeLowerRoom,makeOpenLowerRoom} from '../school-lower-room.js';

function room(draw,compact){
  const previous=globalThis.document,gradient={addColorStop(){}};
  const context=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(target,key)=>target[key]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>context})};
  try{return makeSchoolRoom(draw,compact)}
  finally{if(previous)globalThis.document=previous;else delete globalThis.document}
}

for(const compact of [true,false]){
  test('lower school door connects the landing to the rug only in the open variant, compact='+compact,()=>{
    for(const draw of [makeLowerRoom,makeOpenLowerRoom]){
      const {scene,floors:[floor],dispose}=room(draw,compact);
      const open=draw===makeOpenLowerRoom;
      const walls=scene.children.filter(m=>m.isMesh);
      for(const m of walls)m.material.side=DoubleSide;
      // Look from the rug through each low back. The shoulders narrow
      // below the crown, with daylight between the two central slats.
      for(let i=0;i<5;i++){
        const z=(open?2.37:2.289)+i*.419;
        const hit=(u,y)=>new Raycaster(new Vector3(-4.15,y,z+u),new Vector3(-1,0,0),0,.16)
          .intersectObjects(walls,false).length>0;
        assert.ok(hit(0,.734)&&!hit(0,.62));
        for(const d of [-1,1]){
          assert.ok(hit(.12*d,.71)&&!hit(.15*d,.74));
          assert.ok(hit(.059*d,.62));
        }
      }
      assert.ok(walls.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<20500);
      const clear=(z,y)=>!new Raycaster(new Vector3(-5.04,y,z),new Vector3(1,0,0),0,.52)
        .intersectObjects(walls,false).length;
      for(const z of [.811,1.46,2.109])for(const y of [.05,1.36,2.399])assert.equal(clear(z,y),open,[z,y].join());
      for(const z of [.79,2.13,8.68])assert.equal(clear(z,1.38),false);
      assert.equal(clear(1.46,2.41),false);
      for(const z of [1.3,1.46,1.67]){
        const pos={x:-5.04,z};
        assert.equal(floor.safe(pos.x,z),open);
        if(open){
          floor.move(pos,5.04,0);
          assert.ok(Math.abs(pos.x)<.001);
          floor.move(pos,-5.04,0);
          assert.ok(Math.abs(pos.x+5.04)<.001);
        }
      }
      dispose();
    }
  });
}
