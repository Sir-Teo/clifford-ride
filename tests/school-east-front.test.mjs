import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {schoolDeckHeight} from '../school-garage.js';
import {fuyinDrop} from '../fuyin-grade.js';
import {schoolEastFront} from '../school-east-front.js';
import {schoolEastHedge} from '../school-east-hedge.js';
import {eastLaneLift,eastPlantBlocked,pillars,slabs,mouth,lane,wall,railings,gap,wallX} from '../school-east-plan.js';
import {seg} from '../navigation.js';

W.setData(data);W.prepRoads();
const deck=schoolDeckHeight(W.ground);
const boxes=[],quads=[],walls=[],items=[],canopyLamps=[],mats={schoolTile:{},schoolParking:{},gardenCoil:{}};
const env={ground:W.ground,lin:W.lin,walls,items,canopyLamps,mats,night:[],
  box:(...a)=>boxes.push(a),buf:m=>({quad:(...a)=>quads.push([m,...a])})};
schoolEastFront(env,deck);
const front=quads.length;
schoolEastHedge(env);

test('福荫路 falls below the deck and returns to its old level either side',()=>{
  // Baidu camera heights drop by 2.6 m between the sixth court and the north end.
  for(let z=-575;z<=-440;z+=5){
    const fall=deck-W.ground(413.5,z);
    assert.ok(fall>3&&fall<5.3,z+' '+fall);
  }
  for(let z=-590;z<=-335;z+=5)
    assert.ok(Math.abs(W.ground(413.5,z+5)-W.ground(413.5,z))/5<.09,z);
  for(const [x,z] of [[250,-500],[340,-500],[280,-600],[600,-480],[413,-310],[413,-740]])assert.equal(fuyinDrop(x,z),0);
  // The courts and the asphalt behind them keep their height.
  for(const [x,z] of [[392,-360],[380,-392],[396,-345]])assert.equal(fuyinDrop(x,z),0);
});

test('the slab clears the lane, and every support reaches it from the ground',()=>{
  for(const [,a,b,c,d,n] of quads.slice(0,front))if(n[1]===-1&&a[0]>396)
    for(const [x,y,z] of [a,b,c,d])if(z< -424.5)assert.ok(y-W.ground(x,z)>2.9,[x,y,z]);
  for(const z of pillars){
    const p=boxes.find(b=>b[3]===z&&b[5]>(z>lane.s?1.4:3));
    assert.ok(p&&p[2]<W.ground(400.55,z)&&p[2]+p[5]>deck-1.1);
  }
  assert.ok(slabs[0].s===mouth.n&&slabs[1].n===mouth.s);
});

test('paving follows the walking height',()=>{
  let count=0;
  for(const [m,a,b,c,d,n] of quads.slice(0,front)){
    if(n[1]!==1||m!=='lane'||a[0]<396.5)continue;
    for(const [x,y,z] of [a,b,c,d]){
      const X=x+(x===a[0]?.002:-.002),Z=z+(z===a[2]?.002:-.002);
      assert.ok(Math.abs(y-W.ground(x,z)-eastLaneLift(X,Z))<.002,[m,x,z]);count++;
    }
  }
  assert.ok(count>200);
});

test('the lane under the deck can be walked from the barriers to the gap in the wall',()=>{
  const clear=(x,z)=>walls.every(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]>.34);
  for(const path of [[[405.6,-578],[403.9,-570],[403.9,-528],[402.4,-522],[402.4,-428]],
    [[402.4,-456.8],[408.1,-456.8]]])
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i],n=Math.ceil(Math.hypot(c-a,d-b)/.1);
      for(let j=0;j<=n;j++)assert.ok(clear(a+(c-a)*j/n,b+(d-b)*j/n),[a+(c-a)*j/n,b+(d-b)*j/n]);
    }
  // No trunk stands in the footpath either.
  for(const t of items)if(t.k===0&&t.z<lane.s)assert.ok(t.x-lane.path>.55,[t.x,t.z]);
  assert.ok(!clear(wallX,-500)&&!clear(railings.x,-420)&&!clear(401.4,-480));
  // The public pavement stays free of walls and planting.
  for(let z=-577;z<-330;z+=1)assert.ok(clear(408.1,z));
  assert.ok(gap.n>=wall.s&&gap.s<=railings.n);
});

test('street plants make room without touching the public side',()=>{
  for(const k of [0,1,2]){
    assert.ok(eastPlantBlocked({x:404,z:-500,k}));
    assert.ok(eastPlantBlocked({x:405.6,z:-420,k}));
    assert.ok(!eastPlantBlocked({x:409,z:-584,k}));
    assert.ok(!eastPlantBlocked({x:421,z:-500,k}));
  }
  assert.ok(!eastPlantBlocked({x:404,z:-500,k:4}));
  for(const t of items){
    assert.ok(Number.isFinite(t.x+t.z+t.s));
    assert.ok(t.x<404.9+.6&&t.x>396);
  }
  assert.ok(canopyLamps.every(({h})=>h>1&&h<3.3));
});
