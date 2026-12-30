import {springGrade} from '../spring-grade.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {mapFootprints} from '../ride-charts.js';
import {yuxiuModel,makeYuxiu,yuxiuLift,atYuxiu,yuxiuMap} from '../yuxiu.js';
import {yuxiuTrip,yuxiuSpeed,yuxiuView} from '../yuxiu-ride.js';
import {yuxiuDrive} from '../yuxiu-parking.js';

W.setData(data);W.prepRoads();
const {D,ground}=W;
test('Yuxiu is tied to both footprints, roads and both sports patches',()=>{
  assert.equal(D.yuxiu.school,D.buildings[5772]);
  assert.equal(D.yuxiu.hall,D.buildings[5767]);
  assert.equal(yuxiuModel(D),D);
  assert.equal(data.yuxiu,undefined);
  for(const i of [5767,5772]){
    const buildings=data.buildings.slice();
    buildings[i]=structuredClone(buildings[i]);buildings[i][4][4]++;
    const d={...data,buildings};
    assert.equal(yuxiuModel(d),d);
  }
  for(const d of [{...data,sport:[]},{...data,roads:[]},{}, {buildings:[]}]){
    assert.equal(yuxiuModel(d),d);
  }
});
test('All five sites appear once on the planner before and after building batches',()=>{
  const sites=[...D.kangyiInfill,D.waterClub,D.yuxiu.school,D.yuxiu.hall,...D.mingjia.plan,...D.hilltop.plan];
  const tops=sites.map(b=>({p:W.pts(b[4])}));
  for(const group of [mapFootprints(W),mapFootprints({...W,tops})]){
    const rings=group.map(p=>JSON.stringify(p));
    assert.ok(!rings.includes(JSON.stringify(W.pts(D.mingjia.old[4]))));
    for(const {p} of tops)assert.equal(rings.filter(r=>r===JSON.stringify(p)).length,1);
  }
});

const boxes=[],shapes=[],signs=[],solids=[],panels={},tops=[],goals=[],patches=[],walls=[];
const plants=makeYuxiu({box:(...a)=>boxes.push(a),cyl:(...a)=>shapes.push(a),ball:(...a)=>shapes.push(a),
  buf:k=>panels[k]??=new W.Buf(),lin:W.lin,ground,tops,walls,solid:(...a)=>solids.push(a),
  patch:(...a)=>patches.push(a),schoolGoal:(...a)=>goals.push(a),sign:(...a)=>signs.push(a)},D.yuxiu);
