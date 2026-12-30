import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex,roadLift} from '../navigation.js';
import {foodApron,foodApronLift} from '../wonderland-food-apron.js';

W.setData(data);
W.prepRoads();
const {roadH}=roadIndex(W.roads);
const height=(x,z)=>Math.max(roadLift(roadH,x,z,W.roadY),foodApronLift(x,z));

test('the turning pavement behind 568 grades onto 祈福食街 without an abrupt drop',()=>{
  for(const x of [276,279,292.10516,298.13,299.2,300,321,334]){
    const centre=x<299.2?-603-(x-299.2)*3.5/24.2:-603-(x-299.2)*6.6/36.4;
    let h=height(x,centre-6);
    assert.equal(h,W.roadY(W.roads[568].c)+.11);
    for(let i=1;i<=40;i++){
      const y=height(x,centre-6-i*.1);
      assert.ok(h>=y&&h-y<.02,JSON.stringify({x,i,h,y}));
      h=y;
    }
    assert.equal(h,.098);
  }
  assert.ok(foodApronLift(292.10516,-608.63434)>.24);
  assert.equal(foodApronLift(292,-602),0);
  assert.equal(foodApronLift(292,-623),0);
});

test('the apron mesh is continuous, faces upwards and stays off the carriageway',()=>{
  const rows=[];
  foodApron({...W,buf:()=>{
    const row=[];
    rows.push(row);
    return {quad:(...q)=>row.push(q)};
  }});
  assert.equal(rows.length,2);
  assert.ok(rows[0].length>0&&rows[0].length<=44);
  assert.equal(rows[1].length,8);
  for(const quads of rows){
    let last;
    for(const [a,b,c,d,n] of quads){
      if(last)assert.deepEqual([a,d],last);
      assert.ok((b[0]-a[0])*(a[2]-d[2])>0&&n[1]>.99);
      for(const [x,y,z] of [a,b,c,d]){
        assert.ok(W.roadGap(x,z)>1.96);
        assert.ok(Math.abs(y-W.ground(x,z)-foodApronLift(x,z))<.011);
      }
      last=[b,c];
    }
  }
});

test('west and east paving joins transition over a metre',()=>{
  for(const [x,sign] of [[275,-1],[335,1]]){
    for(let i=0;i<=10;i++){
      const h=foodApronLift(x+sign*i/10,-619);
      assert.ok(Math.abs(h-.098*(1-i/10))<1e-6);
    }
  }
});

test('the turn past the Wonder Park balls descends to the restaurant flags',()=>{
  for(const x of [489.3,489.6,492.4,497.3]){
    let h=height(x,-616.52);
    assert.equal(h,.275);
    for(let i=1;i<=53;i++){
      const y=height(x,-616.52-i*.1);
      assert.ok(y<=h&&h-y<.02,JSON.stringify({x,i,y,h}));
      h=y;
    }
    assert.equal(h,.098);
  }
  assert.equal(foodApronLift(478,-620),0);
  assert.equal(foodApronLift(490,-615),0);
  assert.equal(foodApronLift(490,-625),0);
  assert.equal(foodApronLift(525,-622),.098);
});

test('the straight dining walk meets the glass and the inner queue edge',()=>{
  for(let x=336;x<=465;x++){
    const glass=-622-(x-268.3)*2.9/295.5;
    const queue=-614.1-(x-335.6)*1.9/262.8-6.18;
    assert.equal(foodApronLift(x,glass-.02),0);
    assert.equal(foodApronLift(x,glass+.02),.098);
    assert.equal(foodApronLift(x,queue-.02),.098);
    assert.equal(foodApronLift(x,queue+.02),0);
  }
});
