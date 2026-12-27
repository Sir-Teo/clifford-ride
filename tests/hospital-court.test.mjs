import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {hospitalCourtPart,makeHospitalSouth,southCourtBlocked,southCourtLift} from '../hospital-court.js';

W.setData(data);
W.prepRoads();
const ground=W.ground,buildings=W.D.buildings;

function datum(b){
  const p=W.pts(b[4]);
  let y=-Infinity;
  for(const [i,[x,z]] of p.entries()){
    const [X,Z]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(X-x,Z-z)/2);
    for(let j=0;j<n;j++)y=Math.max(y,ground(x+(X-x)*j/n,z+(Z-z)*j/n));
  }
  return y+.25;
}

const tops=buildings.flatMap((b,i)=>{
  const hospitalCourt=hospitalCourtPart(i,b[6]);
  if(!hospitalCourt)return [];
  const lo=datum(buildings[b[6].base??i]);
  return [{hospitalCourt,p:W.pts(b[4]),lo,top:lo+b[6].height}];
});
const court=tops.find(t=>t.hospitalCourt==='court');

function render(tops){
  const meshes={},parts=[],walls=[],signs=[],fans=[];
  const plants=makeHospitalSouth({tops,ground,lin:W.lin,mats:{lobbyGlass:{},clinicLight:{}},
    buf:name=>meshes[name]??=new W.Buf(),
    box:(m,x,y,z,w,h,d,c,yaw)=>parts.push({m,x,y,z,w,h,d,c,yaw}),
    solid:(x,z,w,d,yaw)=>walls.push({x,z,w,d,yaw}),
    sign:(label,x,y,z)=>signs.push({label,x,y,z}),
    cyl:(m,x,y,z,r,h)=>fans.push({m,x,y,z,r,h}),
  });
  return {meshes,parts,walls,signs,plants,fans};
}
const porch=render([court]),hall=render(tops.filter(t=>t!==court));

test('the profiled hospital selects one courtyard and both stepped parts of No. 3',()=>{
  assert.ok(W.D.hospitalNorth);
  assert.deepEqual(tops.map(t=>t.hospitalCourt).sort(),['court','east','hall']);
  assert.ok(data.buildings.every((b,i)=>!hospitalCourtPart(i,b[6])));
  assert.equal(hospitalCourtPart(918,{height:19.8}),undefined);
  assert.equal(hospitalCourtPart(919,{height:23.736}),undefined);
  assert.equal(render([]).plants.length,0);
  assert.equal(hall.fans.length,24);
  assert.deepEqual(hall.signs.map(s=>s.label),['祈 福 医 院','三 号 楼','祈 福 御 膳 坊','CLIFFORD HERBAL CUISINE']);
  assert.equal(porch.signs[0].label.replaceAll(' ',''),'祈福医院');
});

test('the five glazed slots and south threshold fit the local grade below the shared podium',()=>{
  const slots=porch.parts.filter(p=>p.m==='metal'&&p.d===5.66&&p.w>1);
  assert.equal(slots.length,5);
  for(const [i,slot] of slots.entries()){
    const {x,z,y}=slot;
    assert.ok(Math.abs(x+241.95-4.3*(i-2))<.04);
    assert.ok(Math.abs(z+637.18)<.09);
    assert.ok(y>ground(x,z)+4.6&&y<ground(x,z)+7);
  }
  const g=(x,z)=>ground(x,z)+southCourtLift(x,z,ground);
  const level=g(-241.95,-640.5);
  assert.ok(level<court.lo-5);
  for(let x=-245.6;x< -238.2;x+=.15){
    let prev=g(x,-640.5);
    assert.ok(Math.abs(prev-level)<.01);
    for(let z=-640.4;z< -618.95;z+=.1){
      const next=g(x,z);
      assert.ok(Math.abs(next-prev)<.024);
      prev=next;
    }
  }
  assert.ok(porch.walls.every(p=>Math.abs(p.x+241.95)>4||p.z< -639));
  for(const [x,z] of [[-242,-614.3],[-414,-592],[-374.9,-634]])assert.equal(southCourtLift(x,z,ground),0);
});

