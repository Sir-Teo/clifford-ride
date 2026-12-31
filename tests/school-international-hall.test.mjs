import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSchoolRoom} from '../school-room.js';
import {makeInternationalHall} from '../school-international-hall.js';

for(const compact of [true,false])test('the hall awards fit inside the four display cases, compact='+compact,()=>{
  const previous=globalThis.document,ctx=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const backs=[],rims=[],frames=[];
  let hall;
  try{
    hall=makeSchoolRoom(W=>makeInternationalHall({...W,
      box(m,x,y,z,w,h,d,c,...args){
        if(c==='#eddbb9')backs.push({x:x+w/2,z,d});
        if(m==='metal'&&h===1.864)frames.push({x:x-w/2,z,d});
        W.box(m,x,y,z,w,h,d,c,...args);
      },
      cyl(m,x,y,z,r,h,...args){
        if(m==='metal'&&r===.132)rims.push({x,y,z,r});
        W.cyl(m,x,y,z,r,h,...args);
      }
    }),compact);
    assert.equal(backs.length,4);
    for(const back of backs){
      const posts=frames.filter(f=>Math.abs(f.z-back.z)<=back.d/2+.001);
      assert.equal(posts.length,5);
      const cups=rims.filter(c=>Math.abs(c.z-back.z)<back.d/2);
      assert.equal(cups.length,20);
      for(const {x,y,z,r} of cups){
        assert.ok(x-r>back.x&&posts.every(f=>x+r<f.x&&Math.abs(z-f.z)>r+f.d/2));
        if(y>2)assert.ok(posts.some(f=>Math.abs(f.z+.475-z)<.001));
      }
      assert.equal(cups.filter(c=>c.y>2).length,4);
      assert.ok(hall.floors[0].safe(2.26,back.z));
    }
    const meshes=hall.scene.children.filter(o=>o.isMesh);
    assert.equal(meshes.length,7);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<27000);
  }finally{
    hall?.dispose();
    globalThis.document=previous;
  }
});
