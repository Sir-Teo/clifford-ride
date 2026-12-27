import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {MeshStandardMaterial,ShaderLib} from '../lib/three.module.min.js';
import {yuxianSports,trackFinish,radius,lane,straight} from '../yuxian-sport.js';
import {courtTrees} from '../yuxian-forecourt.js';
import {yuxianSchool} from '../yuxian-school.js';

W.setData(data);
W.prepRoads();
const walls=[],solids=[],goals=[],patches=[],batches={};
const buf=m=>batches[m]??=new W.Buf();
yuxianSports({ground:W.ground,lin:W.lin,buf,walls,
  patch:(...args)=>patches.push(args),schoolGoal:(...args)=>goals.push(args),
  box(){},cyl(){},solid:(...args)=>solids.push(args)
},data.areas.slice(144,148));

test('The short pitch and platform share the track level and leave a clear northern straight',()=>{
  const y=W.ground(1025,194.5)+.075;
  assert.equal(goals.length,3);
  assert.deepEqual(goals.filter(g=>g[2]===194.5).map(g=>g[0]),[998.5,1051.5]);
  assert.ok(goals.every(g=>g[1]===y));
  assert.deepEqual(patches.slice(0,2).map(p=>[...p.slice(0,4),p[6]]),
    [[955,164,1095,225,.075],[996,225,1080,243.02,.075]]);
  assert.deepEqual(solids.slice(0,4).map(s=>s.slice(0,2)),courtTrees.map(t=>t.slice(0,2)));
  assert.equal(solids.length,5);
  for(let x=980;x<=1070;x++){
    const z=168.4,r=Math.hypot(Math.max(0,Math.abs(x-1025)-straight/2),z-194.5);
    assert.ok(r>radius+1&&r<radius+6*lane-1);
    assert.ok(Math.abs(W.ground(x,z)+.075-y)<.005);
    assert.ok(walls.every(([,a,,b])=>Math.min(a,b)>z+2));
    assert.ok(solids.every(([,a,,d])=>a-d/2>z+2));
  }
  assert.ok(Object.values(batches).reduce((n,b)=>n+b.ni/3,0)<2800);
});

test('Track stripes reuse existing patch shader and preserve its cache key',()=>{
  const material=new MeshStandardMaterial();
  material.onBeforeCompile=s=>{s.fragmentShader+='\n// paving'};
  const old=material.customProgramCacheKey();
  trackFinish({material});
  assert.equal(material.customProgramCacheKey(),old+'-yuxian-track');
  const shader={...ShaderLib.standard};
  material.onBeforeCompile(shader);
  assert.match(shader.vertexShader,/trackPoint=position.xz/);
  assert.match(shader.fragmentShader,/float slot=/);
  assert.match(shader.fragmentShader,/\/\/ paving/);
  assert.doesNotMatch(shader.fragmentShader,/NaN|undefined/);
});

test('The stair head sits over the bridge, clear of the open court',()=>{
  const base=36.32,parts={};
  yuxianSchool({ground:W.ground,lin:W.lin,fits:[],buf:k=>parts[k]??=new W.Buf()},base);
  const b=parts.plain;
  let head=0;
  for(let i=0;i<3*b.nv;i+=3){
    const [x,y,z]=b.P.subarray(i,i+3);
    if(x>1048&&x<1055&&y>base+25&&z<296){
      assert.ok(z>286&&z<292);
      head++;
    }
  }
  assert.ok(head>=12);
});
