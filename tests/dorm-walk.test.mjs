import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {MeshStandardMaterial} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {dormLift,dormBlocked} from '../academy-dorms.js';
import {lowerWestY} from '../academy-site.js';
import {dormWalk} from '../dorm-walk.js';
import {linkX,linkHalf,linkFront} from '../school-south-plan.js';

W.setData(data);W.prepRoads();
for(const compact of [true,false])test('Photo 2 path meets the closed gate and arcade in '+(compact?'compact':'full'),()=>{
  const noop=()=>{},walls=[],batches={},canvases=[];
  const boxes=[];
  let beams=0,cylinders=0;
  const canvas=new Proxy({},{get:(o,k)=>o[k]??noop});
  const site={...W,compact,mats:{white:new MeshStandardMaterial({vertexColors:true})},
    cv:(w,h)=>{canvases.push([w,h]);return [{},canvas]},tx:c=>c,
    buf:m=>batches[m]??=new W.Buf(),solid:(...p)=>walls.push(p),
    box:(...args)=>boxes.push(args),cyl:(m,x,y,z,r,h,c,n)=>cylinders+=4*n,beam:()=>beams++};
  dormWalk(site);
  assert.deepEqual(canvases,[[512,512],[512,512]]);
  const mesh=batches.dormFlags,leaves=batches.vergeSprays;
  assert.ok(mesh.ni/3>1000&&mesh.ni/3<1800);
  assert.ok(leaves.ni/3>3500&&leaves.ni/3<7000);
  const count=(boxes.length+beams)*12+cylinders+Object.values(batches).reduce((n,b)=>n+b.ni/3,0);
  assert.ok(count<(compact?10600:11950));
  // Three separate narrow trunks lie between the tiles and the dorm
  // wall. The two mature trees flank the view through the shut gate.
  const saplings=walls.filter(([x,z,w])=>x>266&&x<279&&z> -13.6&&z< -11.7&&w<.2);
  assert.equal(saplings.length,3);
  for(let i=1;i<3;i++)assert.ok(saplings[i][0]-saplings[i-1][0]>3);
  const trunks=walls.filter(([x,z,w,d])=>x>256&&x<259&&w>.36&&w===d);
  assert.equal(trunks.length,2);
  assert.ok(trunks.some(([,z])=>z< -16.4)&&trunks.some(([,z])=>z> -12.4));
  let canopy=0,skirt=0;
  for(let i=0;i<leaves.nv;i++){
    const [x,y,z]=leaves.P.subarray(3*i,3*i+3);
    const h=y-W.ground(x,z);
    if(Math.abs(x-linkX)<linkHalf-.001&&z> -13.6)assert.ok(h>2.5);
    if(x<260&&Math.abs(z+14.56)<1.6){
      assert.ok(h>2.35,'Keep the gap below the trees open');
      canopy++;
    }
    if(x>274&&x<280&&z> -16.5&&z< -15.52&&h<.52)skirt++;
  }
  assert.ok(canopy>80&&skirt>100);
  // The slab extends behind the whole closed gate. Its high edge lies
  // just below the last tile, even where the lawn slopes sideways.
  const sill=new Set(),wall=batches.white;
  for(let i=0;i<wall.nv;i++){
    const [x,y,z]=wall.P.subarray(i*3,i*3+3);
    if(Math.abs(x-260.59)<.001&&Math.abs(y-W.ground(x,z)-.046)<.001)sill.add(z);
  }
  assert.equal(sill.size,4);
  assert.ok(Math.max(...sill)-Math.min(...sill)>3.1);
  // The elbow pipe sits against the wall beside the hydrant. The pulls
  // are fixed to the first full-height bars either side of the joint.
  assert.ok(boxes.some(([m,x,y,z,w,h,d,c])=>c==='#914c42'&&d>.8&&x>261.3&&z> -12));
  const plates=boxes.filter(b=>b[7]==='#aaa698');
  assert.equal(plates.length,2);
  const backs=new Set();
  for(let i=0;i<wall.nv;i++){
    const [x,y,z]=wall.P.subarray(3*i,3*i+3);
    if(Math.abs(x-261.132)<.001&&Math.abs(y-W.ground(261.12,-14.56)-.16)<.001)
      backs.add(z);
  }
  for(const [,x,y,z,w,h] of plates){
    assert.ok([...backs].some(v=>Math.abs(v-z+.012)<.001));
    assert.ok(boxes.some(([m,X,Y,Z,W,H])=>Z===z&&X>x+.05&&Y>y&&Y+H<y+h&&H>.38));
  }
  const bands=boxes.filter(b=>b[7]==='#98825b');
  assert.equal(bands.length,2);
  for(const [,x,y,z] of bands){
    const rails=boxes.filter(b=>b[6]>1.5&&b[5]<.02&&Math.abs(b[3]-z)<.4);
    assert.equal(rails.length,2);
    assert.ok(rails.some(b=>b[1]<x&&Math.abs(b[2]-y)<.01));
  }
  // At the branch the uninterrupted outer two tiles remain pink.
  const rows=new Map();
  for(let i=0;i<mesh.nv;i++){
    const x=mesh.P[3*i],z=mesh.P[3*i+2];
    if(Math.abs(x-268.32)>.001)continue;
    const tile=Math.round(mesh.U[2*i+1]*16);
    if(!rows.has(tile))rows.set(tile,new Set());
    rows.get(tile).add(mesh.C[4*i]);
  }
  assert.deepEqual([...rows.keys()].sort((a,b)=>a-b),[0,2,12,14]);
  assert.equal(rows.get(2).size,2);
  assert.deepEqual(rows.get(0),rows.get(14));
  assert.equal(dormLift(269.91,-15.6,W.ground),.057);
  assert.equal(dormLift(269.91,-15.97,W.ground),0);
  const seam=[],colours=new Set();
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.subarray(3*i,3*i+3);
    if(z===-53)seam.push(x);
    const end=z>=-15.5201;
    if(end)assert.ok(z<=-13.5999&&x>261.11&&x<305.29);
    const blend=Math.min(1,Math.max(0,(-48-z)/5));
    const expected=(1-blend)*(W.ground(x,z)+.057)+blend*lowerWestY;
    assert.ok(Math.abs(y-expected)<.0001);
    colours.add(mesh.C[4*i]);
  }
  assert.ok(Math.abs(Math.max(...seam)-Math.min(...seam)-3.9)<.0001);
  assert.equal(colours.size,2);
  const clear=(x,z)=>walls.every(([u,v,w,d])=>
    Math.hypot(Math.max(0,Math.abs(u-x)-w/2),Math.max(0,Math.abs(v-z)-d/2))>.41);
  assert.ok(!clear(261.12,-14.56));
  for(const x of [linkX-linkHalf,linkX,linkX+linkHalf])for(let z=-14.56;z<linkFront;z+=.1)
    assert.ok(clear(x,z),'The dorm passage must clear the saplings');
  for(let x=262;x<305;x+=.13){
    assert.equal(dormLift(x,-14.56,W.ground),.057);
    assert.ok(clear(x,-14.56));
  }
  for(let z=-53;z< -15.52;z+=.125){
    const f=Math.min(1,(-15.52-z)/11.2),x=268.56+5.61*f*f*(3-2*f);
    const y=W.ground(x,z)+dormLift(x,z,W.ground);
    assert.ok(clear(x,z)&&dormBlocked({x,z,k:0}));
    if(z===-53)assert.ok(Math.abs(y-lowerWestY)<1e-5);
    if(z>=-48)assert.equal(dormLift(x,z,W.ground),.057);
  }
  assert.equal(dormLift(274.17,-53.1,W.ground),0);
  assert.equal(dormLift(265,-38,W.ground),0);
});
