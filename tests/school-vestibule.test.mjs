import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin} from '../mesh-buffer.js';
import {makeInternationalWing} from '../international-wing.js';
import {entranceX,entranceZ} from '../international-axis.js';
import {makeInternationalHall} from '../school-international-hall.js';
import {makeSchoolRoom} from '../school-room.js';

// Compare both builders in a single coordinate system, relative to the
// centre of the doorway. The ground is immaterial to the fixed rails.
const facade=[],noop=()=>{},buffers={};
makeInternationalWing({
  ground:()=>0,lin,buf:m=>buffers[m]??=new Buf(),
  box(m,x,y,z,w,h,d){facade.push({m,u:x-entranceX,y,v:z-entranceZ,w,h,d})},
  sign:noop,cyl:noop,ball:noop,solid:noop
},{lo:0,top:22.6});
const near=(a,b)=>Math.abs(a-b)<.001;

test('the upper piers clear all four closed doors below the porch',()=>{
  for(const side of [-1,1]){
    for(const centre of [1.53,2.55]){
      const u=side*centre;
      for(const b of facade){
        if(b.v+b.d/2<.25||b.v>1.55||b.y>2.25||b.y+b.h<.18)continue;
        assert.ok(Math.abs(b.u-u)>b.w/2||b.h<.1,'pier through glazing at '+u);
      }
    }
    const rails=facade.filter(b=>near(b.u,2.04*side)&&b.w>2&&b.y>.2&&b.y<2);
    assert.equal(rails.length,3);
    const leaf=facade.filter(b=>near(b.u,1.03*side)&&b.d>.9);
    for(const rail of rails)assert.ok(leaf.some(b=>near(b.y,rail.y)));
  }
});

for(const compact of [true,false])test('the first gallery matches the exterior and shares its exhibit sheet in '+(compact?'compact':'full'),()=>{
  const previous=globalThis.document,ctx=new Proxy({},{get:()=>noop});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const panels=[],boxes=[];
  let room;
  try{
    room=makeSchoolRoom(W=>makeInternationalHall({...W,
      panel(...p){if(p[0]==='exhibit')panels.push(p);W.panel(...p)},
      box(...p){boxes.push(p);W.box(...p)}
    }),compact);
    const papers=panels.filter(p=>p[1]<0);
    assert.equal(papers.length,4);
    const scrolls=papers.filter(p=>p[5]>1.5);
    assert.equal(scrolls.length,2);
    for(const [,x,y,u,w,h,yaw] of scrolls){
      assert.equal(yaw,-Math.PI/2);
      assert.ok(facade.some(b=>near(u,b.u)&&near(b.y,y+.09)&&near(w,b.w)&&near(h,b.h)&&
        -x>b.v+b.d/2&&-x<b.v+b.d/2+.012),'lettering on the red panel');
    }
    const projects=panels.filter(p=>p[1]>4&&p[5]===1.3);
    const leftmost=Math.min(...papers.flatMap(p=>p.at(-1).map(uv=>uv[0])));
    assert.equal(new Set(projects.map(p=>p.at(-1)[0][0])).size,8);
    for(const p of projects)assert.ok(p.at(-1).every(([u])=>u<leftmost));
    const fixed=boxes.filter(([m,x,y,z])=>m==='hallPanes'&&Math.abs(z)>1);
    assert.equal(fixed.length,4);
    for(const [,x,y,z] of fixed){
      for(const rail of facade.filter(b=>near(b.u,Math.sign(z)*2.04)&&b.w>2&&b.y>.2&&b.y<2))
        assert.ok(boxes.some(p=>near(p[3],z)&&near(p[2]+.09,rail.y)));
    }
    const meshes=room.scene.children.filter(m=>m.isMesh);
    assert.equal(meshes.length,7);
    assert.ok(meshes.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<32000);
    for(let x=.6;x<3;x+=.05)for(const z of [-.56,0,.56])
      assert.ok(room.floors[0].safe(x,z),'open mat at '+[x,z]);
  }finally{room?.dispose();globalThis.document=previous}
});
