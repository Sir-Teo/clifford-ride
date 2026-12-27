import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadGap} from '../landmarks.js';
import {isWonderland,shoppingCentre} from '../architecture.js';
import {streetElevation,wonderlandFront} from '../wonderland-front.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const mall=data.buildings[925],p=W.pts(mall[4]);
const lo=30.079,top=lo+shoppingCentre.height;
function render(){
  const boxes=[],quads=[],signs=[],solids=[],canopyLamps=[];
  const cars=wonderlandFront({p,lo,top,floors:shoppingCentre.floors},{
    ground:W.ground,lin:W.lin,box:(...a)=>boxes.push(a),sign:(...a)=>signs.push(a),
    solid:(...a)=>solids.push(a),canopyLamps,cyl:()=>{},buf:m=>({quad:(...a)=>quads.push([m,...a])})
  });
  return {boxes,quads,signs,cars,solids,canopyLamps};
}

test('the north entrance fits between 5座 and 6座 above the light blue storefronts',()=>{
  assert.deepEqual(data.buildings.filter(isWonderland),[mall]);
  assert.ok(streetElevation(8));
  const {signs,quads,canopyLamps}=render();
  const sign=text=>signs.find(([s])=>s===text);
  const [,x,y,z,angle]=sign('祈福缤纷世界');
  assert.ok(x>416&&x<420&&z< -879&&Math.cos(angle)<-.99&&y>lo&&y<top);
  assert.ok(y>sign('CLIFFORD')[2]&&sign('CLIFFORD')[2]>sign('WONDERLAND')[2]);
  assert.ok(sign('汉堡王   BURGER KING')[1]>sign('Watsons')[1]&&sign('Watsons')[1]>x);
  assert.ok(sign('KFC')[1]<sign('EIFFEL YU')[1]&&sign('EIFFEL YU')[1]<x);
  const panels=quads.filter(([m])=>m==='goldScreen');
  assert.equal(panels.length,8*88);
  const heights=panels.slice(0,9).map(([,a])=>a[1]);
  assert.ok(Math.max(...heights)-Math.min(...heights)>.22);
  assert.equal(canopyLamps.length,4);
  assert.ok(canopyLamps.every(({x,z,h})=>x>412&&x<428&&z< -880&&h>5.9&&h<6.6));
  const doors=quads.filter(([m])=>m==='streetWindow');
  assert.equal(doors.length,17);
  for(const [,a,b,,,normal,uv] of doors){
    assert.ok(!W.inside(p,a[0],a[2])&&!W.inside(p,b[0],b[2]));
    assert.ok(normal[2]<-.99&&a[0]>b[0]);
    assert.ok(Math.abs(a[1]-W.ground(a[0],a[2]))<.42);
    const tile=Math.floor(uv[0][0]);
    assert.ok(tile>=0&&tile<8&&uv.every(([u,v])=>u>tile&&u<tile+1&&v>=0&&v<=1));
  }
});

test('the queue, crossing and hoop rails stay clear of through traffic',()=>{
  const {cars,solids,quads}=render();
  assert.equal(cars.length,9);
  for(const [i,{x,z,k}] of cars.entries()){
    assert.equal(k,4);
    assert.ok(roadGap(x,z)>3.2);
    assert.ok(x<410||x>431);
    for(const o of cars.slice(i+1))assert.ok(Math.hypot(x-o.x,z-o.z)>5);
  }
  for(const [x,z,w,d,angle=0] of solids)for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
    assert.ok(roadGap(x+u*Math.cos(angle)+v*Math.sin(angle),z-u*Math.sin(angle)+v*Math.cos(angle))>1.46);
  assert.equal(quads.filter(([m])=>m==='paint').length,9);
  for(const [m,...q] of quads)if(m==='lane'||m==='pave'){
    for(const [x,y,z] of q.slice(0,4))assert.ok(Math.abs(y-W.ground(x,z)-.11)<1e-4);
  }
});

test('the second storey remains below the roof and clears both bridge landings',()=>{
  const {boxes,quads}=render();
  const clearance=(x,z)=>{
    assert.ok(x<568 || Math.abs(z+832)>5);
    assert.ok(z<-624 || Math.abs(x-353)>5);
  };
  for(const [,x,y,z,w,h,d,,yaw=0,,roll=0] of boxes){
    assert.ok(w>0 && h>0 && d>0);
    assert.ok(y+h/2+Math.abs(Math.sin(roll))*w/2+Math.cos(roll)*h/2<=top+1e-6);
    const span=(w*Math.cos(roll)+h*Math.abs(Math.sin(roll)))/2;
    for(const a of [-span,span])for(const b of [-d/2,d/2])
      clearance(x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw));
  }
  const seeds=[];
  for(const [m,A,B,C,D,N,uv,tint,seed] of quads){
    assert.ok([A,B,C,D,N,uv,tint].flat(2).every(Number.isFinite));
    for(const [x,y,z] of [A,B,C,D]){
      assert.ok(y<=top);
      clearance(x,z);
    }
    if(m==='glass'){
      assert.ok(!W.inside(p,A[0],A[2]));
      assert.ok((B[0]-A[0])*N[2]-(B[2]-A[2])*N[0]>0);
      seeds.push(seed);
    }
  }
  // North and east, including the north corners. The west and south
  // elevations have their own glazing, tested separately.
  assert.equal(seeds.length,54);
  assert.ok(seeds.every(n=>Number.isInteger(n) && n>=0 && n<65536));
  assert.equal(new Set(seeds).size,seeds.length);
  // Include the waved relief, all 27 hoop panels and the nine stone balls.
  assert.ok(boxes.length*12+quads.length*2<19000);
});
