import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Scene,PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {doorFor,doorstep,entering,entrances,foyerDoors,foyers} from '../school-entries.js';
import {compass} from '../school-inside.js';
import {schoolDirectory} from '../school-directory.js';
import {schoolDoor,schoolStart} from '../school-door.js';
import {gymDoorWall,gymDoorZ as G} from '../school-apron.js';
import {teachingWalk,secondaryLayer} from '../school-teaching-walk.js';
import {upperX as X,upperZ as Z,upperDoorWall} from '../upper-entry.js';
import {highX,highZ,secondaryStair,stairY} from '../secondary-stair.js';
import {makeSchoolRoom} from '../school-room.js';

function fixtures(run){
  const previous=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{run()}
  finally{if(previous)globalThis.document=previous;else delete globalThis.document}
}

test('the overview drops indoor meshes once and leaves the return route intact',()=>fixtures(()=>{
  const scene=new Scene(),site=schoolDoor(scene,()=>33,true,33);
  const body={x:304.5,z:-329.25,y:33.09};
  const update=(x,z,h)=>site.update(x,z,0,0,h,body);
  update(body.x,body.z,body.y+1.62);
  const initial=scene.children.slice();
  assert.ok(initial.some(g=>g.name.startsWith('104 ')));
  update(body.x,body.z,130);
  assert.equal(scene.children.length,0);
  for(const g of initial)assert.equal(g.children.length,0);
  for(const [x,z] of [[307,-121],[304,-328],[352,45],[268,-385]]) {
    update(x,z,130);
    assert.equal(scene.children.length,0);
  }
  update(body.x,body.z,body.y+1.62);
  assert.deepEqual(scene.children.map(g=>g.name),initial.map(g=>g.name));
  assert.ok(site.pass(body.x,body.z,null,body.y));
  update(-1115,651,35);
  assert.equal(scene.children.length,0);
  update(schoolStart.x,schoolStart.z,35);
  assert.ok(scene.children.some(g=>g.name.startsWith('Lower Elementary')));
  update(0,0,35);
  assert.equal(scene.children.length,0);
}));

test('every directory entry can be reached without the directory',()=>{
  const destinations=['lower'];
  for(const d of entrances){
    for(const {id} of foyers[d.id]?foyerDoors(d.id):[d]){
      assert.equal(doorFor(id),d);
      destinations.push(id);
    }
    const {h}=d,dx=Math.sin(h),dz=-Math.cos(h);
    const at=doorstep(d,.48);
    assert.equal(entering(entrances,{...at,dx,dz}),d);
    for(const [u,v] of [[0,0],[-dx,-dz],[dz,-dx],[-dz,dx]])
      assert.equal(entering(entrances,{...at,dx:u,dz:v}),undefined);
  }
  assert.deepEqual(destinations.sort(),schoolDirectory.map(([id])=>id).sort());
});

test('Lower Elementary steps stay grounded across 50 ms sprint strides in both directions',()=>{
  const {x}=schoolStart;
  for(const slope of [0,.005,-.005]){
    const ground=(x,z)=>33+(z+132.36)*slope;
    const door=schoolDoor(new Scene(),ground,true);
    const level=z=>door.level(x,z);
    assert.equal(level(-127),ground(x,-127)+.116);
    assert.ok(Math.abs(level(-125.963)-33.3)<1e-6);
    assert.ok(Math.abs(level(-125.663)-33.464)<1e-6);
    for(const sign of [-1,1])for(let i=0;i<=150;i++){
      const z=-126.95+.01*i;
      assert.ok(Math.abs(level(z+sign*.27)-level(z))<.16,'stride at '+z);
    }
  }
});

test('the lawn and lower court share a continuous route and two separate flights of steps',()=>fixtures(()=>{
  const scene=new Scene(),d=schoolDoor(scene,()=>33,true),{x,z}=schoolStart;
  d.update(x,z,0);
  let y=33;
  for(let i=0;i<=1268;i++){
    const Z=-126.4+i*.025;
    assert.equal(d.pass(x,Z),true,String(Z));
    assert.equal(d.pass(x,Z,34.97),true,String(Z));
    const h=d.level(x,Z);
    if(i)assert.ok(Math.abs(h-y)<.04,String(Z));
    y=h;
  }
  assert.equal(d.pass(x+.62,-115.45),false);
  assert.equal(d.pass(x-.62,-95.65),false);
  assert.equal(d.pass(x+2.15,-108),false);
  d.update(100,100,0);assert.equal(scene.children.length,0);
}));