test('Five teaching levels and a separate low hall retain the full outline and roof gap',()=>{
  assert.deepEqual(tops.map(t=>t.floors),[5,2]);
  assert.deepEqual(tops.map(t=>t.p),[D.yuxiu.school,D.yuxiu.hall].map(b=>W.pts(b[4])));
  assert.ok(!W.inside(tops[0].p,-968,151)&&!W.inside(tops[0].p,-968,174));
  assert.ok(W.inside(tops[0].p,-990,151));
  assert.ok(boxes.length>500&&panels.dquPane.nv>400);
  assert.ok(signs.some(([s,x,y])=>s==='番禺毓秀小学'&&x< -1000&&y>tops[0].top-3));
  for(const [,x,y,z,w,h,d] of boxes)assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
  for(const [,x,y,z,r] of shapes)assert.ok([x,y,z,r].every(Number.isFinite)&&r>0);
  assert.ok(boxes.some(([,x,y,z,w,h])=>x===-968&&z===171&&y>tops[0].lo+3.6&&w>=4&&h>10));
  assert.equal(plants.filter(t=>t.k===0&&t.s>1.4).length,2);
});
test('An unobstructed wheel line runs up from the west and under the south portal',()=>{
  const route=[[-1114,103],[-1010,121],[-1012.5,136],[-1011,178],[-1007,182],[-968,182],[-968,158]];
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[X,Z]=route[i],n=Math.ceil(Math.hypot(X-x,Z-z)*4);
    for(let j=1;j<=n;j++){
      const a=x+(X-x)*j/n,b=z+(Z-z)*j/n;
      assert.ok(yuxiuLift(a,b)>.07,`paving at ${a} ${b}`);
      assert.ok(!solids.some(([u,v,w,d])=>Math.abs(a-u)<w/2+.51&&Math.abs(b-v)<d/2+.51),`wall at ${a} ${b}`);
      for(const [u,v,U,V] of walls){
        const t=Math.max(0,Math.min(1,((a-u)*(U-u)+(b-v)*(V-v))/((U-u)**2+(V-v)**2)));
        assert.ok(Math.hypot(a-u-t*(U-u),b-v-t*(V-v))>.55);
      }
      assert.ok(!plants.some(t=>t.k!==2&&Math.hypot(a-t.x,b-t.z)<1.05));
    }
  }
  assert.ok(atYuxiu({x:-1111.8,z:107.3})&&!atYuxiu({x:-1115,z:103}));
  assert.equal(yuxiuLift(-1116,103),0);
  assert.deepEqual(yuxiuMap.decks[0][0],[-1114.5,98]);
});
test('The western pavement follows the uphill grade with a gentle crossfall',()=>{
  for(let x=-1101;x<=-1037;x++){
    const z=103+(x+1114)*.171;
    assert.ok(Math.abs(ground(x,z+3)-ground(x,z-3))<.15);
    assert.ok(Math.abs(ground(x,z)-ground(x+1,z+.171))<.14);
  }
});
test('Two goals face along the long axis of the athletics field',()=>{
  assert.deepEqual(patches[0].slice(0,4),[-1097,164,-1013,212]);
  assert.equal(goals.length,2);
  for(const [i,g] of goals.entries()){
    const [x,y,z,dx,dz]=g;
    assert.deepEqual([x,z,dx,dz],[i?-1026:-1084,188,i?1:-1,0]);
    assert.ok(Math.abs(y-ground(x,z)-yuxiuLift(x,z))<.02);
  }
});
test('The approach follows the two connected public roads at cycling pace',()=>{
  const trip=yuxiuTrip(W.roads);
  assert.equal(yuxiuTrip([]),null);
  assert.equal(yuxiuSpeed,2.04);
  assert.ok(Math.abs(trip.length-328.36)<.01);
  assert.deepEqual([...new Set(trip.segments.map(s=>s.r.i))],[14,20]);
  let prev=0;
  for(let i=0;i<trip.length;i+=.25){
    const [x,z]=trip.point(i);
    assert.equal(yuxiuLift(x,z),0);
    const {pan}=yuxiuView(i,trip.length-i);
    assert.ok(Math.abs(pan-prev)<.027);
    prev=pan;
  }
  assert.ok(prev< -1.56);
});
test('The new driveway mesh meets the regraded pavement without altering a single street sample',()=>{
  const {edge,nx,H}=W.terr;
  const grid={...W.terr,H:Float32Array.from(data.terrain.h,n=>n/20)};
  assert.ok(springGrade(W.D,grid,W.box));
  // The 116 row holds the shared drive shoulder before the cell is cut.
  grid.H[(edge.j+3)*nx+edge.i+1]=26.44;
  assert.equal(edge.rows.length,4);
  const mesh=W.terrainGeometry(W.terr,W.box);
  const p=mesh.attributes.position,idx=mesh.index.array;
  let total=0,area=0;
  for(let j=0;j<idx.length;j+=3){
    const a=idx[j],b=idx[j+1],c=idx[j+2];
    const x=(p.getX(a)+p.getX(b)+p.getX(c))/3;
    if(x<=-1114||x>=-1102)continue;
    const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
    if(z<=80||z>=128)continue;
    const cross=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-
      (p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a));
    assert.ok(cross>0);
    total++;area+=cross/2;
    const y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
    assert.ok(Math.abs(y-ground(x,z))<1e-4,`terrain mismatch ${x},${z}`);
  }
  assert.equal(total,24);
  assert.equal(area,12*48);
  for(let i=0;i<5;i++){
    const o=(edge.j+i)*nx+edge.i;
    assert.ok(Math.abs(H[o]-grid.H[o])<1e-5);
  }
  const heights=[];
  for(let z=80;z<=128;z+=.5)for(let x=-1124;x<=-1111;x+=.5)heights.push([x,z,ground(x,z)]);
  try{
    W.terr.edge=null;
    W.terr.H=grid.H;
    for(const [x,z,y] of heights)assert.ok(Math.abs(y-ground(x,z))<1e-5);
  }finally{
    W.terr.edge=edge;
    W.terr.H=H;
  }
});

