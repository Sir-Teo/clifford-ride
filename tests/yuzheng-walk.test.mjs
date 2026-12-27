import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {westCampus} from '../yuzheng-site.js';
import {onYuzhengSports} from '../yuzheng-sports.js';
import {makeYuzhengWalk,yuzhengWalkLift} from '../yuzheng-walk.js';

W.setData(data);W.prepRoads();
const {ground}=W;
const groups={},walls=[],buf=m=>groups[m]??=new W.Buf();
const trees=makeYuzhengWalk({ground,rng:W.rng,walls,buf},westCampus);
const r=W.roads[1049],[[a,b],[c,d]]=r.p;
const slope=(d-b)/(c-a);
const kerb=x=>b+(x-a)*slope+(r.w/2+2.1)*Math.hypot(1,slope);
const lift=(x,z)=>yuzhengWalkLift(x,z,ground);
const y=(x,z)=>ground(x,z)+lift(x,z);
const near=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);

test('Both care-home approaches climb continuously from the original sidewalk',()=>{
  for(const [x,stop] of [[-1395,-26],[-1347,-14]]){
    const start=kerb(x);
    near(lift(x,start-.02),0);
    near(lift(x,start),W.roadY(r.c)+.11);
    for(let z=start;z<stop;z+=.125){
      const h=y(x,z+.125)-y(x,z);
      assert.ok(h>=-1e-5&&h<.125*.085);
      for(const [a,b,c,d] of walls){
        assert.ok(x<Math.min(a,c)-2||x>Math.max(a,c)+2||z<Math.min(b,d)||z>Math.max(b,d));
      }
    }
  }
  for(let z=-55;z<=-8;z+=.5)near(y(-1342.5,z),westCampus.classBase+.03);
  for(let z=-35;z<=-10;z+=.5){
    near(y(-1352,z),westCampus.base-.02);
    for(let x=-1352;x< -1342.5;x+=.25)assert.ok(Math.abs(y(x+.25,z)-y(x,z))<.015);
  }
  for(const [x,z] of [[-1443,-53],[-1432,-25],[-1402,-36],[-1386,-45],[-1358,-48]])
    near(y(x,z),westCampus.base-.02);
});

test('Rendered paving follows the grade, stays off roads and clears the elevated courts',()=>{
  let triangles=0,contacts=0;
  for(const [m,g] of Object.entries(groups)){
    triangles+=g.ni/3;
    for(let i=0;i<g.nv;i++){
      const [x,h,z]=g.P.subarray(3*i,3*i+3);
      assert.ok(Number.isFinite(x+h+z));
      assert.ok(z>=kerb(x)-.0001&&x<=-1342.5&&z<=-8);
      assert.ok(!onYuzhengSports({x,z}));
      if(m!=='pave')continue;
      assert.ok(h>ground(x,z)+.04);
      if(z<kerb(x)+.001){
        contacts++;
        near(h,ground(x,z)+W.roadY(r.c)+.11);
      }
      // The two edges of the retaining beds have vertices on both levels.
      if(Math.min(Math.abs(x+1399.5),Math.abs(x+1390),Math.abs(x+1352))>.01)
        near(h,y(x,z),.003);
    }
  }
  assert.ok(contacts>=8&&triangles<9400);
  assert.ok(trees.length>20&&trees.length<50);
  for(const {x,z,y:h} of trees)assert.ok(z>kerb(x)&&h>=ground(x,z)-.1);
});

test('the guardrail separates the eastern drive from the lower collision surface',()=>{
  for(let z=-34.5;z<=-9.2;z+=.15){
    const blocked=walls.some(([x,a,X,b])=>x===X&&x> -1344&&x<=-1342.5&&z>=a&&z<=b);
    assert.ok(blocked,'open edge at z='+z);
  }
});