for(const compact of [true,false])test('Recreation Center opens east, compact='+compact,()=>fixtures(()=>{
  const scene=new Scene(),avatar={root:new Group()};
  scene.add(avatar.root);
  const site=schoolDoor(scene,()=>30,compact),hall=site.teaching(G);
  const frame='Recreation Center · 体艺综合楼',room='Dance · 舞蹈室';
  site.update(249,G,0,0,31.7);
  assert.ok(scene.getObjectByName(frame));
  assert.ok(!scene.getObjectByName(room),'no mirror allocation at the roadside');
  site.update(264,G,0,0,32.9);
  const group=scene.getObjectByName(room);
  assert.ok(group);
  const y=31.359;
  for(const side of [-1,1]){
    assert.equal(site.pass(265,G+.84*side),false,'glass');
    assert.equal(site.pass(265,G,y+2.44),false,'transom');
    assert.equal(site.pass(275.61+.84*side,G+2.48),false,'studio jamb');
  }
  const player={y};
  const at=(u,v,h)=>{
    Object.assign(player,{x:268.7-v,z:G+u,h:h+Math.PI/2,dx:Math.cos(h),dz:Math.sin(h)});
    assert.equal(site.pass(player.x,player.z),true,[u,v].join());
    assert.equal(site.pass(player.x,player.z,y+1.6),true);
    if(player.x>=265)assert.ok(Math.abs(site.level(player.x,player.z)-y)<1e-6);
  };
  for(const sign of [1,-1]){
    for(let j=0;j<=750;j++){
      const t=.026*(sign===1?j:750-j);
      const u=Math.max(0,t-12.01),v=Math.max(-6.91,5.1-t);
      at(u,v,(u?Math.PI/2:0)+(sign<0?Math.PI:0));
      hall.update(player.x,player.z,y+1.6,sign===1?2:0,0);
      const old={...player};
      assert.equal(hall.location(player)?.id,v>3.705?undefined:u>2.51?'dance':'sports');
      assert.deepEqual(player,old);
      assert.equal(group.parent,scene);
      assert.equal(avatar.root.parent,scene);
    }
  }
  // The concert sign replaces the old trigger on a blank lobby wall.
  const sign=foyerDoors('sports').find(d=>d.id==='stage');
  const foot=doorstep(sign,.49);
  at(foot.x,foot.z,foot.h);
  assert.equal(group.parent,scene);
  assert.equal(avatar.root.parent,scene);
  assert.equal(hall.location(player).id,'sports');
  const cam=new PerspectiveCamera(56,1.3,.1,800);
  cam.position.set(270,y+1.6,G);
  cam.rotation.y=Math.PI/2;
  assert.equal(hall.enclosed(cam),false,'street visible through both jambs');
  for(const u of [-1.91,0,1.91]){
    const eye=new Vector3(274,y+1.73,G+u),street=hall.street(eye);
    for(const h of [.06,2.41])for(const side of [-.95,.95]){
      const a=eye.clone().lerp(new Vector3(265,y+h,G+side),3);
      assert.ok(street.containsPoint(a),'a sightline through the entrance');
    }
    assert.ok(!street.containsPoint(new Vector3(249,y+1.8,G+12)));
  }
  assert.equal(hall.street(new Vector3(257,y+1.73,G)),undefined);
  cam.rotation.y=-Math.PI/2;
  assert.equal(hall.enclosed(cam),true);
  cam.position.set(262.7,y+1.79,G+.36);
  assert.ok(hall.approach(cam));
  assert.ok(!hall.enclosed(cam),'the shoulders of the open doors are visible');
  const apron=hall.street(cam.position,cam);
  assert.ok(apron.containsPoint(new Vector3(264.78,y+1.6,G+.91)));
  assert.ok(!apron.containsPoint(new Vector3(346,y+1.6,G)));
  for(const x of [264.91,265.07,265.39]){
    cam.position.x=x;
    assert.ok(hall.enclosed(cam),'inward through the opening');
    cam.rotation.y=Math.PI/2;
    assert.ok(!hall.approach(cam)&&!hall.enclosed(cam),'return view stays open');
    cam.rotation.y=-Math.PI/2;
  }
  cam.position.set(263,y+1.57,G);
  cam.lookAt(265,y+26,G);
  assert.ok(!hall.approach(cam),'sky above the entrance');
  cam.rotation.set(0,-Math.PI/2,0);
  cam.position.set(270,y+1.6,G);
  const start=hall.arrival();
  assert.equal(hall.location(start).id,'dance');
  assert.equal(site.pass(start.x,start.z),true);
  assert.equal(start.h,Math.PI);
  // The virtual eye must project the real avatar, facing the same
  // wall in estate coordinates even after the quarter turn.
  cam.position.set(271,y+1.6,G+8);
  cam.rotation.y=0;
  assert.ok(hall.enclosed(cam));
  let mirror=0;
  hall.reflect({getRenderTarget(){},setRenderTarget(){},render(s,c){
    mirror++;
    assert.equal(s,scene);
    assert.ok(c.layers.isEnabled(hall.layer)&&!c.layers.isEnabled(0));
    assert.ok(Math.abs(c.position.z-(G+2*2.67-8))<1e-6);
    assert.ok(Math.abs(c.position.x-271)<1e-6);
    assert.ok(c.getWorldDirection(new Vector3()).z>.999);
  }},cam);
  assert.equal(mirror,1);
  site.update(100,0,0,0,31);
  assert.equal(group.children.length,0);
  assert.equal(scene.children.length,1);
}));

