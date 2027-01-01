import test from 'node:test';
import assert from 'node:assert/strict';
import {Color,Raycaster,Vector3,DoubleSide} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {switches,sockets,exitSign,eyeChart,firstAid,clock,grille,speaker} from '../school-room-fittings.js';
import {makeAtrium} from '../school-atrium.js';
import {makeClinic} from '../school-clinic.js';
import {makeCafeteria} from '../school-cafeteria.js';
import {makeStacks} from '../school-stacks.js';
import {workBoard} from '../school-fittings.js';

// Make a room with a canvas that only records text and the picture tags.
function build(draw,compact=true,levels){
  const before=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{return makeSchoolRoom(draw,compact,levels)}
  finally{if(before)globalThis.document=before;else delete globalThis.document}
}
const meshes=room=>room.scene.children.filter(m=>m.isMesh);

test('wall fittings stay within arm\'s depth of each wall and face the room',()=>{
  for(const [yaw,n] of [[0,[0,0,1]],[Math.PI,[0,0,-1]],[Math.PI/2,[1,0,0]],[-Math.PI/2,[-1,0,0]]]){
    const out=new Vector3(...n),along=new Vector3(out.z,0,-out.x);
    for(const [fit,y,depth] of [[switches,1.3,.02],[sockets,.3,.02]]){
      const room=build(W=>fit(W,0,0,yaw,2));
      const all=meshes(room);
      const hit=new Raycaster(out.clone().addScaledVector(along,.03).add(new Vector3(0,y+.045,0)),out.clone().negate())
        .intersectObjects(all,false)[0];
      assert.ok(hit&&Math.abs(1-hit.distance)<depth,fit.name+' faces '+n);
      room.dispose();
    }
    const room=build(W=>{
      exitSign(W,0,2.6,0,yaw);eyeChart(W,1,1.16,0,yaw);firstAid(W,2,1.3,0,yaw);
      clock(W,3,2.5,0,yaw);grille(W,4,3.5,0,yaw);speaker(W,5,3.3,0,yaw);
    });
    // Nothing reaches behind the wall or more than 30 cm into the room.
    for(const m of meshes(room)){
      const p=m.geometry.attributes.position,v=new Vector3();
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i);
        const k=v.dot(out),u=Math.round(v.dot(along));
        if(n[0])continue;
        assert.ok(k>-.001&&k<.3,'depth '+k+' at '+u);
      }
    }
    room.dispose();
  }
});

test('new fittings reuse the plain, metal and glow batches',()=>{
  const room=build(W=>{for(const f of [switches,sockets])f(W,0,0,0,2);exitSign(W,0,2.6,0,0);eyeChart(W,1,1,0,0);firstAid(W,2,1,0,0);clock(W,3,2,0,0);grille(W,4,3,0,0);speaker(W,5,3,0,0)});
  assert.equal(meshes(room).length,3);
  assert.ok(meshes(room).every(m=>!m.material.map));
  room.dispose();
});

test('neighbouring work boards start on different sheets and keep the whole atlas',()=>{
  const seen=[];
  const room=build(W=>{
    const panel=W.panel;
    W={...W,panel:(m,x,y,z,w,h,yaw,c,uv)=>{if(m==='projects')seen.push([x,w,uv[0][0],uv[1][0]]);panel(m,x,y,z,w,h,yaw,c,uv)}};
    for(const x of [-2.21,2.21])workBoard(W,x,1.49,9.334,3.59,1.421,Math.PI);
  });
  const boards=[seen.filter(s=>s[0]<0),seen.filter(s=>s[0]>0)];
  for(const b of boards){
    assert.ok(Math.abs(b.reduce((n,s)=>n+s[1],0)-3.59)<1e-6);
    assert.ok(Math.abs(b.reduce((n,s)=>n+s[3]-s[2],0)-1)<1e-6);
  }
  assert.notEqual(boards[0][0][2],boards[1][0][2]);
  room.dispose();
});

test('exit sign is above the head of each doorway it marks',()=>{
  for(const [make,x,z,head] of [[makeStacks,-5.4,3.56,2.46],[makeCafeteria,-5.9,1,2.416]]){
    const room=build(make),all=meshes(room);
    for(const m of all)m.material.side=DoubleSide;
    const hit=new Raycaster(new Vector3(x+1,head+.2,z),new Vector3(-1,0,0)).intersectObjects(all,false)[0];
    assert.ok(hit&&hit.object.material.isMeshBasicMaterial,'lit sign over '+z);
    assert.ok(room.floors[0].safe(x+.7,z));
    room.dispose();
  }
});

test('clinic wall fittings are clear of the doorway',()=>{
  const room=build(makeClinic);
  for(const x of [.9,1.41,1.9])for(const y of [.4,1.4,2.2])
    assert.ok(!new Raycaster(new Vector3(x,y,4.4),new Vector3(0,0,1),0,1.3).intersectObjects(meshes(room),false).length);
  room.dispose();
});

test('a room keeps its lamps after dark while the window light falls away',()=>{
  const room=build(makeClinic);
  const wall=meshes(room).find(m=>m.material.isMeshLambertMaterial&&!m.material.map).material;
  const s={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>\n#include <worldpos_vertex>',
    fragmentShader:'#include <common>\n#include <color_fragment>\n#include <opaque_fragment>'};
  wall.onBeforeCompile(s);
  const sum=c=>c.isColor?c.r+c.g+c.b:c.x+c.y+c.z;
  const at=t=>{room.setSky(t,0);return ['skyTone','lampTone'].map(k=>sum(s.uniforms[k].value))};
  const [day,dusk,night]=[0,1,2].map(at);
  assert.ok(night[0]<day[0]*.2&&night[0]<dusk[0],'window light after dark '+night[0]+' of '+day[0]);
  assert.ok(night[1]>=day[1],'lamps after dark');
  room.dispose();
});

test('yard classrooms light up at night in one extra batch',()=>{
  const room=build(makeAtrium),rooms=meshes(room).filter(m=>m.material.userData.setSky);
  assert.equal(rooms.length,1);
  const s={uniforms:{},vertexShader:'',fragmentShader:''};
  rooms[0].material.onBeforeCompile(s);
  const lamp=t=>{room.setSky(t,0,true);return s.uniforms.yardLamp.value};
  assert.deepEqual([0,1,2].map(lamp),[0,.3,1]);
  assert.ok(s.uniforms.yardSky.value instanceof Color);
  room.dispose();
});