test('skylights and planter roots sit inside the U on its own roof plane',()=>{
  const lights=porch.parts.filter(p=>p.m==='metal'&&p.w===2.02&&p.d===1.82);
  assert.equal(lights.length,2*8*10);
  for(const {x,y,z} of lights){
    assert.ok(W.inside(court.p,x,z)&&y>court.top-.95&&y<court.top);
  }
  const roots=porch.plants.filter(t=>t.y>court.top-.95);
  assert.ok(roots.length>44&&roots.some(t=>t.k===0)&&roots.some(t=>t.k===1));
  for(const {x,y,z} of roots){
    assert.ok(W.inside(court.p,x,z)&&y<court.top+.65);
    assert.ok(!lights.some(t=>Math.abs(x-t.x)<1.1&&Math.abs(z-t.z)<1.02));
  }
});

test('both halls leave the roads free and remove only local obstructions',()=>{
  const cleared=W.D.items.filter(([x,z,k])=>southCourtBlocked({x:x/10,z:z/10,k}));
  const vehicles=cleared.filter(p=>p[2]===4);
  assert.equal(vehicles.length,2);
  for(const [x,z] of vehicles)assert.ok(Math.abs(x/10+242)<4&&Math.abs(z/10+617)<.5);
  assert.ok(!cleared.some(p=>p[2]===3));
  for(const [x,z] of [[-242.2,-624.4],[-245.1,-641.2],[-388.6,-631.8],[-386,-616]])
    assert.ok(southCourtBlocked({x,z,k:0}));
  for(const {parts,walls,meshes} of [porch,hall]){
    for(const {x,z,w,d,yaw} of [...walls,...parts]){
      assert.ok(w>0&&d>0);
      for(const a of [-w/2,w/2])for(const b of [-d/2,d/2]){
        const X=x+Math.cos(yaw)*a+Math.sin(yaw)*b,Z=z-Math.sin(yaw)*a+Math.cos(yaw)*b;
        assert.ok(W.roadGap(X,Z)>.6,X+' '+Z);
      }
    }
    for(const {y,h} of parts)assert.ok(Number.isFinite(y)&&h>0);
    for(const {P,I,U,N,ni,nv} of Object.values(meshes)){
      assert.ok(P.subarray(0,3*nv).every(Number.isFinite));
      assert.ok(U.subarray(0,2*nv).every(Number.isFinite));
      for(let i=0;i<ni;i+=3){
        const [a,b,c]=I.subarray(i,i+3);
        const A=[0,1,2].map(j=>P[b*3+j]-P[a*3+j]),B=[0,1,2].map(j=>P[c*3+j]-P[a*3+j]);
        const dot=N[4*a]*(A[1]*B[2]-A[2]*B[1])+N[4*a+1]*(A[2]*B[0]-A[0]*B[2])+N[4*a+2]*(A[0]*B[1]-A[1]*B[0]);
        assert.ok(dot>0,'inverted or degenerate quad');
      }
    }
  }
});

test('the entrance plinth reaches the low end of the slope and planter caps do not overlap',()=>{
  for(const {parts} of [hall,porch]){
    const plinth=parts.find(p=>p.h===1.29&&p.d===.081);
    const {x,y,z,w,yaw}=plinth;
    for(let i=0;i<=20;i++){
      const u=(i/20-.5)*w;
      assert.ok(y<ground(x+u*Math.cos(yaw),z-u*Math.sin(yaw)));
    }
  }
  const caps=porch.parts.filter(p=>p.h===.115&&p.y>court.top-.95);
  assert.equal(caps.length,10);
  for(const [i,a] of caps.entries())for(const b of caps.slice(0,i)){
    const c=Math.cos(a.yaw),s=Math.sin(a.yaw);
    const u=(b.x-a.x)*c-(b.z-a.z)*s,d=(b.x-a.x)*s+(b.z-a.z)*c;
    assert.ok(Math.abs(u)>(a.w+b.w)/2||Math.abs(d)>(a.d+b.d)/2);
  }
});

