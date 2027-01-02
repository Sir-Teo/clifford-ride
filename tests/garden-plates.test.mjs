import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {gardenAddresses} from '../garden-addresses.js';
import {gardenPlates} from '../garden-plates.js';
import {diewuDoors} from '../diewu-doors.js';
import {fitGardenCrowns} from '../kangyi-canopy.js';
import {companionTree} from '../street-trees.js';
import {treeModels} from '../models.js';

W.setData(data);
W.prepRoads();
const {plans}=W.walkupLayout();
const entries=[...gardenAddresses(W)].filter(t=>plans.has(t.b));
const noop=()=>{};

for(const compact of [true,false])test('blue numbers sit above 154 gates in '+(compact?'compact':'full')+' mode',()=>{
  const mats={},night=[],text=[],faces=[];
  const g={scale:noop,fillRect:noop,strokeRect:noop,fillText:t=>text.push(t)};
  const buf=m=>({quad:(...q)=>{if(m==='gardenNumber')faces.push(q)}});
  const numberPlate=gardenPlates({...W,mats,night,buf,tx:c=>c,cv:(w,h)=>[{w,h},g]},compact);
  assert.equal(entries.length,156);
  assert.equal(night[0][0],mats.gardenNumber);
  assert.equal(mats.gardenNumber.map.w,compact?784:1568);
  const printed=new Set();
  for(const {bi,b,street,number,outline} of entries){
    const t=plans.get(b),e=t.walkup;
    const i=faces.length;
    diewuDoors([t],{ground:W.ground,box:noop,buf,numberPlate});
    if(bi===1025||bi===1028){
      assert.equal(faces.length,i);
      continue;
    }
    assert.equal(faces.length,i+1);
    const [a,r,c,,normal,uv]=faces[i];
    assert.deepEqual(text.slice(i*2,i*2+2),[street,String(number)]);
    assert.deepEqual(normal,[e.nx,0,e.nz]);
    assert.ok(Math.abs((r[0]-a[0])*e.nz-(r[2]-a[2])*e.nx-.351)<1e-6);
    const depth=(a[0]-e.x)*e.nx+(a[2]-e.z)*e.nz;
    const soffit=depth<.1?t.lo+2.407:e.y+2.43;
    assert.ok(a[1]-e.y>2.215&&c[1]<soffit);
    assert.ok(uv.flat().every(x=>x>0&&x<1));
    assert.equal(Math.floor(uv[0][0]*14)+Math.floor((1-uv[0][1])*11)*14,i);
    printed.add(uv);
    assert.equal(numberPlate(outline.slice(1),e,2,.12),false);
  }
  assert.equal(printed.size,154);
  assert.equal(text.length,308);
});

test('the two tree meshes clear the low approach to each numbered stair',()=>{
  const previous=globalThis.document;
  const pixels=()=>({width:1,height:1,data:new Uint8ClampedArray(4)});
  globalThis.document={createElement(){
    const canvas={getContext:()=>pen};
    const gradient=()=>({addColorStop:noop});
    const pen=new Proxy({canvas,getImageData:pixels,createImageData:pixels,
      createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop});
    return canvas;
  }};
  try{
    W.IM.bark={n:1,image:{width:1,height:1}};
    const plants=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
    fitGardenCrowns(plants);
    const fitted=plants.filter(t=>t.crownPose);
    assert.equal(fitted.length,39);
    for(const compact of [true,false]){
      const models=treeModels(compact);
      for(const t of fitted){
        const {x,z,k,s,crown,crownPose:{stretch,azimuth}}=t;
        assert.equal(k,0);
        assert.ok(stretch>=1&&stretch<=1.45&&W.inside(W.pts(W.D.estate[0]),x,z));
        const m=companionTree(t)&&models.twins[crown]||(crown?models.more[crown-1]:models.tree);
        const sin=s*Math.sin(azimuth),cos=s*Math.cos(azimuth);
        const y=W.ground(x,z)-.08;
        for(const {bi,b} of entries){
          const e=plans.get(b).walkup;
          if(Math.hypot(x-e.x,z-e.z)>11)continue;
          for(const [g] of [...m.hi,...m.mid]){
            const p=g.attributes.position.array;
            for(let i=0;i<p.length;i+=3){
              if(y+s*stretch*p[i+1]>e.y+2.85)continue;
              const u=x-e.x+cos*p[i]+sin*p[i+2],v=z-e.z-sin*p[i]+cos*p[i+2];
              const d=u*e.nx+v*e.nz;
              assert.ok(d<-.2||d>4.5||Math.abs(u*e.nz-v*e.nx)>.93,bi+' at '+x+','+z);
            }
          }
        }
      }
    }
  }finally{globalThis.document=previous}
});
