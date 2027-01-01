import assert from 'node:assert/strict';
import test from 'node:test';
import {DoubleSide,Raycaster,Vector3} from '../lib/three.module.min.js';
import {calligraphyExit,calligraphyViews,makeCalligraphy} from '../school-calligraphy.js';
import {makeSchoolRoom} from '../school-room.js';
import {walkBy} from '../school-walk.js';

function studio(compact){
  const before=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement:()=>{
    const labels=[],g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      fillText:v=>labels.push(v)},{get:(o,k)=>o[k]??(()=>{})});
    return {labels,getContext:()=>g};
  }};
  try{
    return makeSchoolRoom(W=>{
      // A metre of the adjoining hall floor, abutting the room at 8.12.
      W.plane('plain',14,0,8.62,2.1,1);
      makeCalligraphy(W);
    },compact);
  }finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false])test('walk from the hall through 孟丽红国学馆 and back, compact='+compact,()=>{
  const room=studio(compact);
  try{
    const [floor]=room.floors,meshes=room.scene.children.filter(m=>m.isMesh);
    for(const m of meshes)m.material.side=DoubleSide;
    const ray=(x,y,z,d)=>new Raycaster(new Vector3(x,y,z),new Vector3(0,0,d))
      .intersectObjects(meshes,false)[0];
    // A small white downlight sits inside a much wider octagonal base.
    for(const x of [-1.741,1.741])for(const z of [2.086,6.489]){
      const up=d=>new Raycaster(new Vector3(x+d,2.3,z),new Vector3(0,1,0))
        .intersectObjects(meshes,false)[0];
      assert.ok(Math.abs(up(.04).point.y-2.411)<.0001);
      assert.ok(Math.abs(up(.07).point.y-2.415)<.0001);
      assert.notEqual(up(.04).object,up(.07).object);
    }
    // Check jambs, head and the full opening from either side. A thin
    // header or reverse panel can be missed by a floor-only check.
    for(const d of [-1,1]){
      const z=8.06-d*.51;
      for(const x of [13.02,14,14.98])for(const y of [.1,1.6,2.43])
        assert.ok((ray(x,y,z,d)?.distance??Infinity)>1);
      for(const [x,y] of [[12.97,1.6],[15.03,1.6],[14,2.48]])
        assert.ok(ray(x,y,z,d).distance<.6);
    }
    const route=[[14,8.63],[14,1.89],[12.13,1.89],[12.13,.635],[3.16,.635],
      [3.16,1.65],[0,1.65],[0,7.5],[0,1.65],[-3.31,1.65],[-3.31,4.8],[-14,4.8],[-14,3.96]];
    const p={x:14,z:8.63};
    for(const [x,z] of [...route,...route.slice().reverse()]){
      const angle=Math.atan2(x-p.x,p.z-z),distance=Math.hypot(x-p.x,z-p.z);
      for(let s=distance;s>0;s-=.09)walkBy(floor,p,angle,0,1,Math.min(s,.09)/1.8);
      assert.ok(floor.safe(x,z)&&Math.hypot(p.x-x,p.z-z)<.001,'blocked at '+[p.x,p.z]);
    }
    assert.equal(calligraphyViews.length,7);
    // Follow the compass out of both tea aisles, the writing rows and
    // the spaces beside the porcelain pots. Use the nearby walking point
    // for a photograph taken leaning across a desk.
    const starts=calligraphyViews.map(([x,,z])=>floor.start(x,z));
    for(const [x,z] of [[-15.36,.55],[-12.6,.61],[3.86,8.16],[15.91,.49],[11.66,3.14],[16.37,3.4]]){
      assert.ok(floor.safe(x,z));
      starts.push({x,z});
    }
    for(let {x,z} of starts){
      for(let i=0;i<850&&(z<8.12||x<13);i++){
        const [u,v]=calligraphyExit(x,z)??[14,8.5];
        const a=Math.atan2(u-x,z-v);
        x+=.056*Math.sin(a);z-=.056*Math.cos(a);
        assert.ok(floor.safe(x,z),'compass blocked at '+[x,z]);
      }
      assert.ok(z>=8.12&&Math.abs(x-14)<.6,'misdirected at '+[x,z]);
    }
    // The porcelain flower sprays share the nameboard texture.
    const title=ray(14,2.8,7,-1).object;
    assert.ok(title.material.map.image.labels.includes('孟麗紅國學館'));
    for(const d of [-1,1])assert.equal(ray(14+d*1.588,.184,5,-1).object,title);
    const pixels=meshes.reduce((n,m)=>{
      const img=m.material.map?.image;
      return n+(img?img.width*img.height:0);
    },0);
    // One batch holds the window glass, which follows the sky at night.
    assert.ok(meshes.length<=16&&pixels<=(compact?1921024:2775040));
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<(compact?27120:27990));
  }finally{room.dispose()}
});