test('the Recreation Center wall clears both the survey plinth and the lintel in either winding',()=>{
  for(const [a,b] of [[-350.5,-397.4],[-397.4,-350.5]]){
    const quads=[],batch={quad:(p,q,r)=>quads.push([p,q,r])};
    for(const [lo,hi] of [[26,33],[33,49]])
      assert.equal(gymDoorWall(batch,[265,a],[265,b],null,lo,hi,()=>30,null),true);
    assert.equal(quads.length,6);
    for(const [p,q,r] of quads){
      assert.ok((q[2]-p[2])*(b-a)>0);
      if(p[1]<33.75&&r[1]>31.359)
        assert.ok(Math.min(p[2],q[2])>=G+1||Math.max(p[2],q[2])<=G-1);
    }
  }
});

for(const compact of [true,false])test('Upper Elementary opens onto the lawn, compact='+compact,()=>fixtures(()=>{
  const scene=new Scene(),avatar={root:new Group()};
  scene.add(avatar.root);
  const hall=teachingWalk(scene,()=>33.3,compact,1);
  hall.update(X,-165,35,0,0);
  const name='Upper Elementary · 高年级教学楼',group=scene.getObjectByName(name);
  assert.ok(group.visible);
  assert.equal(hall.pass(X+.87,Z),false);
  assert.equal(hall.pass(X,Z,36.1),false);
  for(const sign of [-1,1])for(let i=0;i<=560;i++){
    const z=Z+.625-(sign<0?i:560-i)*.025;
    const p={x:X,y:hall.level(X,z),z,h:sign<0?0:Math.PI,dz:.025*sign,dx:0};
    assert.ok(Math.abs(p.y-33.52)<1e-5);
    assert.equal(hall.pass(X,z),true,String(z));
    assert.equal(hall.pass(X,z,35.12),true,String(z));
    const state={...p};
    hall.update(X,z,p.y+1.6,sign<0?2:0,0);
    assert.equal(hall.location(p)?.id,z>Z?undefined:z<Z-10.2?'classroom':'upper');
    assert.deepEqual(p,state);
    assert.equal(avatar.root.parent,scene);
    assert.equal(group.parent,scene);
  }
  const cam=new PerspectiveCamera(66,16/9,.08,500);
  cam.position.set(X,35.14,Z-5);
  assert.ok(hall.enclosed(cam));
  cam.rotation.y=Math.PI;
  assert.ok(!hall.enclosed(cam),'lawn visible');
  cam.position.set(X+6,35.14,Z-14);
  assert.ok(hall.enclosed(cam),'classroom wall blocks the view');
  for(const d of foyerDoors('upper').slice(1)){
    const start=hall.arrival(null,0,d.id);
    hall.update(start.x,start.z,start.y+1.62,0,0);
    assert.equal(hall.location(start).id,d.id);
    assert.ok(hall.pass(start.x,start.z),d.id);
    for(const dir of [1,-1]){
      for(let i=0;i<=55;i++){
        const t=dir===1?i/55:1-i/55,at=doorstep(d,1.31-2.43*t);
        const p={x:X+at.x,y:33.52,z:Z+at.z,h:dir>0?0:Math.PI,dx:0,dz:-dir};
        hall.update(p.x,p.z,35.14,0,0);
        assert.equal(hall.pass(p.x,p.z),true,d.id+' walk '+at.z);
        assert.equal(hall.pass(p.x,p.z,35.14),true,d.id+' lens');
        const old={...p};
        assert.equal(hall.location(p).id,at.z>d.z?'upper':d.id);
        assert.ok(Math.abs(hall.level(p.x,p.z)-p.y)<1e-6,[d.id,i,p.x,p.z].join());
        assert.deepEqual(p,old);
        assert.equal(avatar.root.parent,scene);
      }
    }
    assert.equal(hall.pass(X+d.x,Z+d.z,36.08),false);
    for(const s of [-1,1])assert.equal(hall.pass(X+d.x+s*1.027,Z+d.z),false);
    assert.equal(scene.getObjectByName(name),group);
  }
  hall.update(X,-82,35,0,0);
  assert.equal(group.parent,null);
  assert.equal(group.children.length,0);
}));