test('paving follows the full turn beneath both No. 3 canopies and the ride stays on its surface',()=>{
  const {P,I,ni}=hall.meshes.pave;
  let south=0,east=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3);
    const [x,y,z]=[0,1,2].map(k=>(P[3*a+k]+P[3*b+k]+P[3*c+k])/3);
    assert.equal(southCourtLift(x,z,ground),.075);
    assert.ok(Math.abs(y-ground(x,z)-.075)<.025);
    assert.ok(W.roadGap(x,z)>.6);
    if(x> -404&&z> -615.8)south++;
    if(x> -391.6&&z< -616)east++;
  }
  assert.ok(south>100&&east>100);
  for(const [x,z] of [[-390,-619],[-390,-613],[-398,-613],[-412,-613],[-402,-607],[-430,-602]]){
    assert.equal(southCourtLift(x,z,ground),.075);
    assert.ok(southCourtBlocked({x,z,k:0}));
  }
  for(const [x,z] of [[-390,-633],[-380,-618],[-392,-607]])assert.equal(southCourtLift(x,z,ground),0);
});

test('the lobby image spans the sliding doors continuously without repeating at every pane',()=>{
  for(const [{meshes},count] of [[porch,10],[hall,6]]){
    const glass=meshes.lobbyGlass;
    // The shallow arched windows are drawn before the sliding doors.
    for(let i=0;i<count;i++){
      const k=2*(glass.nv-4*(count-i));
      assert.ok(Math.abs(glass.U[k]-i/count)<1e-6);
      assert.ok(Math.abs(glass.U[k+2]-(i+1)/count)<1e-6);
      assert.equal(glass.U[k+1],0);
      assert.equal(glass.U[k+5],1);
    }
  }
});

test('the garden floor and equipment bases meet the decks below the parapets',()=>{
  const slab=porch.parts.find(p=>p.w===49.06);
  assert.ok(slab.y<court.top-.95&&slab.y+slab.h>court.top-.95);
  const bases=hall.parts.filter(p=>[35.41,35,7.11,5.46,2.21].includes(p.w));
  assert.equal(bases.length,16);
  for(const p of bases){
    const t=tops.find(t=>W.inside(t.p,p.x,p.z));
    assert.ok(t&&p.y<t.top-.95&&p.y+p.h>t.top-.95);
  }
});

test('the tiled No. 3 island has five tall palms and open access from each end',()=>{
  const palms=hall.plants.filter(t=>t.k===1&&t.s>1);
  assert.equal(palms.length,5);
  const bed=hall.walls.find(p=>p.w>25);
  for(const p of palms){
    assert.ok(Math.abs(p.x-bed.x)<bed.w/2-.8&&Math.abs(p.z-bed.z)<.1);
    assert.ok(p.s*p.stretch*7.5>11&&p.s*p.stretch*7.5<14);
    assert.equal(southCourtLift(p.x,p.z,ground),.075);
  }
  for(const [x,z] of [[-430,-606],[-400.42,-606],[-414.6,-613]]){
    assert.ok(hall.walls.every(t=>Math.abs(t.x-x)>t.w/2+.69||Math.abs(t.z-z)>t.d/2+.69));
    assert.equal(southCourtLift(x,z,ground),.075);
  }
  const [entry,number,cuisine,english]=hall.signs;
  assert.ok(Math.abs(entry.x-number.x)<.05&&number.y>entry.y+16);
  assert.ok(cuisine.x<entry.x-10&&cuisine.y>english.y);
  const lamps=hall.parts.filter(t=>t.w===.133&&t.m==='clinicLight');
  assert.equal(lamps.length,11);
  assert.ok(lamps[5].z>lamps[0].z+.94&&lamps[5].z>lamps.at(-1).z+.94);
});
