import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {landmarkLook} from '../photo-views.js';
import {teachingRoof} from '../academy-court-roof.js';
import {poolClassrooms} from '../academy-court.js';
import {academyWall} from '../academy-site.js';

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

test('pool windows sit below one eave and the recessed grilles clear the surveyed returns',()=>{
  const boxes=[],faces=[];
  poolClassrooms({lin:W.lin,
    box:(m,x,y,z,w,h,d,c,yaw)=>boxes.push({m,x,y,z,w,h,d,yaw}),
    buf:m=>({quad:(a,b,c,d,n)=>faces.push({m,a,c,n})})
  },{lo:base,top,floors:storeys});
  const eave=boxes.find(b=>b.w>78&&b.y+b.h>=top);
  assert.ok(eave&&eave.x+eave.d/2>337&&eave.yaw===Math.PI/2);
  const windows=faces.filter(f=>f.m==='foyer');
  assert.equal(windows.length,8*storeys);
  for(let i=0;i<8;i++){
    const z=-269+i*10;
    const bank=windows.filter(({a,c})=>Math.abs((a[2]+c[2])/2-z)<.01).sort((a,b)=>a.a[1]-b.a[1]);
    assert.equal(bank.length,6);
    for(const [j,{a,c,n}] of bank.entries()){
      assert.equal(n[0],1);
      assert.ok(a[0]>335.4&&a[2]>c[2]&&c[1]<eave.y);
      assert.ok(Math.abs(a[2]-eave.z)<eave.w/2&&Math.abs(c[2]-eave.z)<eave.w/2);
      assert.ok(j===5?c[1]-a[1]<1.8:c[1]-a[1]>1.9);
    }
  }
  // Both wall builders use this test before emitting residential sills.
  // Check the sides too, since they face the player at the ends of the pool.
  let backs=0,returns=0;
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    if(Math.min(a[0],b[0])<333.6||Math.min(a[1],b[1])< -266||Math.max(a[1],b[1])> -202)continue;
    for(const [p,q] of [[a,b],[b,a]])assert.ok(academyWall(5776,p,q));
    if(a[1]===b[1])returns++;
    if(a[0]!==333.6||b[0]!==333.6)continue;
    backs++;
    const z=(a[1]+b[1])/2;
    const panel=faces.find(f=>f.m==='metal'&&f.c[1]-f.a[1]>12&&
      Math.abs((f.a[2]+f.c[2])/2-z)<.01&&f.a[2]-f.c[2]>2);
    assert.ok(panel&&panel.a[0]>333.6&&panel.a[0]<333.85);
    assert.ok(boxes.some(b=>b.z===z&&b.w>1&&b.w<1.5&&b.y>panel.c[1]&&b.x+b.d/2>335.4));
  }
  assert.equal(backs,7);
  assert.equal(returns,14);
  // No additional ground collisions or unlit materials. The outside
  // edge of all ground trim fits inside the player's wall clearance.
  assert.ok(boxes.every(b=>b.y>base+2||b.x+b.d/2<335.685));
  assert.ok(faces.every(f=>f.a[1]>base+2||f.a[0]<335.685));
  assert.ok(boxes.length*12+faces.length*2<=2600);
});

function roof(compact){
  const boxes=[],round=[],faces=[],mats={white:{clone:()=>({})}};
  let fills=0;
  const ctx=new Proxy({fillRect(){fills++},createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});
  teachingRoof({compact,lin:W.lin,mats,cv:(w,h)=>[{width:w,height:h},ctx],tx:c=>c,
    box:(m,x,y,z,w,h,d)=>boxes.push({m,x,y,z,w,h,d}),
    cyl:(m,x,y,z,r,h,c,n)=>round.push({m,x,y,z,r,h,n,w:2*r,d:2*r}),
    buf:m=>({quad:(a,b,c,d,n,uv)=>faces.push({m,a,b,c,d,n,uv})})
  },{top});
  return {boxes,round,faces,map:mats.courtRoof.map,fills};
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

test('the roof reuses the fan artwork for all 80 side hatches without extra boxes',()=>{
  for(const compact of [true,false]){
    const {boxes,round,faces,fills}=roof(compact);
    const hatches=faces.filter(f=>!f.n[1]&&f.uv.every(([u,v])=>u>.39&&u<.49&&v<.5));
    assert.equal(hatches.length,80);
    for(const {a,b,c,n} of hatches){
      const edge=p=>new Vector3(...p).sub(new Vector3(...a));
      assert.ok(edge(b).cross(edge(c)).dot(new Vector3(...n))>.24);
    }
    // Mirror compactGrounds' cylinder segment limits.
    const triangles=12*boxes.length+2*faces.length+round.reduce((sum,{r,n})=>
      sum+4*(compact?Math.min(n,r>.4?16:7):n),0);
    assert.ok(triangles<(compact?3350:4800),triangles);
    assert.ok(fills<(compact?3200:11000),fills);
  }
});