test('the facade and both survey seams clear the upper entrance in either winding',()=>{
  const line=[[306.6,-188],[307,-188],[307,-227],[307.2,-227],[307.2,-188],[311,-188.3]];
  for(const path of [line,line.slice().reverse()])for(let i=1;i<path.length;i++){
    const walls=[],batch={quad:(a,b,c)=>walls.push([a,b,c])};
    const split=upperDoorWall(batch,path[i-1],path[i],null,32,55,()=>33.3,null);
    if(i===3){assert.equal(split,false);continue}
    assert.equal(split,true);
    assert.ok(walls.some(([a,b,c])=>a[1]>36&&c[1]===55));
    for(const [a,b,c] of walls){
      if(a[1]>36||c[1]<33.52)continue;
      assert.ok(Math.min(a[0],b[0])>=X+1||Math.max(a[0],b[0])<=X-1||Math.max(a[2],b[2])<Z-19);
    }
  }
});

for(const compact of [true,false])test('one lamp pair covers both sides of the elementary lawn at night, compact='+compact,()=>fixtures(()=>{
  const scene=new Scene(),d=schoolDoor(scene,()=>33,compact);
  for(const z of [-128,-142,-154,-160,-182,-191,-201,-185,-160,-141,-122,-108]){
    d.update(X,z,2,0,35);
    const lights=[];
    scene.traverseVisible(o=>{if(o.isPointLight)lights.push(o)});
    assert.equal(lights.length,2,String(z));
    for(const lamp of lights){
      let p=lamp;
      while(p.parent!==scene)p=p.parent;
      assert.ok(p.name.startsWith(z< -156.5?'Upper':'Lower'));
    }
  }
  d.update(X,-160,0,0,35);
  scene.traverseVisible(o=>assert.ok(!o.isPointLight));
  d.update(0,0,0);
}));

for(const compact of [true,false])test('the theatre compass leads from the stepped seats to the porch, compact='+compact,()=>fixtures(()=>{
  const scene=new Scene(),site=schoolDoor(scene,()=>33,compact);
  const b={x:353.145,y:33+1.93+.595,z:-141.72,h:0};
  const prompts=new Set();
  let angle;
  const g=new Proxy({rotate:a=>angle=a,fillText:(s,x,y)=>{if(y<0)prompts.add(s)}},
    {get:(o,k)=>o[k]??(()=>{})});
  for(let i=0;i<410&&b.x>=342;i++){
    site.update(b.x,b.z,0,0,b.y+1.62,b);
    const place=site.teaching(b.z,b.x).location(b);
    assert.equal(place.id,'theatre');
    compass(g,place,compact);
    b.h+=angle;
    b.x+=.073*Math.sin(b.h);
    b.z-=.073*Math.cos(b.h);
    assert.ok(site.pass(b.x,b.z,null,b.y),'compass crossed a seat or wall');
    b.y=site.level(b.x,b.z,b.y);
  }
  assert.ok(b.x<342&&Math.abs(b.z+153.28)<.16,'return through the open west door');
  assert.deepEqual([...prompts],compact?['楼梯','通道','出口']:['STAIRS','PASSAGE','EXIT']);
  site.update(0,0,0,0,35);
  assert.equal(scene.children.length,0);
}));

