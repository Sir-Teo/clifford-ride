import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lobbyIndex} from '../tower-entry.js';
import {banshanMap,banshanPlants,banshanBlocked,banshanLift,makeBanshanGarden} from '../banshan-garden.js';

W.setData(data);
W.prepRoads();
const {D,ground,lin,inside,roadGap}=W;
const lobby=lobbyIndex(D,W.roads,W);
const p=D.buildings.slice(1138,1141).map(b=>W.pts(b[4]));
const school=D.yuxian.plan.map(s=>s.p).concat(D.areas.slice(144,148).map(s=>W.pts(s[1])));
const mesh=new W.Buf(),parts=[],walls=[],signs=[];
const plants=makeBanshanGarden({ground,lin,walls,buf:()=>mesh,sign:(...s)=>signs.push(s),
  box:(...b)=>parts.push(b),solid(){},cyl:(...c)=>parts.push(c)});
const height=(x,z)=>ground(x,z)+banshanLift(x,z,ground);

test('Hillside footways meet each lobby apron, leaving Yuxian and Funing Road clear',()=>{
  assert.ok(D.banshan&&mesh.nv);
  for(let i=0;i<3;i++){
    const entry=lobby(1138+i,p[i],Math.max(...p[i].map(q=>ground(...q)))+.25);
    const x=entry.x-entry.dz*entry.apron,z=entry.z+entry.dx*entry.apron;
    assert.ok(banshanLift(x,z,ground)>.075);
    assert.ok(banshanBlocked({x,z,k:0,s:1}));
  }
  for(let j=0;j<mesh.nv;j++){
    const [x,y,z]=mesh.P.subarray(j*3,j*3+3);
    assert.ok(Number.isFinite(y)&&roadGap(x,z)>0);
    assert.ok(!p.some(r=>inside(r,x,z))&&!school.some(r=>inside(r,x,z)));
  }
  assert.equal(banshanLift(1155,275,ground),0);
  assert.equal(banshanBlocked({x:1155,z:275,k:1,s:1}),false);
  assert.ok(parts.every(b=>b.slice(1,6).every(Number.isFinite)&&b[4]>0&&b[5]>0));
  assert.ok(walls.every(w=>w.length===4&&w.every(Number.isFinite)));
});

test('Stone landings and garden stairs track the moving camera without full-height jumps',()=>{
  assert.equal(signs[0][0],'祈福·半山臻品');
  let previous=height(1192,243),steps=0;
  for(let i=1;i<=630;i++){
    const x=1192+i*.05,current=height(x,243);
    if(previous-current>.14)steps++;
    assert.ok(Math.abs(current-previous)<.2,'abrupt step at '+x);
    previous=current;
  }
  assert.ok(steps>=12);
  for(const [a,b] of banshanMap.paths){
    for(let j=0;j<=10;j++){
      const x=a[0]+(b[0]-a[0])*j/10,z=a[1]+(b[1]-a[1])*j/10;
      assert.ok(banshanLift(x,z,ground)>.05);
    }
  }
});

test('Planter stems sit on stone caps, clear of towers and path centres',()=>{
  assert.equal(plants.length,banshanPlants().length);
  for(const {x,z,lift} of plants){
    assert.ok(!p.some(r=>inside(r,x,z)));
    assert.ok(banshanMap.beds.some(r=>inside(r,x,z)));
    assert.ok(Math.abs(banshanLift(x,z,ground)-lift-.025)<.002);
    assert.ok(banshanBlocked({x,z,k:2}));
    for(const [[a,b],[c,d],r] of banshanMap.paths){
      const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
      assert.ok(Math.hypot(x-a-t*u,z-b-t*v)>r+.4);
    }
  }
});
