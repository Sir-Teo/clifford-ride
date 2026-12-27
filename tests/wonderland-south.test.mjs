import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {shoppingCentre} from '../architecture.js';
import {streetElevation} from '../wonderland-front.js';
import {wonderlandSouth,blocksWonderlandSouth} from '../wonderland-south.js';
W.setData(data);W.prepRoads();
const p=W.pts(data.buildings[925][4]),top=30.079+shoppingCentre.height;
const boxes=[],quads=[],signs=[],SHOPS=[],cylinders=[],solids=[],plants=[];
const items=wonderlandSouth({p,top},{
  box:(...a)=>boxes.push(a),sign:(...a)=>signs.push(a),
  cyl:(...a)=>cylinders.push(a),solid:(...a)=>solids.push(a),
  buf:m=>({quad:(...a)=>quads.push([m,...a])}),ground:W.ground,lin:W.lin,SHOPS,plants
});

test('south wall takes over the bevel and the whole run opposite the field',()=>{
  assert.deepEqual(p.map((_,i)=>i).filter(streetElevation),[2,3,4]);
  const doors=quads.filter(([m])=>m==='streetWindow');
  assert.equal(doors.length,44);
  const rooms=new Set();
  for(const [,A,B,C,D,N,uv] of doors){
    assert.ok(!W.inside(p,A[0],A[2]));
    assert.ok((B[0]-A[0])*N[2]-(B[2]-A[2])*N[0]>0);
    assert.ok(Math.abs(A[1]-W.ground(A[0],A[2]))<.46);
    const tile=Math.floor(uv[0][0]);
    rooms.add(tile);
    assert.ok(uv.every(([u,v])=>u>tile&&u<tile+1&&v>=0&&v<=1));
    assert.equal(D[1],C[1]);
  }
  assert.equal(rooms.size,8);
  assert.ok(doors[0][5][0]<-.68);
  assert.ok(doors.slice(1).every(d=>d[5][2]>.99));
  assert.ok(doors.at(-1)[2][0]>563.4);
});

test('signs and the square entrance fall in the photographed sequence',()=>{
  const find=name=>signs.find(([s])=>s===name)[1];
  assert.deepEqual(SHOPS.map(s=>s[0]),['麦当劳 McDonald’s','72街','芳村榕树头叹佬鸡煲']);
  assert.ok(Math.abs(find('麦当劳 McDonald’s')-272)<1);
  assert.ok(Math.abs(find('')-300.5)<.1);
  assert.ok(Math.abs(find('祈福缤纷世界')-312.5)<.1);
  assert.ok(Math.abs(find('72街')-340)<3);
  assert.ok(Math.abs(find('芳村榕树头叹佬鸡煲')-381)<3);
});

test('south masonry and paving clear the bridge opening and road',()=>{
  for(const [,x,y,z,w,h,d,,yaw] of boxes){
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0);
    if(y+h>31.4&&y<36)assert.ok(x+w/2<350.3||x-w/2>355.7);
  }
  for(const [m,A,B,C,D,N,uv,tint] of quads){
    assert.ok([A,B,C,D,N,uv,tint].flat(2).every(Number.isFinite));
    if(m==='pave')for(const [x,y,z] of [A,B,C,D]){
      assert.ok(Math.abs(y-W.ground(x,z)-.098)<.001);
      assert.ok(W.roadGap(x,z)>1.3);
    }
  }
  for(const [x,z,w,d] of solids)assert.ok(W.roadGap(x,z)>Math.max(w,d)/2+.7);
  assert.ok(boxes.length*12+quads.length*2<42000);
});

test('the shop apron has openings in the avenue canopy, leaving lights and distant trees intact',()=>{
  assert.ok(items.every(t=>blocksWonderlandSouth(t)));
  assert.ok(plants.length>=items.length*6&&plants.every(p=>p.flat().every(Number.isFinite)));
  assert.ok(cylinders.every(([,x,y,z,r,h])=>Number.isFinite(x+y+z)&&r>0&&h>0));
  assert.ok(!items.some(({x})=>x>294&&x<325||x>349&&x<360));
  assert.ok(blocksWonderlandSouth({x:313.5,z:-612.7,k:0}));
  assert.ok(!blocksWonderlandSouth({x:355.1,z:-615.9,k:3}));
  assert.ok(!blocksWonderlandSouth({x:313.5,z:-598,k:0}));
  assert.ok(!blocksWonderlandSouth({x:500,z:-617,k:0}));
});

test('across the school field two broad inserts alternate with narrower glazing',()=>{
  const openings=(a,b)=>quads.filter(([m,A,B])=>m==='storeUpper'&&A[0]>a&&B[0]<b)
    .map(([,A,B,C])=>({x:(A[0]+B[0])/2,w:B[0]-A[0],base:A[1],top:C[1]}));
  const west=openings(330,346),east=openings(427,442);
  assert.equal(west.length,4);
  assert.equal(east.length,2);
  assert.ok(west[0].w>west[1].w*1.5&&west[2].w>west[3].w*1.5);
  assert.ok(east[0].x-east[0].w/2>431);
  const pale=boxes.filter(([m,x,y,z,w,h])=>m==='metal'&&x>330&&x<346&&y>35&&w>3&&h>3);
  assert.equal(pale.length,2);
  for(const [i,[,x,y,,w,h]] of pale.entries()){
    const q=west[i*2];
    assert.ok(Math.abs(x-q.x)<.05&&w<q.w&&y>q.base&&y+h<q.top);
  }
  const poster=signs.find(([,x])=>x>340&&x<341);
  assert.ok(Math.abs(poster[1]-west[2].x)<.05&&poster[5]<west[2].w);
  const tea=signs.find(([,x])=>x>422&&x<424);
  assert.ok(tea[5]/tea[6]>1.55&&tea[1]+tea[5]/2<427);
  assert.ok(Math.abs(tea[1]-openings(415,427)[1].x)<.05);
});

test('fan housings sit on both red caps and outside the apartments',()=>{
  const racks=boxes.filter(([m,x,y,z,w])=>m==='metal'&&y>top&&w>3);
  const cases=boxes.filter(([m,x,y,z,w,h])=>m==='metal'&&y>top&&h>.9);
  assert.equal(racks.length,2);
  assert.deepEqual(racks.map(([,x,y,,w,h])=>cases.filter(([,a,b,,c])=>
    Math.abs(a-x)+c/2<w/2&&Math.abs(b-y-h)<1e-4).length),[3,4]);
  const towers=[931,932].map(i=>W.pts(data.buildings[i][4]));
  for(const [,x,,z,w,,d] of cases){
    for(const u of [x-w/2,x+w/2]){
      assert.ok(!W.inside(p,u,z-d/2));
      assert.ok(towers.every(t=>!W.inside(t,u,z-d/2)));
    }
  }
  const faces=quads.filter(([m,A])=>m==='white'&&A[1]>top);
  assert.ok(faces.length>100&&faces.every(([,A,B,C,D,N])=>N[2]>.99));
});