for(const compact of [true,false])test('Secondary connects the two stair runs, corridor and CA without a scene change, compact='+compact,()=>fixtures(()=>{
  const scene=new Scene(),avatar={root:new Group()};
  scene.add(avatar.root);
  const hall=teachingWalk(scene,()=>33,compact,secondaryLayer);
  const name='Secondary · 中学部',base=33.045;
  hall.update(highX,highZ-15,35,0,0);
  const stairs=scene.getObjectByName('Secondary stairs · 中学楼梯');
  assert.ok(stairs.visible);
  assert.equal(scene.getObjectByName(name),undefined,'desks deferred behind divider');
  assert.equal(hall.pass(highX-1.04,highZ),false);
  assert.equal(hall.pass(highX-4,highZ+5),false,'centre wall');
  assert.equal(hall.pass(highX-4,highZ+5,36),false);
  assert.equal(hall.pass(highX-6.72,highZ+5),true,'turn at window');
  assert.equal(hall.pass(highX-2,highZ+8),false,'sidelight');
  const path=[[0,-.6],[0,3.77],[6.73,3.77],[6.73,6.23],[0,6.23],
    // Pass both discussion tables and circle back through the glass door.
    [0,11.13],[7.53,11.13],[7.53,11.95],[3.12,11.95],[3.12,11.13],[0,11.13],
    [0,14.91],[5.35,14.91]];
  const modes=[];
  let group;
  for(const points of [path,path.slice().reverse()]){
    let last;
    for(let i=1;i<points.length;i++){
      const [l,a]=points[i-1],[r,b]=points[i];
      const n=Math.ceil(Math.hypot(r-l,b-a)/.024),dx=(l-r)/n,dz=(b-a)/n;
      for(let j=0;j<=n;j++){
        const x=highX-l+j*dx,z=highZ+a+j*dz,y=hall.level(x,z)??base;
        hall.update(x,z,y+1.62,0,0);
        if(!group)group=scene.getObjectByName(name);
        assert.ok(group);
        if(last!=null)assert.ok(Math.abs(y-last)<.017,[y,last,x,z].join());
        last=y;
        assert.equal(hall.pass(x,z),true,[x,z].join());
        assert.equal(hall.pass(x,z,y+1.62),true);
        const p={x,y,z,h:Math.atan2(dx,-dz),dx,dz};
        const before={...p},state=hall.location(p);
        if(state?.id!==modes.at(-1))modes.push(state?.id);
        assert.equal(group.parent,scene);
        assert.equal(stairs.parent,scene);
        assert.equal(avatar.root.parent,scene);
        assert.deepEqual(p,before);
      }
    }
  }
  assert.deepEqual(modes,['high','ca','high',undefined]);
  for(const [u,d] of [[2.4,9.78],[4.28,9.82],[6.82,9.82],[4,13.34]])
    assert.equal(hall.pass(highX-u,highZ+d),false,'partition, tables and rear wall');
  const wing=group.children.filter(m=>m.isMesh);
  assert.equal(wing.length,13);
  assert.ok(wing.reduce((n,m)=>n+m.geometry.index.count/3,0)<22500);
  const camera=new PerspectiveCamera(60,16/9,.08,500);
  camera.position.set(highX,base+1.6,highZ+2.5);
  assert.equal(hall.enclosed(camera),false,'look out at the plaza');
  const street=(u,h,d)=>hall.street(new Vector3(highX+u,base+h,highZ+d));
  const visible=street(.6,1.57,3.7);
  for(const u of [-1.01,1.01])for(const h of [0,2.41]){
    assert.ok(visible.containsPoint(new Vector3(highX+u,base+h,highZ-.001)),'clear jamb');
  }
  assert.ok(visible.containsPoint(new Vector3(304.5,34,-350.4)),'opposite court');
  assert.ok(!visible.containsPoint(new Vector3(304.5,34,-488)),'behind the school');
  hall.restore();
  for(const args of [[0,1.57,1.5],[0,1.57,2.6],[1.75,1.57,3.5],[0,5.2,4],[-3,2,4],[0,2,5.2]]){
    assert.equal(street(...args),undefined,'unrestricted near steps, roof or corners');
  }
  camera.rotation.y=Math.PI;
  assert.equal(hall.enclosed(camera),true,'face the divider');
  camera.rotation.y=0;
  camera.position.set(highX,base+5.2,highZ+6.7);
  assert.equal(hall.enclosed(camera),true,'no exterior beyond divider');
  camera.position.set(304.25,base+5.22,-268.65);
  camera.lookAt(307.66,base+5.22,-276.5);
  assert.equal(hall.enclosed(camera),true);
  const ray=new Raycaster(camera.position,camera.getWorldDirection(new Vector3()),0,13);
  group.updateMatrixWorld();stairs.updateMatrixWorld();
  assert.equal(ray.intersectObject(group,true).length,0,'clear diagonal through the CA jamb');
  const hit=ray.intersectObject(stairs,true)[0];
  assert.ok(hit&&hit.object.visible,'landing wall visible from the classroom');
  camera.rotation.set(0,Math.PI,0);
  hall.enclosed(camera);
  assert.ok(!hit.object.visible,'stair hidden behind the camera');
  hall.restore();
  assert.equal(stairs.children.filter(o=>o.isMesh).every(o=>o.visible),true);
  const arrival=hall.arrival();
  assert.equal(hall.location(arrival).id,'ca');
  assert.equal(hall.pass(arrival.x,arrival.z),true);
  // Each 2F doorway stays in the same scene and works both ways.
  for(const d of foyerDoors('high').filter(d=>d.id!=='ca')){
    const start=hall.arrival(null,0,d.id);
    hall.update(start.x,start.z,start.y+1.6,0,0);
    assert.equal(hall.location(start)?.id,d.id);
    assert.equal(hall.pass(start.x,start.z),true,d.id+' arrival');
    for(const direction of [-1,1])for(let i=0;i<=82;i++){
      const gap=(i-41)*.025*direction,at=doorstep(d,gap);
      const p={x:highX-at.x,z:highZ+8-at.z,y:base+3.6,
        h:d.h+Math.PI,dx:-Math.sin(d.h),dz:Math.cos(d.h)};
      hall.update(p.x,p.z,p.y+1.6,0,0);
      assert.equal(hall.pass(p.x,p.z),true,d.id+' '+gap);
      assert.equal(hall.pass(p.x,p.z,p.y+1.6),true,d.id+' lens '+gap);
      const copy={...p};
      // Sample 41 sits exactly on the seam. In particular, the science
      // sill at (313.42, -271.04) must stay on 2F in both directions.
      assert.equal(hall.location(p)?.id,gap>0?'high':d.id,d.id+' '+gap);
      assert.ok(Math.abs(hall.level(p.x,p.z)-p.y)<1e-6,[d.id,i,p.x,p.z].join());
      assert.deepEqual(p,copy);
      assert.equal(avatar.root.parent,scene);
    }
    assert.equal(hall.pass(highX-d.x,highZ+8-d.z,base+6.11),false);
    for(const s of [-1,1])assert.equal(hall.pass(highX-d.x+s*.883,highZ+8-d.z),false);
    assert.equal(scene.getObjectByName(name),group);
  }
  hall.update(0,0,35,0,0);
  assert.deepEqual(scene.children,[avatar.root]);
  assert.equal(group.children.length+stairs.children.length,0);
}));

