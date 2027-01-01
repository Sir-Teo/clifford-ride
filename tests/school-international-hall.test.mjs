import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSchoolRoom} from '../school-room.js';
import {makeInternationalHall} from '../school-international-hall.js';

for(const compact of [true,false])test('the hall awards fit inside the four display cases, compact='+compact,()=>{
  const previous=globalThis.document,ctx=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const backs=[],rims=[],frames=[],turned=[];
  let hall;
  try{
    hall=makeSchoolRoom(W=>makeInternationalHall({...W,
      box(m,x,y,z,w,h,d,c,...args){
        if(c==='#eddbb9')backs.push({x:x+w/2,z,d});
        if(m==='metal'&&h===1.864)frames.push({x:x-w/2,z,d});
        W.box(m,x,y,z,w,h,d,c,...args);
      },
      // Cups are turned bowls. Each starts from eight vertices at its foot.
      buf(m){
        const b=W.buf(m);
        if(m!=='metal'||Object.hasOwn(b,'v'))return b;
        let inQuad=false;
        const {v,quad}=b;
        b.v=(...a)=>{if(!inQuad)turned.push(a);return v.apply(b,a)};
        b.quad=(...a)=>{inQuad=true;try{return quad.apply(b,a)}finally{inQuad=false}};
        return b;
      }
    }),compact);
    assert.equal(backs.length,4);
    const bowls=turned.filter(([x,y,z])=>x<.7&&y>.77&&backs.some(b=>Math.abs(z-b.z)<b.d/2));
    assert.equal(bowls.length,80*56);
    for(let i=0;i<bowls.length;i+=56){
      const cup=bowls.slice(i,i+56),x=cup.slice(0,8).reduce((n,v)=>n+v[0]/8,0);
      const z=cup.slice(0,8).reduce((n,v)=>n+v[2]/8,0);
      // Include the handles, which reach 1.42 times the rim radius.
      rims.push({x,y:Math.max(...cup.map(v=>v[1])),z,r:1.49*Math.max(...cup.map(v=>Math.hypot(v[0]-x,v[2]-z)))});
    }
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
