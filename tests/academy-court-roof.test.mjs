import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {landmarkLook} from '../photo-views.js';
import {teachingRoof} from '../academy-court-roof.js';

W.setData(data);
const [,storeys,,,outline]=W.D.buildings[5776];
// Same two-metre perimeter sampling as the building's foundation in world.js.
const ring=W.pts(outline);
let base=-Infinity;
for(const [i,[x,z]] of ring.entries()){
  const [u,v]=ring[(i+1)%ring.length],n=Math.ceil(Math.hypot(u-x,v-z)/2);
  for(let j=0;j<n;j++)base=Math.max(base,W.ground(x+(u-x)*j/n,z+(v-z)*j/n)+.25);
}
const top=base+storeys*3.6+1;
function roof(compact){
  const boxes=[],round=[],faces=[],mats={white:{clone:()=>({})}};
  const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});
  teachingRoof({compact,lin:W.lin,mats,cv:(w,h)=>[{width:w,height:h},ctx],tx:c=>c,
    box:(m,x,y,z,w,h,d)=>boxes.push({m,x,y,z,w,h,d}),
    cyl:(m,x,y,z,r,h)=>round.push({m,x,y,z,r,h,w:2*r,d:2*r}),
    buf:m=>({quad:(a,b,c,d,n,uv)=>faces.push({m,a,b,c,d,n,uv})})
  },{top});
  return {boxes,round,faces,map:mats.courtRoof.map};
}

test('the paired roof rows and circular cap line up in the CA aerial at 01:39.57',()=>{
  const {x,z,p,yaw,d,fov,focus}=landmarkLook('#roof2018',W.ground);
  const camera=new PerspectiveCamera(fov,852/480,.05,1000);
  const aim=new Vector3(x,W.ground(x,z)+focus,z);
  camera.position.set(Math.sin(yaw)*Math.cos(p),Math.sin(p),Math.cos(yaw)*Math.cos(p)).multiplyScalar(d).add(aim);
  camera.lookAt(aim);
  camera.updateMatrixWorld();
  function check({x,y,z,h},[u,v]){
    const q=new Vector3(x,y+h,z).project(camera);
    const delta=Math.hypot((q.x+1)*426-u,(1-q.y)*240-v);
    assert.ok(delta<14,[x,z,delta]);
  }
  // Approximate centres in the 852 × 480 film, north to south.
  const marks=[[[64,163],[51,188],[46,221],[40,263],[39,320]],
    [[300,130],[315,153],[342,175],[368,207],[404,245]]];
  for(const compact of [true,false]){
    const {boxes,round}=roof(compact);
    for(const [side,row] of marks.entries()){
      const caps=boxes.filter(b=>b.m==='white'&&b.w>8&&b.z>=-265&&b.z<=-215&&
        (side?b.x>317:b.x<297)).sort((a,b)=>a.z-b.z);
      assert.equal(caps.length,row.length);
      caps.forEach((b,i)=>check(b,row[i]));
    }
    check(round.find(b=>b.m==='white'&&b.r>6),[170,112]);
  }
});

for(const compact of [true,false])test('court stays open and roof equipment meets the '+(compact?'compact':'full')+' slab',()=>{
  const {boxes,round,faces,map}=roof(compact),deck=top-(compact?0:.95);
  assert.equal(map.width,compact?512:1024);
  function outside(x,z,w,d){
    assert.ok(x+w/2<=296.6||x-w/2>=317.6||z+d/2<=-254||z-d/2>=-227,[x,z,w,d]);
  }
  for(const {x,y,z,w,h,d} of [...boxes,...round]){
    assert.ok(y>=deck-.101&&w>0&&d>0&&h>0);
    outside(x,z,w,d);
  }
  for(const {m,a,c,n,uv} of faces){
    assert.equal(m,'courtRoof');
    assert.ok(uv.flat().every(t=>t>0&&t<1));
    if(n[1])outside((a[0]+c[0])/2,(a[2]+c[2])/2,Math.abs(c[0]-a[0]),Math.abs(c[2]-a[2]));
  }
  const disc=round.find(q=>q.r>6&&q.m==='white'),posts=round.filter(q=>q.r<.3);
  assert.equal(posts.length,10);
  for(const q of posts){
    const r=Math.hypot(disc.x-q.x,disc.z-q.z);
    assert.ok(r>4&&r+q.r<disc.r&&q.y<=deck&&q.y+q.h>=disc.y-.14);
  }
  const units=boxes.filter(q=>q.m==='white'&&q.h>1&&q.w<1.2&&q.d<1.2);
  assert.equal(units.length,80);
  for(const q of units){
    assert.ok(boxes.some(b=>b.y<=deck&&Math.abs(b.y+b.h-q.y)<.01&&
      Math.abs(q.x-b.x)*2+q.w<=b.w&&Math.abs(q.z-b.z)*2+q.d<=b.d));
    const panels=faces.filter(f=>!f.n[1]&&Math.abs((f.a[0]+f.c[0])/2-q.x)<.3&&
      Math.abs((f.a[2]+f.c[2])/2-q.z)<.3);
    assert.equal(panels.length,2);
    assert.equal(panels.filter(f=>f.uv[0][0]<.5).length,1);
    assert.ok(panels[0].n.every((n,i)=>n===-panels[1].n[i]));
  }
});