test('the two flights have 22 tiled treads at the same heights as the walker',()=>fixtures(()=>{
  const room=makeSchoolRoom(secondaryStair,true,[]);
  try{
    const meshes=room.scene.children.filter(o=>o.isMesh);
    assert.ok(meshes.length<=5);
    const glass=meshes.find(m=>m.geometry.index.count===6).material;
    room.setSky(2,0);
    // The pane shader switches to its night view. See school-outlook.js.
    assert.equal(glass.userData.outlook.y,1);
    room.setSky(0,0);
    assert.equal(glass.userData.outlook.y,0);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<3500);
    for(const side of [-1,1])for(let i=0;i<11;i++){
      const x=side<0?2.49+i*.3:5.49-i*.3,d=side<0?3.77:6.23;
      const y=stairY(x,d);
      assert.ok(Math.abs(y-((side>0?11:0)+i+1)*1.8/11)<1e-6);
      const ray=new Raycaster(new Vector3(x,y+.15,-d+.225),new Vector3(0,-1,0),0,.2);
      const hit=ray.intersectObjects(meshes,false)[0];
      assert.ok(hit&&Math.abs(y-hit.point.y)<.006,'tread '+[x,y,d]);
    }
  }finally{room.dispose()}
}));

test('the Secondary facade preserves the panels and clears the central pair',()=>{
  for(const [x,u] of [[310.5,303],[303,310.5]]){
    const walls=[];
    assert.ok(upperDoorWall({quad:(a,b,c)=>walls.push([a,b,c])},[x,-284],[u,-284],null,32,55,()=>33,null));
    assert.equal(walls.length,4);
    assert.equal(walls.filter(([a,b,c])=>a[1]<34&&c[1]>34&&Math.abs((a[0]+b[0])/2-highX)<.99).length,0);
    assert.ok(walls.some(([a,b,c])=>a[1]>35.4&&c[1]===55));
  }
});

