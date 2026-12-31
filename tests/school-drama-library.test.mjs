import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeDrama,dramaViews,dramaExit} from '../school-drama.js';
import {makeShelves,shelfViews,shelvesExit} from '../school-shelves.js';

const spaces=[
  ['drama',makeDrama,dramaViews,dramaExit,-4.8,2.36,12610,13,
    [[-4.04,8.86],[1.59,8.86],[3.81,1.68],[2.56,6.4],[-1.03,5.82]]],
  ['library',makeShelves,shelfViews,shelvesExit,-7.2,4.45,36000,9,
    [[-6.55,7.58],[6.56,7.6],[4.22,7.43],[-4.25,7.57],[1.96,.58],[-3.92,.58]]]
];

for(const [name,draw,views,exit,x,z,budget,batches,corners] of spaces)
  for(const compact of [true,false])test('Open International '+name+' and routes, compact='+compact,()=>{
    const old=globalThis.document,grad={addColorStop(){}};
    const g=new Proxy({createLinearGradient:()=>grad},{get:(o,k)=>o[k]??(()=>{})});
    globalThis.document={createElement:()=>({getContext:()=>g})};
    let room;
    try{
      room=makeSchoolRoom(W=>{
        draw(W);
        W.plane('plain',x-.52,0,z,1.04,1.54);
      },compact);
      const f=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
      assert.ok(meshes.length<=batches);
      assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<budget);
      for(const m of meshes)m.material.side=DoubleSide;
      const hit=(p,d,t)=>new Raycaster(new Vector3(...p),new Vector3(...d),0,t).intersectObjects(meshes,false)[0];
      const wall=(dz,h)=>hit([x-.37,h,z+dz],[1,0,0],.77);
      for(const h of [.06,1.55,2.35]){
        for(const dz of [-.76,0,.76])assert.ok(!wall(dz,h),'opening '+[dz,h]);
        for(const dz of [-.78,.78])assert.ok(wall(dz,h),'jamb '+[dz,h]);
      }
      assert.ok(wall(0,2.37),'header');
      if(name==='library'){
        // The now open top tier exposes the low divider and opposite pages.
        assert.ok(hit([.62,1.18,2.16],[1,0,0],.38));
        assert.ok(!hit([.62,1.3,2.16],[1,0,0],.38));
      }else{
        // Each woven leaf meets the shared upright and clears the floor.
        const dx=.575*Math.cos(.41),dz=.575*Math.sin(.41);
        for(let i=0;i<=8;i++){
          const X=-2.13+i*dx,Z=.756+(i%2)*dz;
          const upright=hit([X,.022,Z+.08],[0,0,-1],.12);
          assert.ok(Math.abs(upright.point.z-Z-.017)<.0001);
          if(i===8)break;
          const leaf=y=>hit([X+dx/2,y,1.05],[0,0,-1],.25);
          assert.ok(!leaf(.022)&&leaf(.052)&&leaf(1.85));
          assert.equal(leaf(.98).object.material.map.image.width,192);
        }
        // Sample between strings, then on the centre string. The wood
        // arches across the instrument and the string slopes both ways.
        const height=(u,v)=>hit([-2.73+u,.85,3.2+v],[0,-1,0],.2).point.y;
        for(const s of [-1,1]){
          assert.ok(height(.51,.007)-height(.51,.133*s)>.018,'curved soundboard');
          assert.ok(height(0,0)-height(.59*s,0)>.023,'raised bridge');
          assert.ok(height(.59*s,0)-height(.59*s,.007)>.02,'clear of the deck');
        }
        const hem=(x,y)=>hit([x,y,2.24],[0,0,-1],.23);
        assert.ok(hem(2.807,.62),'front cloth');
        assert.ok(!hem(2.807,.43),'open below the hem');
        assert.ok(hem(2.467,.43),'hanging corner');
        assert.ok(hit([-4.14,1.05,4.72],[-1,0,0],.29),'tote');
        assert.ok(hit([-4.38,1.18,6.2],[-1,0,0],.24),'pump');
      }
      assert.equal(exit(x+.72,z),undefined);
      const p={x:x-.34,z};
      f.move(p,3.79,0);
      assert.ok(Math.abs(p.x-x-3.45)<.001,'hall to main aisle');
      const starts=views.map(([a,,b])=>f.start(a,b));
      for(const {x:a,z:b} of [...starts,...corners.map(([x,z])=>({x,z}))]){
        let u=a,v=b;
        assert.ok(f.safe(u,v),'start '+[a,b]);
        for(let j=0;j<420&&u>x-.14;j++){
          const [X,Z]=exit(u,v)??[x-.42,z];
          const d=(compact?.056:.095)/Math.hypot(X-u,Z-v);
          u+=(X-u)*d;v+=(Z-v)*d;
          assert.ok(f.safe(u,v),'route from '+[a,b]+' past '+[u,v]);
        }
        assert.ok(u<=x-.14&&Math.abs(v-z)<.46,'return from '+[a,b]);
      }
    }finally{room?.dispose();globalThis.document=old}
  });
