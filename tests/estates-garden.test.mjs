import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeEstatesSchool,estatesLift} from '../estates-school.js';
import {gardenTrees} from '../estates-garden.js';
import {entries,porchSpill} from '../estates-porches.js';
import {MeshStandardMaterial,ShaderLib} from '../lib/three.module.min.js';

W.setData(data);
W.prepRoads();
const boxes=[],walls=[],signs=[],cylinders=[],mesh={},mats={},night=[];
const trees=makeEstatesSchool({ground:W.ground,lin:W.lin,walls,mats,night,tops:[],
  box:(...a)=>boxes.push(a),sign:(...a)=>signs.push(a),buf:k=>mesh[k]??=new W.Buf(),
  cyl:(...a)=>cylinders.push(a),ball(){},fence(){},schoolGoal(){},hoop(){},patch(){},
  solid(x,z,w,d,ry=0){
    const c=Math.cos(ry),s=Math.sin(ry);
    const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w*c/2+v*d*s/2,z-u*w*s/2+v*d*c/2]);
    p.forEach((a,j)=>walls.push([...a,...p[(j+1)%4]]));
  }
},W.D.estatesSchool);

test('The view from the north sees secondary school on the east and elementary school on the west',()=>{
  for(const {x,z,zh,en,side} of entries){
    assert.equal(side>0? 'ELEMENTARY':'SECONDARY',en);
    for(const label of [zh,en]){
      const s=signs.find(([t])=>label===t);
      assert.ok(s&&s[2]>16&&s[3]===z&&s[4]===side*Math.PI/2);
      assert.ok((s[1]-x)*side>2);
    }
    const treads=boxes.filter(([,X,,Z,w,,d])=>Z===z&&w===6.45&&d>.29&&d<.31);
    assert.equal(treads.length,10);
    for(let j=1;j<treads.length;j++){
      const a=treads[j-1],b=treads[j];
      assert.ok(Math.abs((a[1]-b[1])*side-.291)<.001);
      assert.ok(Math.abs(b[5]-a[5]-.1413)<.001);
    }
  }
  assert.equal(boxes.filter(([m])=>m==='estatesTube').length,13);
  for(const m of ['estatesEntry','estatesTube','estatesSoffit'])
    assert.ok(night.some(([mat,k])=>mat===mats[m]&&k>0));
});

test('The ochre rock, flag and planting respect the four diagonal garden paths',()=>{
  assert.ok(cylinders.some(([m,x,y,z,r,h])=>m==='metal'&&x===-688&&z===-40&&h>10&&h<12));
  for(const t of gardenTrees){
    assert.ok(trees.includes(t));
    const u=t.x+688,v=t.z+40;
    assert.ok(Math.hypot(u,v)>7&&Math.hypot(u,v)<13.4);
    assert.ok(Math.abs(Math.abs(u)-Math.abs(v))>2.1);
  }
  const stone=mesh.plain;
  let count=0;
  for(let i=0;i<stone.nv*3;i+=3){
    const [x,y,z]=stone.P.subarray(i,i+3);
    if(x>-694&&x<-690&&y>13.4&&z>-52&&z<-49)count++;
  }
  assert.ok(count>42);
  const b=mesh.dquFoliage;
  assert.ok(b.nv>5000&&b.nv<22000);
  assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
  assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
});

test('Both sides of the garden remain rideable beyond the steps and the pop-up tents',()=>{
  const path=(x,z)=>{
    assert.ok(Math.abs(estatesLift(x,z,W.ground)-.099)<.001);
    for(const [X,Z,A,B] of walls){
      const dx=A-X,dz=B-Z,t=Math.min(1,Math.max(0,((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz||1)));
      assert.ok(Math.hypot(x-X-dx*t,z-Z-dz*t)>.63,[x,z,X,Z,A,B].join());
    }
    assert.ok(!trees.some(o=>o.k!==2&&Math.hypot(x-o.x,z-o.z)<1.2));
  };
  for(let i=0;i<720;i++){
    const t=i*Math.PI/360;
    path(-688+14.94*Math.cos(t),-40+14.94*Math.sin(t));
  }
  for(let z=-25.05;z<=-15;z+=.1)path(-688,z);
});

test('The three pools of light preserve the paving shader and start dark',()=>{
  const material=new MeshStandardMaterial(),cycle=[];
  material.onBeforeCompile=s=>{s.fragmentShader+='\n// wet paving'};
  const key=material.customProgramCacheKey();
  porchSpill({material},cycle);
  assert.equal(cycle[0][0],material);
  assert.equal(material.emissiveIntensity,0);
  assert.equal(material.customProgramCacheKey(),key+'-estates-drive');
  const shader={...ShaderLib.standard};
  material.onBeforeCompile(shader);
  assert.match(shader.vertexShader,/courtOffset=position.xz/);
  assert.match(shader.fragmentShader,/wet paving/);
  for(const spot of ['lobby','west','east'])assert.ok(shader.fragmentShader.includes('exp(-dot('+spot+','));
});
