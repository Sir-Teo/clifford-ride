import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadGap} from '../landmarks.js';
import {isSuites,onPlaza,suitesModel,flowers,suitesFacade} from '../wonderland-plaza.js';
import {blocksWonderlandDoors} from '../wonderland-front.js';
import {buildingProfile,shoppingCentre} from '../architecture.js';
import {towerStackIndex} from '../tower-stacks.js';
import {lobbyIndex} from '../tower-entry.js';
import {buildDeck,deckPlan} from '../wonderland-deck.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();
const {buildings}=W.D;
const mall={p:W.pts(buildings[925][4])};
const lobby=lobbyIndex(W.D,W.roads,W),stacks=towerStackIndex(buildings,W.ground);
const towers=buildings.slice(926,950).map((b,i)=>{
  const p=W.pts(b[4]);
  if(p.reduce((s,[x,z],i)=>s+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)>0)p.reverse();
  const model=stacks(926+i,p,Math.max(...p.map(q=>W.ground(...q)))+.25);
  return {p,model,lobby:lobby(926+i,p,model.base,model.podiumHeight-.95)};
});

test('the commercial roof supports level 3 of all 24 towers at one shared height',()=>{
  assert.equal(buildings[925][1],4);
  const profile=buildingProfile(buildings[925]);
  assert.equal(profile.floors,2);
  const changed=structuredClone(buildings[925]);
  changed[4][1]++;
  assert.equal(buildingProfile(changed).floors,4);
  const heights=new Set();
  for(const {model,lobby} of towers){
    assert.equal(model.floors+profile.floors,33);
    assert.equal(model.base,lobby.y);
    assert.ok(Math.abs(model.base-lobby.low-shoppingCentre.threshold)<.0001);
    heights.add(model.base);
  }
  assert.equal(heights.size,1);
});

test('the fitted rooftop details stay inside the podium, clear of walls and lobby approaches',()=>{
  const plan=deckPlan(mall,towers);
  assert.equal(plan.filter(p=>p.kind==='rooflight').length,7);
  assert.equal(plan.filter(p=>p.kind==='plant').length,4);
  assert.equal(plan.filter(p=>p.kind==='bed').length,38);
  for(const {x,z,w,d} of plan){
    for(const u of [-w/2,0,w/2])for(const v of [-d/2,0,d/2]){
      assert.ok(W.inside(mall.p,x+u,z+v));
      assert.ok(!towers.some(t=>W.inside(t.p,x+u,z+v)));
    }
    for(const {lobby:e} of towers)for(let j=0;j<=5.5;j+=.5){
      const u=e.x-j*e.dz,v=e.z+j*e.dx;
      assert.ok(Math.abs(u-x)>w/2+2||Math.abs(v-z)>d/2+2);
    }
  }
});

test('the northwest grid replaces equipment and all plant roots lie in rooftop beds',()=>{
  const plan=deckPlan(mall,towers),plants=[],top=42.08;
  assert.deepEqual(plan.find(a=>a.z===-758),{kind:'rooflight',x:333,z:-758,w:42,d:17});
  const g=new Proxy({},{get:(o,k)=>o[k]??(()=>{})});
  buildDeck({...mall,top},towers,{box(){},cyl(){},buf:()=>new W.Buf(),plants,rng:W.rng,
    patchCanvas:()=>[{},g],texture:()=>null,mats:{}});
  const beds=plan.filter(a=>a.kind==='bed');
  assert.equal(plants.length,beds.length*7);
  for(const [x,z,y] of plants){
    assert.ok(beds.some(a=>Math.abs(x-a.x)<a.w/2&&Math.abs(z-a.z)<a.d/2));
    assert.ok(Math.abs(y-(top-shoppingCentre.parapet+shoppingCentre.finish+.94))<.001);
  }
});

test('all nine planted light sculptures have room for their crowns',()=>{
  assert.equal(flowers.length,9);
  for(const [i,[x,z,h]] of flowers.entries()){
    assert.ok(h>=16&&h<=26);
    assert.ok(roadGap(x,z)>h*.35);
    assert.ok(x+h*.35<516);
    for(const [u,v,H] of flowers.slice(i+1))assert.ok(Math.hypot(x-u,z-v)>(h+H)*.35);
  }
  const props=W.D.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  assert.deepEqual([0,2,4].map(k=>props.filter(t=>t.k===k&&blocksWonderlandDoors(t)).length),[23,40,7]);
  assert.equal(props.filter(onPlaza).length,273);
  assert.ok(!props.some(t=>t.k===3&&(blocksWonderlandDoors(t)||onPlaza(t))));
});

test('only the original Clifford Suites record rotates to front Yingfu Road',()=>{
  const {block,source}=W.D.suitesSite;
  assert.equal(block,buildings[5770]);
  assert.deepEqual(W.pts(block[4]),[[564,-959],[564,-929],[504,-929],[504,-959]]);
  assert.deepEqual(source[4],[5450,-9850,5450,-9300,5160,-9300,5160,-9850]);
  assert.equal(suitesModel(W.D),W.D);
  const changed={...W.D,suitesSite:undefined,buildings:buildings.slice()};
  changed.buildings[5770]=[...source.slice(0,4),source[4].map(x=>x+1)];
  assert.equal(suitesModel(changed),changed);
  for(const [x,z] of [[567,-944],[525,-965],[557,-917],[566,-917]]){
    assert.equal(onPlaza({x,z,k:2}),true);
    assert.ok(!W.inside(W.pts(block[4]),x,z));
  }
});

test('Clifford Suites is separate from the hotel with legible outward signage',()=>{
  const b=buildings[5770];
  assert.deepEqual(buildings.filter(isSuites),[b]);
  assert.ok(!isSuites(buildings[922]));
  let panes=0;
  const signs=[];
  const p=W.pts(b[4]).reverse(),lo=Math.max(...p.map(q=>W.ground(...q)))+.25;
  suitesFacade({p,lo,top:lo+24*4.2+1},{
    ground:W.ground,box:(m,x,y,z,w,h,d)=>assert.ok(w>0&&h>0&&d>0),
    sign:(text,x,y,z)=>{assert.ok(!W.inside(p,x,z));signs.push([text].flat().join(''))},
    buf:()=>({quad:(a,b,c,d,n,uv,col,seed)=>{
      assert.ok([a,b,c,d,n,uv,col,seed].flat(2).every(Number.isFinite));
      panes++;
    }}),RB:Array(6).fill('#fff')
  });
  assert.ok(panes>80);
  assert.ok(signs.includes('祈福缤纷世界')&&signs.includes('CLIFFORD SUITES'));
});
