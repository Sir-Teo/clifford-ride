import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import compactTops from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {dormLift} from '../academy-dorms.js';
import {makeTiledCourt,tileLift} from '../school-tiled-court.js';

W.setData(data);
W.prepRoads();
const p=W.pts(W.D.buildings[766][4]);
const full={top:Math.max(...p.map(([x,z])=>W.ground(x,z)))+.25+6*3.6+1};
const reduced=compactTops.find(t=>t.academy===766);

function fixture(compact){
  const t=compact?reduced:full;
  const boxes=[],solids=[],faces=[],patches=[],poles=[],paving={material:{polygonOffsetFactor:-1}};
  const mats={white:{clone:()=>({})},courtTile:{}};
  const g=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{
    get:(target,key)=>target[key]??((...v)=>assert.ok(v.every(Number.isFinite)))
  });
  makeTiledCourt({...W,compact,mats,
    cv:(w,h)=>[{w,h},g],tx:image=>({image}),
    patch(x,z,X,Z,px,draw,lift){
      patches.push({x,z,X,Z,px,lift});
      draw(g,X-x,Z-z);
      return paving;
    },
    buf:m=>({quad(...q){
      assert.ok(q.flat(2).every(Number.isFinite));
      faces.push({m,q});
    }}),
    box(m,x,y,z,w,h,d,c,yaw=0,tilt=0){
      assert.ok([x,y,z,w,h,d,yaw,tilt].every(Number.isFinite));
      assert.ok(Math.min(w,h,d)>0&&y+h<=t.top+.17);
      boxes.push({m,x,y,z,w,h,d,c,yaw,tilt});
    },
    cyl(m,x,y,z,r,h,c,n){poles.push({m,x,y,z,r,h,c,n})},
    solid(x,z,w,d,yaw=0){solids.push({x,z,w,d,yaw})}
  },t);
  return {mats,boxes,solids,faces,patches,poles,paving};
}

const distance=(x,z,s)=>{
  const dx=x-s.x,dz=z-s.z,c=Math.cos(s.yaw),u=Math.sin(s.yaw);
  return Math.hypot(Math.max(0,Math.abs(dx*c-dz*u)-s.w/2),
    Math.max(0,Math.abs(dx*u+dz*c)-s.d/2));
};
for(const compact of [false,true]){
  const {mats,boxes,solids,faces,patches,poles,paving}=fixture(compact);
  const profile=compact?'compact':'survey';
  test(profile+' court has two five-window folds, a chamfer and four screened floors',()=>{
    assert.equal(faces.filter(f=>f.m==='dormTile').length,3);
    assert.equal(faces.filter(f=>f.m==='dormFoot').length,3);
    assert.equal(boxes.filter(b=>b.w===2.16+.27).length,10);
    assert.ok(boxes.filter(b=>b.tilt<-.2).length>=6);
    assert.equal(new Set(faces.filter(f=>f.m==='dormGrille').map(f=>f.q[0][1])).size,4);
    assert.equal(mats.dormTile.map.image.w,compact?240:480);
    assert.ok(mats.dormGrille.alphaTest>0);
    assert.deepEqual(mats.courtTile,{});
    const count=faces.length*2+boxes.length*12+poles.reduce((n,p)=>n+4*p.n,0);
    assert.ok(count<8800,String(count));
  });
  test(profile+' eight-slot grate follows the paving and leaves the gallery approach clear',()=>{
    const strips=faces.filter(f=>f.m==='metal'&&f.q[4][1]===1);
    const ribs=strips.filter(({q})=>q[2][0]-q[0][0]>10);
    assert.equal(ribs.length,9);
    assert.equal(strips.length-ribs.length,84);
    assert.equal(paving.material.polygonOffsetFactor,0);
    for(const {q} of strips)for(const [x,y,z] of q.slice(0,4)){
      const h=y-W.ground(x,z)-tileLift;
      assert.ok(h>0&&h<.015);
    }
    for(let x=281.25;x<294;x+=.1)assert.ok(solids.every(s=>distance(x,20.785,s)>.43));
  });
  test(profile+' paving and contact height agree over the open court',()=>{
    assert.deepEqual(patches,[{x:264,z:18.4,X:301,Z:28.7,px:compact?27:48,lift:tileLift}]);
    for(const [x,z] of [[282.3,21.35],[298,20.2],[265,27],[287,24.68]]){
      assert.equal(dormLift(x,z,W.ground),tileLift);
      assert.equal(W.inside(p,x,z),false);
    }
    assert.equal(dormLift(301.1,23.5,W.ground),0);
    assert.equal(dormLift(290,28.8,W.ground),0);
  });
  test(profile+' walk clears the columns and reaches the return on each side of the stair',()=>{
    for(const [x,z] of [[296.85,21.59],[287.73,24.68],[296.39,23.55],[285.5,19.77]]){
      assert.ok(solids.some(s=>distance(x,z,s)<.01),String([x,z]));
    }
    const points=[[282.3,21.35],[293.25,21.72],[295.88,21.02],[298.54,20.28],
      [295.88,21.02],[294,22],[294,25.7],[298.63,26.8],[294,25.7],[292,23.4],[265,23.4]];
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[A,B]=points[j];
      for(let k=0;k<=180;k++){
        const x=a+(A-a)*k/180,z=b+(B-b)*k/180;
        assert.ok(solids.every(s=>distance(x,z,s)>.43),String([x,z]));
      }
    }
  });
}
