import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeCA} from '../school-ca.js';
import {makeFitness} from '../school-fitness.js';
import {makeStudio} from '../school-dance.js';
import {makeBadminton} from '../school-badminton.js';
import {makeScience} from '../school-science.js';
import {makeRobotics} from '../school-robotics.js';

// Every switch and socket plate must face open air. A plate behind a
// cupboard, a pier or a door frame is wasted and a floating one is wrong.
for(const [name,make,least] of [['CA',makeCA,2],['fitness',makeFitness,3],['dance',makeStudio,2],
  ['badminton',makeBadminton,1],['science',makeScience,1],['robotics',makeRobotics,2]])
test('wall plates sit on a wall in clear view: '+name,()=>{
  const previous=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
    getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  const plates=[];
  let room;
  try{
    room=makeSchoolRoom(W=>make({...W,
      panel(m,x,y,z,w,h,yaw=0,c,...rest){
        if(c==='#f1efe6'&&h<.1)plates.push([x,y+h/2,z,Math.sin(yaw),Math.cos(yaw)]);
        return W.panel(m,x,y,z,w,h,yaw,c,...rest);
      },
      turn(x,z,quarter){
        for(const p of plates){
          const [u,,v,s,c]=p;
          p[0]=x+(quarter?v:-u);p[2]=z-(quarter?u:v);
          p[3]=quarter?c:-s;p[4]=quarter?-s:-c;
        }
        return W.turn(x,z,quarter);
      }
    }),true);
    assert.ok(plates.length>=least,name+' has '+plates.length);
    const meshes=room.scene.children.filter(m=>m.isMesh);
    for(const [x,y,z,s,c] of plates){
      const at=new Vector3(x,y,z),n=new Vector3(s,0,c);
      const front=new Raycaster(at.clone().addScaledVector(n,.3),n.clone().negate(),0,.5).intersectObjects(meshes,false);
      assert.ok(front.length&&front[0].distance>.29,'covered at '+[x,y,z].map(v=>v.toFixed(2)));
      assert.ok(front.some(h=>h.distance>.301&&h.distance<.335),'floating at '+[x,y,z].map(v=>v.toFixed(2)));
    }
  }finally{room?.dispose();globalThis.document=previous}
});
