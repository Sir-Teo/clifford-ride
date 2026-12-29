import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSchoolRoom} from '../school-room.js';
import {makeTechRoom} from '../school-tech-rooms.js';
import {depth,doorZ,width} from '../international-plan.js';

for(const compact of [true,false])for(const id of ['heart','computing','robots']){
  test(id+' fourth-floor display routes and cleanup in '+(compact?'compact':'full'),()=>{
    const prev=globalThis.document,gradient={addColorStop(){}},sheets=[],titles=[];
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      fillText:t=>titles.push(t)},{get:(o,k)=>o[k]??(()=>{})});
    globalThis.document={createElement:()=>{
      const canvas={getContext:()=>g};
      sheets.push(canvas);
      return canvas;
    }};
    let room;
    try{
      room=makeSchoolRoom(W=>makeTechRoom(W,id),compact);
      const floor=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
      const line=(x,z,a,b)=>{
        const n=Math.ceil(Math.hypot(x-a,z-b)/.025);
        for(let i=0;i<=n;i++){
          const X=x+(a-x)*i/n,Z=z+(b-z)*i/n;
          assert.ok(floor.safe(X,Z),'blocked at '+[X,Z]);
        }
      };
      line(-width/2+.322,doorZ,3.85,doorZ);
      line(0,doorZ,0,depth-.8);
      assert.ok(!floor.safe(0,depth-.09),'rear wall');
      const computers=id==='computing';
      // Check access from both ends of every group, including the
      // narrower space behind the chairs in the computer laboratory.
      const aisles=computers?[4.146,6.284,8.419]:[5.195,8.412];
      for(const z of aisles)line(-3.84,z,3.84,z);
      for(const s of [-1,1]){
        line(s*3.84,2.685,s*3.84,8.419);
        const benches=computers?[2.751,4.87,6.989]:[3.176,6.587];
        for(const z of benches){
          assert.ok(!floor.safe(s*1.97,z),'desk');
          assert.ok(!floor.safe(s*(computers?1:1.41),z+(computers?.69:.891)),'chair');
        }
      }
      const labels=computers?['Grid paths','Step by step','15','18']:
        id==='heart'?['Chambers','Valves','Pulse']:['Circuits','Rover project','Block design'];
      for(const label of labels)assert.ok(titles.includes(label),label);
      const triangles=meshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
      assert.ok(meshes.length<=8&&triangles<25000,[meshes.length,triangles].join(' '));
      for(const {geometry:g} of meshes){
        for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
        assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
        assert.ok(g.boundingBox.max.y<3.6,'clear of the fifth floor');
      }
      room.setSky(2,1);
      room.dispose();
      room=null;
      assert.ok(sheets.every(canvas=>!canvas.height&&!canvas.width),'release drawing canvases');
    }finally{
      room?.dispose();
      if(prev)globalThis.document=prev;
      else delete globalThis.document;
    }
  });
}
