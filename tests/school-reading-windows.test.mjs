import test from 'node:test';
import assert from 'node:assert/strict';
import {galleryWindows} from '../school-reading-windows.js';
import {makeSchoolRoom} from '../school-room.js';

for(const compact of [true,false])test('Ten south-facing hall windows share one strip of daylight, compact='+compact,()=>{
  const doc=globalThis.document,g=new Proxy({createLinearGradient:()=>({addColorStop(){}})},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(galleryWindows,compact);
    const meshes=room.scene.children.filter(m=>m.isMesh);
    assert.equal(meshes.length,1);
    const [{geometry,material}]=meshes;
    const {width,height}=material.map.image;
    assert.ok(width*height<=(compact?85000:180000));
    assert.equal(geometry.index.count,60);
    const {position:p,uv,normal:n}=geometry.attributes;
    for(let j=0;j<10;j++){
      const [a,b]=j<5?[-22.41,-2.4]:[2.4,21.54];
      const pitch=(b-a)/5,x=a+pitch*(.5+j%5),first=4*j;
      for(let i=first;i<first+4;i++){
        // Positive X is on the left when facing south. The strip must
        // continue from left to right without reversing or repeating.
        const left=p.getX(i)>x,top=p.getY(i)>1.95;
        assert.ok(Math.abs(Math.abs(p.getX(i)-x)-(pitch-.58)/2)<1e-5);
        assert.ok(Math.abs(p.getY(i)-(top?2.874:1.028))<1e-5);
        assert.ok(Math.abs(p.getZ(i)+(j===9?6.421:6.046))<1e-5&&n.getZ(i)<-.99);
        assert.ok(Math.abs(uv.getX(i)-((left?9:10)-j)/10)<.0001);
        assert.equal(uv.getY(i),Number(top));
      }
    }
    room.setSky(2,0);
    // The painted strip gives way to the night view. See school-outlook.js.
    assert.equal(material.userData.outlook.y,1);
    room.setSky(0,0);
    assert.equal(material.userData.outlook.y,0);
  }finally{
    room?.dispose();
    if(doc)globalThis.document=doc;else delete globalThis.document;
  }
});