for(const compact of [true,false])test('both basketball exits, weight room and trophy lounge fit the same shell, compact='+compact,()=>fixtures(()=>{
  const scene=new Scene(),site=schoolDoor(scene,()=>30,compact);
  const hall=site.teaching(G),y=31.359;
  const names=['Recreation Center · 体艺综合楼','Weight room · 健身室','First floor gym · 一楼球场'];
  const find=i=>scene.getObjectByName(names[i]);
  // Driving past on the west side should never build the gym interiors.
  for(let i=0;i<85;i++){
    site.update(242,G+42-i,0,0,32);
    assert.ok(!find(1)&&!find(2));
  }
  site.update(271.83,G,0,0,32);
  assert.ok(find(1)&&!find(2));
  site.update(278,G,0,0,32);
  assert.ok(find(2));
  scene.updateMatrixWorld();
  const fixtures=[];
  for(let i=0;i<3;i++)for(const m of find(i).children.filter(o=>o.isMesh)){
    const box=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
    // The existing glazed facade projects 30 cm over the entrance landing.
    assert.ok(box.min.x>=(i===0?264.7:265)&&box.max.x<=334.6,[m.parent.name,box.min.x,box.max.x].join());
    assert.ok(box.min.z>=-397.4&&box.max.z<=-350.5);
    fixtures.push(m);
  }
  const start=hall.arrival(null,0,'fitness');
  assert.equal(hall.location(start).id,'fitness');
  assert.equal(start.h,0);
  assert.equal(site.pass(start.x,start.z),true);
  const gym=hall.arrival(null,0,'arena');
  assert.equal(hall.location(gym).id,'arena');
  assert.equal(site.pass(gym.x,gym.z),true);
  const go=(x,z,X,Z)=>{
    const length=Math.hypot(x-X,z-Z);
    for(let i=0;i<=120;i++){
      const a=x+(X-x)*i/120,b=z+(Z-z)*i/120;
      assert.equal(site.pass(a,b),true,[a,b].join());
      assert.equal(site.pass(a,b,y+1.62),true);
      assert.ok(Math.abs(site.level(a,b)-y)<1e-6);
    }
    // A collision bypass alone would leave a visually solid wall.
    for(const direction of [-1,1]){
      const origin=new Vector3(direction===1?x:X,y+1.62,direction===1?z:Z);
      const ray=new Raycaster(origin,new Vector3(X-x,0,Z-z).normalize().multiplyScalar(direction),0,length);
      assert.equal(ray.intersectObjects(fixtures,false).length,0,[x,z,X,Z].join());
    }
  };
  go(271.83,G,271.83,G-4.65);
  go(271.83,G-4.65,278.44,G-4.65);
  go(274,G,285.1,G);
  go(285.1,G-5.25,285.1,G+5.25);
  for(const s of [-1,1]){
    go(285.1,G+s*5.25,309.2,G+s*5.25);
    for(const j of [-1,1]){
      assert.equal(site.pass(287.12,G+s*5.25+1.38*j),false,'exit surround');
      assert.equal(site.pass(271.83+j,G-2.5),false,'weight room jamb');
    }
    assert.equal(site.pass(287.12,G+s*5.25,y+2.67),false,'court head');
    assert.equal(hall.location({x:297,z:G+s*7}).exit.x,s*5.25);
  }
  assert.equal(site.pass(287.16,G),false,'painted wall beneath scoreboard');
  // Past the near baseline the gym no longer retains either side room.
  site.update(310,G,0,0,33);
  assert.ok(!find(1)&&find(2));
  site.update(352,G,0,0,32);
  for(let i=0;i<3;i++)assert.ok(!find(i));
}));

