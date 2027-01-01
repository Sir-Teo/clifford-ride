import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeSchoolGarden,gardenExit,gardenViews} from '../school-garden.js';

for(const compact of [true,false])test('Garden entrance and return paths, compact='+compact,()=>{
  const old=globalThis.document,grad={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>grad},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(W=>{
      makeSchoolGarden(W);
      W.plane('plain',0,0,-12.6,1.76,1.2);
    },compact);
    const floor=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
    // One batch holds the classrooms behind the yard glass.
    assert.ok(meshes.length<=9);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<=20660);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.attributes.position.count,0)<=34837);
    const hit=(a,b,len)=>new Raycaster(new Vector3(...a),new Vector3(...b),0,len).intersectObjects(meshes,false)[0];
    // Sight down each raised line. Both used to run into the hedge,
    // and the one beside the seat passed through the planter wall.
    const rows=new Map();
    for(const mesh of meshes){
      const p=mesh.geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i);
        if(x>-2.5||z< -4||Math.abs(p.getY(i)-.023)>.00001)continue;
        const top=hit([x,.58,z],[0,-1,0],.6);
        assert.ok(Math.abs(top.point.y-.023)<.001,'clear turf at '+[x,z]);
        if(!rows.has(z))rows.set(z,[]);
        rows.get(z).push(x);
      }
    }
    assert.equal(rows.size,29);
    assert.equal([...rows.values()].filter(a=>a.length===2).length,16);
    for(const xs of rows.values())if(xs.length===2)assert.ok(Math.abs(xs[0]-xs[1])>.25);
    const lamp=y=>hit([-5.4,y,7.6],[-1,0,0],.3).object.material;
    assert.ok(lamp(.27).isMeshBasicMaterial);
    for(const y of [.24,.30])assert.ok(!lamp(y).isMeshBasicMaterial);
    // At the high window above the hedge the short rail crosses the
    // three dark panes only. Sample between the upright bars.
    for(let i=0;i<6;i++){
      const z=3+(i-2.5)*3.976/6;
      const window=y=>hit([8.7,y,z],[1,0,0],.32);
      assert.equal(!!window(2.42).object.material.map,i>=3);
      assert.ok(Math.abs(window(2.63).point.x-(i<3?8.981:8.953))<.001);
    }
    // Clear wall between the two pictures beneath each high window.
    for(const u of [-6,6]){
      const depth=x=>hit([x,1.43,-11.6],[0,0,-1],.5).distance;
      assert.ok(depth(u)>.39);
      for(const s of [-1,1]){
        const x=u+1.264*s;
        assert.ok(depth(x)<.32);
        assert.ok(floor.safe(x,-11.55));
      }
    }
    // The shaded recess and both faces of each projecting vent are
    // visible from the garden before enabling backfaces for collisions.
    for(const j of [6,7,12,15])for(const y of [2.1,5.64]){
      const a=Math.PI*((j+.5)/22-.5),c=Math.cos(a),s=Math.sin(a);
      const from=[-8.98+3.59*c,y,.4+3.59*s];
      const pane=hit(from,[c,0,s],.32),recess=hit(from,[-c,0,-s],.14);
      assert.ok(pane?.object.material.map&&pane.distance>.12);
      assert.ok(recess&&!recess.object.material.map);
      const sill=hit([from[0],y-.08,from[2]],[0,-1,0],.1);
      assert.ok(sill&&sill.face.normal.y>.99);
    }
    for(const m of meshes)m.material.side=DoubleSide;
    const wall=(x,y)=>hit([x,y,-12.36],[0,0,1],.8);
    for(const y of [.04,1.57,2.45]){
      for(const x of [-.87,0,.87])assert.ok(!wall(x,y),'clear opening '+[x,y]);
      for(const x of [-.89,.89])assert.ok(wall(x,y),'jamb '+[x,y]);
    }
    assert.ok(wall(0,2.47),'lintel');
    // Look straight at an open sash, below and just beneath its top hinge.
    const a=1.5*Math.PI/22,c=Math.cos(a),s=Math.sin(a);
    const vent=y=>hit([-8.98+4*c,y,.4+4*s],[-c,0,-s],.55).distance;
    assert.ok(vent(2.08)+.13<vent(2.6));
    const visitor={x:0,z:-12.4};
    for(let i=0;i<4;i++)floor.move(visitor,0,5.8);
    assert.ok(Math.abs(visitor.z-10.8)<.001,'straight walk through all three beds');
    assert.equal(gardenExit(0,-10.96),undefined);
    assert.equal(gardenViews.length,6);
    const starts=gardenViews.map(([x,,z])=>[x,z]);
    // Both sides of the round bay, the lamp posts and the canopy legs.
    starts.push([-4.04,2.8],[-7.2,7.67],[-5.05,-6],[-6.96,-5.7],
      [5.24,4.5],[7.62,6.99],[4.42,1.24],[1.49,6.81],[2.78,-11.6]);
    for(const [u,v] of starts){
      let x=u,z=v;
      assert.ok(floor.safe(x,z),'start '+[x,z]);
      for(let j=0;j<620&&z> -12.12;j++){
        const [X,Z]=gardenExit(x,z)??[0,-12.42],d=(compact?.056:.11)/Math.hypot(X-x,Z-z);
        x+=(X-x)*d;z+=(Z-z)*d;
        assert.ok(floor.safe(x,z),'route from '+[u,v]+' past '+[x,z]);
      }
      assert.ok(z<=-12.12&&Math.abs(x)<.56,'return from '+[u,v]);
    }
  }finally{room?.dispose();globalThis.document=old}
});
