import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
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
      if(id==='robots'){
        assert.ok(meshes.length<=7&&triangles<16500,'408 geometry budget');
        // The fan bench has a low perimeter of unused snaps, raised
        // terminals on the links and a compartment lip above spare parts.
        const top=(u,v)=>new Raycaster(new Vector3(-1.97+u,1.25,3.176+v),new Vector3(0,-1,0))
          .intersectObjects(meshes,false)[0].point.y;
        for(const [x,z,y] of [[-.32,-.192,.805],[-.256,.064,.831],[.129,-.128,.912],
          [-.9,-.236,.948],[-.859,-.236,.959],[-.821,-.236,.982],[-.9,-.17,.912]])
          assert.ok(Math.abs(top(x,z)-y)<.001,'snap kit '+[x,z,y]);
        // Both loose leads cross the tabletop past the edge of the board.
        for(const offset of [.314,.405]){
          let height=0;
          for(let i=-5;i<=5;i++)height=Math.max(height,top(-.04,offset+i*.003));
          assert.ok(height>.779&&height<.8,'loose lead '+[offset,height]);
        }
      }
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