for(const compact of [true,false])test('spring concert and assembly share the court junction, compact='+compact,()=>fixtures(()=>{
  const scene=new Scene(),site=schoolDoor(scene,()=>30,compact),hall=site.teaching(G);
  const concert=hall.arrival(null,0,'stage'),photo=hall.arrival(null,0,'stage',6),y=concert.y;
  const group=id=>scene.getObjectByName(id);
  const event='Alumni assembly · 校友会成立大会',set='Spring concert · 春季音乐会';
  for(const p of [concert,photo]){
    assert.equal(hall.location(p).id,'stage');
    site.update(p.x,p.z,0,0,p.y+1.62);
    assert.equal(site.pass(p.x,p.z,null,p.y),true);
    if(p===concert)assert.ok(group(set)&&!group(event),'only the concert at the south entrance');
  }
  const actor=group(set),props=group(event),court=group('First floor gym · 一楼球场');
  for(const index of [6,7]){
    const p=hall.arrival(null,0,'stage',index);
    const [x,,z,a]=hall.shots.stage[index];
    assert.deepEqual([p.x,p.z,p.h],[x,z,a*Math.PI/180]);
    assert.equal(hall.location(p).id,'stage');
    assert.ok(site.pass(p.x,p.z,null,p.y));
  }
  const chairs=court.children.find(m=>m.material.name==='chairs');
  const far=props.children.find(m=>m.material.name==='far');
  const screens=props.children.filter(m=>m.material.name==='screen');
  assert.equal(screens.length,2);
  const camera=new PerspectiveCamera(56,1.3,.1,800);
  camera.rotation.y=-Math.PI/2;
  for(const x of [300,320,325,312,300]){
    site.update(x,G,0,0,y+1.62);
    camera.position.set(x,y+1.62,G);
    assert.ok(hall.enclosed(camera));
    assert.ok(props.visible&&screens.every(m=>m.visible));
    assert.equal(chairs.visible,x>310&&x<325);
    const {geometry:g}=chairs;
    assert.equal(g.drawRange.start,x===325?g.index.count:0);
    if(x===320)assert.ok(g.drawRange.count>0&&g.drawRange.count<g.index.count);
    else assert.equal(g.drawRange.count,x===312?g.index.count:0);
    assert.equal(far.visible,x===300);
    assert.ok(!actor.visible&&group(event)===props);
    assert.equal(site.pass(320,G),true);
    assert.equal(site.pass(320,G+2.767),false);
    hall.restore();
  }
  const doorZ=-365.705;
  site.update(285.1,doorZ,0,0,y+1.62);
  assert.equal(site.pass(284.11,doorZ),false,'west jamb');
  assert.equal(site.pass(286.09,doorZ),false,'east jamb');
  assert.equal(site.pass(285.1,doorZ,y+2.65),false,'lintel');
  scene.updateMatrixWorld();
  const meshes=[...actor.children,...group('Recreation Center · 体艺综合楼').children.filter(m=>m.isMesh)];
  for(const m of meshes){
    const bounds=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
    assert.ok(bounds.min.x>=264.7&&bounds.max.x<=334.6&&bounds.min.z>=-397.4&&bounds.max.z<=-350.5,m.parent.name);
  }
  for(const sign of [-1,1]){
    const ray=new Raycaster(new Vector3(285.1,y+1.61,doorZ-2*sign),new Vector3(0,0,sign),0,4);
    assert.equal(ray.intersectObjects(meshes,false).length,0,'unobstructed doorway');
  }
  let feet=y;
  const path=[[285.1,-368.7],[285.1,-352.46],[282.6,-352.46],[282.67,-358.5],[280.65,-358.5]];
  const route=[...path,...path.slice(0,-1).reverse()];
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[a,b]=route[i],steps=Math.ceil(Math.hypot(a-x,b-z)/.046);
    for(let j=0;j<=steps;j++){
      const u=x+(a-x)*j/steps,v=z+(b-z)*j/steps;
      assert.equal(site.pass(u,v,null,feet),true,[u,v,feet].join());
      assert.equal(site.pass(u,v,feet+1.62,feet),true,'camera');
      const level=site.level(u,v,feet);
      assert.ok(Math.abs(level-feet)<.028);
      feet=level;
    }
    if(i===4)assert.ok(Math.abs(feet-y-.493)<1e-5);
  }
  assert.equal(feet,y);
  site.update(240,G-55,0,0,y+1.62);
  assert.ok(!group(event)&&!group(set));
  assert.equal(props.children.length+actor.children.length,0);
}));

for(const compact of [true,false])test('the concert doorway sees the turn for the stair and back, compact='+compact,()=>fixtures(()=>{
  const scene=new Scene(),site=schoolDoor(scene,()=>30,compact),hall=site.sports;
  const camera=new PerspectiveCamera(59,1.55,.1,170),eye=hall.arrival(null,0,'stage').y+1.61;
  const end='Court passage · 球场走廊',room='Spring concert · 春季音乐会';
  const ray=new Raycaster();
  ray.layers.set(hall.layer);
  for(const [z,d,id] of [[-362,-1,end],[-368,-1,end],[-391,1,room],[-384,1,room]]){
    site.update(285.1,z,0,0,eye);
    camera.position.set(285.1,eye,z);
    camera.lookAt(285.1,eye,z+d);
    assert.ok(hall.enclosed(camera));
    const opposite=scene.getObjectByName(id);
    assert.ok(opposite?.visible,id+' seen from '+z);
    scene.updateMatrixWorld();
    ray.setFromCamera({x:0,y:0},camera);
    const hit=ray.intersectObjects([opposite],true)[0];
    assert.ok(hit&&Math.abs(hit.point.z-(d<0?-393.16:-351.27))<.33,id+' closes the far doorway at '+hit?.point.z);
    hall.restore();
    camera.lookAt(285.1,eye,z-d);
    hall.enclosed(camera);
    assert.equal(opposite.visible,false,'behind the observer');
    hall.restore();
  }
}));
