import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {mingduModel} from '../mingdu-site.js';
import {mapFootprints} from '../ride-charts.js';
import {mingduTrip,mingduSpeed,mingduView} from '../mingdu-ride.js';
import {makeMingduGate,mingduGateMap,mingduGateLift,mingduGatePlants,mingduGateCars} from '../mingdu-gate.js';
import {mingduLift} from '../mingdu-court.js';

W.setData(data);W.prepRoads();
test('Clifford Landmark requires both streets and all eleven mapped plans',()=>{
  assert.equal(mingduModel(W.D),W.D);
  for(const [field,i] of [['roads',20],['roads',649],['buildings',1164],['zones',20]]){
    const copy={...data,[field]:data[field].with(i,[])};
    assert.equal(mingduModel(copy),copy);
  }
  const shops=W.D.mingdu.shops;
  assert.equal(shops.length,14);
  const towers=data.buildings.slice(1154,1165).map(b=>W.pts(b[4]));
  const early=mapFootprints(W),ready=mapFootprints({...W,tops:towers.map(p=>({p}))});
  for(const p of shops){
    assert.ok(early.includes(p)&&ready.includes(p));
    for(const [x,z] of p){
      assert.ok(!towers.some(q=>W.inside(q,x,z)));
      assert.ok(W.roadGap(x,z)>0);
    }
  }
});

test('Two distinct gate lintels and open inbound lane lead to the courtyard',()=>{
  const solids=[],signs=[],paving=[],canopyLamps=[];
  makeMingduGate({canopyLamps,ground:W.ground,lin:W.lin,
    box(m,x,y,z,w,h,d){assert.ok(w>0&&h>0&&d>0&&isFinite(y))},
    cyl(m,x,y,z,r,h){assert.ok(r>0&&h>0&&isFinite(y))},
    solid(x,z,w,d){solids.push([x,z,w,d])},
    sign(name,x,y,z,angle){signs.push({name,x,y,z,angle})},
    buf:m=>({quad:(...args)=>{if(m==='pave')paving.push(args.slice(0,4))}})});
  assert.equal(canopyLamps.length,10);
  assert.ok(canopyLamps.every(l=>l.h>2.4&&l.h<10));
  assert.equal(signs.length,4);
  const street=signs[3];
  assert.deepEqual(street.name,['名杰街','Celebrity Street']);
  assert.ok(street.x< -619.6&&street.z< -209&&street.z> -220&&street.angle===0);
  assert.ok(street.y-W.ground(street.x,street.z)>1.8);
  const pole=solids.find(([x,z])=>x<street.x&&Math.abs(z-street.z)<.05);
  assert.ok(pole&&pole[0]+.9< -619.6);
  assert.deepEqual(signs[2].name,['请勿停车','违者锁车']);
  assert.ok(Math.abs(signs[2].x+607.2)>2);
  const trees=mingduGatePlants().filter(t=>t.k===0);
  assert.equal(trees.filter(t=>t.inner).length,12);
  assert.equal(trees.filter(t=>t.island).length,1);
  assert.equal(trees.length,17);
  const towers=W.D.buildings.slice(1154,1165).map(b=>W.pts(b[4]));
  for(const t of trees){
    assert.ok(!towers.some(p=>W.inside(p,t.x,t.z)));
    assert.ok(Math.abs(t.x+607.2)>3.8);
  }
  const [west,east]=signs;
  assert.ok(west.x<east.x&&west.y<east.y&&west.angle===0&&east.angle===0);
  assert.equal(west.name,'CLIFFORD LANDMARK');
  assert.equal(east.name.replaceAll(' ',''),'祈福名都');
  assert.equal(mingduGateMap.canopies.length,2);
  const area=paving.reduce((sum,[[x,,z],[u,,v],[X,,Z]])=>sum+(v-z)*(X-x)-(u-x)*(Z-z),0);
  assert.ok(Math.abs(area-(276.4*13.35+24.6*50.7+14.4*7.3))<.01);
  for(const quad of paving)for(const [x,y,z] of quad){
    assert.ok(y-W.ground(x,z)>.11&&W.roadGap(x,z)>0,JSON.stringify([x,y,z,W.roadGap(x,z)]));
  }
  for(let z=-134;z>=-192;z-=.25){
    const x=-607.2;
    assert.ok(mingduGateLift(x,z)>.11);
    for(const [u,v,w,d] of solids)assert.ok(Math.abs(u-x)>w/2+.9||Math.abs(v-z)>d/2+.9);
  }
  assert.equal(mingduLift(-607.2,-192,W.ground),mingduGateLift(-607.2,-192));
  for(const a of mingduGateCars()){
    assert.ok(W.roadGap(a.x,a.z)>1.2);
    for(const t of mingduGatePlants())assert.ok(Math.abs(a.x-t.x)>3.45||Math.abs(a.z-t.z)>2);
  }
});

test('Eastbound ride stops facing the gold signs on the north side of the street',()=>{
  const route=mingduTrip(W.roads);
  assert.ok(Math.abs(route.length-242.2)<.01&&route.segments.every(s=>s.r.i===20));
  assert.equal(mingduSpeed,2.04);
  const [x,z]=route.point(route.length);
  assert.ok(Math.abs(x+612.4)<.1&&Math.abs(z+129)<.2);
  const last=route.segments.at(-1),{pan}=mingduView(route.length,0);
  assert.ok(Math.abs(last.heading-pan)<.01);
  assert.equal(mingduTrip([]),null);
});

test('both canopies admit light between ribs above the lintels, with a dark shallow basin below',()=>{
  const boxes=[],lamps=[],heads=[],base=W.ground(-612.4,-170)+.115;
  makeMingduGate({ground:W.ground,lin:W.lin,
    box(m,x,y,z,w,h,d){boxes.push({m,x,y:y-base,z,w,h,d})},
    cyl(m,x,y,z,r,h){
      if(m==='white'&&z>-161&&z< -155&&Math.abs(x+612.4)<1){
        lamps.push([x,z]);
        assert.ok(y+h-base<.77);
      }
      if(m==='metal'&&r===.032)heads.push([x,z]);
    },
    solid(){},sign(){},buf:()=>({quad(){}})});
  assert.equal(lamps.length,12);
  assert.equal(heads.length,5);
  for(const [x,y] of [[-618.41,7.8],[-606.39,9.25]]){
    const roof=(u,z)=>boxes.some(b=>Math.abs(x+u-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2&&
      b.y<y+.05&&b.y+b.h>y+.05);
    for(let j=-2;j<2;j++){
      const u=(j+.5)*1.68;
      assert.ok(!roof(u,-170));
      assert.ok(roof(u,-172)&&roof(u,-168));
    }
  }
});
