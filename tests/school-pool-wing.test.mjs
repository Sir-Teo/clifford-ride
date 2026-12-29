import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {makeAcademyHall} from '../academy-hall.js';
import {academyLift} from '../academy-site.js';

W.setData(data);
const p=W.pts(W.D.buildings[5778][4]),lo=Math.max(...p.map(q=>W.ground(...q)))+.25;
const top=lo+11.8,wing={academy:5778,p,lo,top,floors:3};
const close=(a,b)=>Math.abs(a-b)<1e-6;

for(const compact of [true,false])test('the pool cover follows the wing and clears the stand return, compact='+compact,()=>{
  const boxes=[],faces=[],solids=[];
  makeAcademyHall({D:W.D,tops:[wing],compact,ground:W.ground,lin:W.lin,
    box:(...b)=>boxes.push(b),solid:(...a)=>solids.push(a),
    buf:m=>({quad:(...q)=>faces.push([m,...q])})});
  const tris=boxes.length*12+faces.length*2;
  assert.ok(tris<3000,String(tris));
  assert.equal(solids.length,2);
  for(const s of [-1,1]){
    assert.ok(solids.some(([x,z,w,d])=>close(x,381.68)&&close(z,-208.03+s*1.73)&&w===.13&&d===.13));
  }
  for(const [m,a,b,c,d,n] of faces){
    assert.ok([a,b,c,d,n].flat().every(Number.isFinite));
    assert.ok(close(Math.hypot(...n),1),m);
  }
  const sheets=boxes.filter(([m,x,y,z,w,h])=>m==='metal'&&w>4&&h===.076);
  assert.equal(sheets.length,3);
  for(const [,x,y,z,w,h,depth,,yaw,tilt] of sheets){
    const reach=depth*Math.cos(tilt),low=y-depth*Math.sin(tilt)/2;
    assert.ok(low-lo>2.68);
    if(close(yaw,Math.PI)){
      assert.ok(close(z+reach/2,-214));
      assert.ok(x-w/2>386.2&&x+w/2<=391);
      assert.ok(z-reach/2> -220.2,'short of the arched cover on the stand');
    }else{
      assert.ok(close(yaw,-Math.PI/2)&&close(x+reach/2,383));
      assert.ok(z-w/2> -214&&z+w/2< -193);
    }
  }
  const roof=faces.filter(([m,a,b,c])=>m==='plain'&&Math.abs(a[2]-c[2])>20);
  assert.ok(roof.length>1);
  for(const [,a,b] of roof){
    assert.ok(a[0]>=383&&b[0]<=391);
    const gap=a[1]-(compact?top:top-.95);
    assert.ok(gap>.01&&gap<.05);
  }
  const sill=boxes.find(([m,x,y,z,w,h])=>m==='plain'&&close(z,-208.03)&&w===3.72&&h===.5);
  assert.ok(close(sill[2]+sill[5],W.ground(382,-208.03)+academyLift(382,-208.03,W.ground,null,lo)));
});