test('No. 13 is on the glass lodge next to the open concertina gate, not on an overhead arch',()=>{
  const plaque=signs.find(([t])=>Array.isArray(t)&&t.join(' ')==='晋景路 13');
  assert.ok(plaque&&plaque[1]< -1016&&plaque[3]<124.13);
  assert.ok(signs.some(([t,x,y,z])=>t==='番禺毓秀小学'&&x> -1006&&z>124&&y<36));
  assert.ok(!signs.some(([t,x])=>t==='毓秀小学'&&x< -1050));
  const gate=solids.filter(([,z])=>z===124.63);
  assert.equal(gate.length,2);
  const [[x,,w],[X,,W]]=gate;
  const clear=X-W/2-x-w/2;
  assert.ok(clear>5&&clear<7);
  for(const [m,u,y,v,width,h,d]of boxes){
    if(Math.abs(v-124.63)>d/2+.12||Math.abs(u+1011.6)>width/2+1.41)continue;
    assert.ok(y>ground(-1011.6,124.63)+2.25||y+h<ground(-1011.6,124.63)+.2,m);
  }
});

test('The drivable strip follows the concrete between the chain and parking, ending at the upper hump',()=>{
  for(let x=-1114.49;x<=-1024;x+=.5){
    const z=103+.173*(x+1114);
    for(const offset of [-2.8,0,3.85]){
      assert.ok(yuxiuDrive(x,z+offset));
      assert.equal(yuxiuLift(x,z+offset),.105);
    }
    for(const offset of [-3,-5,4,6.6])assert.ok(!yuxiuDrive(x,z+offset));
  }
  assert.ok(!yuxiuDrive(-1114.6,103));
  assert.ok(!yuxiuDrive(-1023.9,118.6));
  assert.ok(!yuxiuDrive(-1010,124));
});

test('Wheels cross the new kerb opening, concrete and east return without leaving the campus surfaces',()=>{
  for(const z of [98.1,103,107.9]){
    assert.equal(yuxiuLift(-1114.51,z),0);
    assert.equal(yuxiuLift(-1114.36,z),.105);
  }
  for(let x=-1114.32;x<=-942;x+=.11){
    const z=Math.min(119,103+.173*(x+1114));
    assert.equal(yuxiuLift(x,z),.105);
    assert.ok(!solids.some(([u,v,w,d])=>Math.abs(x-u)<w/2+.51&&Math.abs(z-v)<d/2+.51));
  }
  for(let x=-1100+.12;x<-1039;x+=.5){
    for(const offset of [4,6.6,9.1])assert.equal(yuxiuLift(x,103+.173*(x+1114)+offset),.125);
  }
  const arms=boxes.filter(([m,x,y,z,w,h,d])=>m==='metal'&&x===-1103.7&&h===.321&&d===.105);
  assert.equal(arms.length,24);
  for(const [,x,y,z]of arms)assert.ok(Math.abs(z-103-.173*(x+1114))>2.9);
  assert.equal(patches.filter(p=>p[0]===-1100&&p[2]===-1039&&p[6]===.125).length,1);
});
