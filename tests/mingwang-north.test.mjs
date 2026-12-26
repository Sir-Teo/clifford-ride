import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {first,second,forecourt,mingwangBlocked,plazaLevel} from '../mingwang-site.js';
import {escalatorBCRing,linkRings} from '../mingwang-links.js';
import {makeMingwangPodium} from '../mingwang-podium.js';
import {upperWalk,lowerWalk,gardenDeck,channelDeck} from '../club-water.js';

W.setData(data);
W.prepRoads();

function* edge(p){
  for(const [i,[x,z]] of p.entries()){
    const [X,Z]=p[(i+1)%p.length];
    for(let j=0;j<100;j++)yield[x+(X-x)*j/100,z+(Z-z)*j/100];
  }
}

test('wings 7-1 and 8 cover the residential shells and meet the plaza clear of the club',()=>{
  const north=forecourt[2];
  for(const [j,p] of [first,second].entries()){
    const ring=W.pts(data.buildings[103+j][4]);
    for(const pt of edge(ring))assert.ok(W.inside(p,...pt));
    for(const pt of edge(p))assert.ok(W.inside(north,...pt));
  }
  for(const p of [linkRings[2],linkRings[3],escalatorBCRing]){
    for(const pt of edge(p))assert.ok(W.inside(north,...pt));
  }
  for(const pt of edge(north)){
    assert.ok(W.roadGap(...pt)>8);
    for(const p of [upperWalk,lowerWalk,gardenDeck,channelDeck])assert.ok(!W.inside(p,...pt));
  }
  for(const [a,b,k] of data.items){
    const x=a/10,z=b/10;
    if(!W.inside(north,x,z))continue;
    assert.equal(mingwangBlocked({x,z,k}),k<3);
  }
  assert.equal(mingwangBlocked({x:800.5,z:-781.6,k:1},false),false);
});

test('the arch faces the pool and striped awnings fit beneath the raised cornice',()=>{
  const panels={},signs=[],boxes=[],noop=()=>{};
  makeMingwangPodium({buf:m=>panels[m]??=new W.Buf(),box:(...p)=>boxes.push(p),
    sign:(...p)=>signs.push(p),mats:{mingShops:{}},night:[],walls:[],patch:noop,solid:noop,cyl:noop,
    ground:W.ground,lin:W.lin,rng:W.rng});
  const portals=signs.filter(([label])=>label==='TOILET');
  assert.equal(portals.length,1);
  const [[,x,y,z,turn]]=portals;
  assert.ok(Math.sin(turn)<-.8&&!W.inside(first,x,z)&&W.inside(forecourt[2],x,z));
  assert.ok(y>W.ground(x,z)+3&&y<plazaLevel+5);
  let green=0,blue=0;
  for(const [m,X,Y,Z,w,h,d,c] of boxes)if(Z< -730){
    assert.ok([X,Y,Z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
    if(c==='#416965')blue++;
    if(c==='#208446')green++;
    assert.ok(Y+h<plazaLevel+12);
  }
  assert.equal(green,2);
  assert.equal(blue,3*9*2);
});
