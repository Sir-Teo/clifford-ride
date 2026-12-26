import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {gardenFenceX,gardenSpaces} from '../garden-lane.js';
import {blocksSchoolCanopy} from '../school-garage.js';
import {canopyEnds,canopyMesh} from '../canopy-ends.js';
W.setData(data); W.prepRoads();

test('the western guards and mesh keep the verge, villas and parked cars clear',()=>{
  const B=new W.Buf(),boxes=[],walls=[],x=229.66,girders=[-525.55,-521.35];
  const box=(m,x,y,z,w,h,d,c,ry=0,rx=0)=>{
    assert.ok([x,y,z,w,h,d,ry,rx].every(Number.isFinite)&&w>0&&h>0&&d>0);
    boxes.push({x,z,w:(w+Math.abs(d*Math.sin(ry)))/2,d:(d+Math.abs(h*Math.sin(rx)))/2});
  };
  const env={ground:W.ground,box,walls,buf:()=>B,lin:W.lin};
  canopyEnds(env,x,girders);
  const stops=boxes.length;
  canopyMesh(env,-523,-519,gardenFenceX(-523),gardenFenceX(-519));
  assert.equal(walls.length,16);
  const tri=boxes.length*12+B.ni/3;
  assert.ok(tri<=2000);
  let meshGap=Infinity,stopGap=Infinity,fromFence=Infinity,fromFoot=Infinity,fromRoad=Infinity,fromShrub=Infinity;
  const cars=gardenSpaces.map(car=>car.x+(car.halfLength??2.6)*Math.abs(Math.sin(car.s))+1.2*Math.abs(Math.cos(car.s)));
  const shrubs=data.items.filter(([X,Z,k])=>k===2&&X>=2270&&X<=2510&&Z>=-5280&&Z<=-5190)
    .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(t=>!blocksSchoolCanopy(t));
  for(const [i,{x,z,w,d}] of boxes.entries()){
    if(i>=stops){meshGap=Math.min(meshGap,x-w-Math.max(...cars));continue;}
    stopGap=Math.min(stopGap,x-w-Math.max(...cars));
    for(const s of [-1,1]){
      fromRoad=Math.min(fromRoad,W.roadGap(x+w,z+s*d));
      fromFence=Math.min(fromFence,x-w-gardenFenceX(z+s*d));
    }
    fromFoot=Math.min(fromFoot,...girders.map(g=>Math.abs(z-g)-.39-d));
    for(const t of shrubs)fromShrub=Math.min(fromShrub,Math.hypot(Math.max(Math.abs(x-t.x)-w,0),Math.max(Math.abs(z-t.z)-d,0))-.78*t.s);
  }
  for(let i=0;i<B.nv;i++){
    const [x,y,z]=B.P.subarray(3*i,3*i+3);
    meshGap=Math.min(meshGap,x-Math.max(...cars));
    assert.ok(Math.abs(x-gardenFenceX(z))<.007&&y-W.ground(x,z)>.21&&y-W.ground(x,z)<1.69);
  }
  assert.ok(meshGap>.2&&stopGap>1.3&&fromFence>.45&&fromFoot>.07&&fromRoad>2.1&&fromShrub>0);
});
