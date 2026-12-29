import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import roofs from '../data/compact.json' with {type:'json'};
import {deckPlan} from '../wonderland-deck.js';
import {westRing} from '../wonderland-west-plan.js';
import {compactWonderlandDeck} from '../compact-wonderland-deck.js';

const mall=roofs.find(t=>t.mall),p=westRing(mall.p,true);
const towers=roofs.filter(t=>t.st===2&&t.floors===33&&W.inside(p,...t.p[0]));

test('all fitted roof features share the compact slab batch and avoid the west recess',()=>{
  const mesh=new W.Buf();
  compactWonderlandDeck(mall,roofs,{lin:W.lin,inside:W.inside,buf:(...args)=>{
    assert.deepEqual(args,['compactRoof',...mall.p[0]]);
    return mesh;
  }});
  const plan=deckPlan({p},towers);
  assert.equal(towers.length,24);
  assert.equal(plan.length,49);
  const heights=new Map();
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.subarray(3*i,3*i+3);
    assert.ok(x>308&&W.inside(p,x,z)&&y>=mall.top-.001);
    assert.ok(!towers.some(t=>W.inside(t.p,x,z)));
    const site=plan.find(a=>Math.abs(x-a.x)<=a.w/2+.001&&Math.abs(z-a.z)<=a.d/2+.001);
    assert.ok(site);
    heights.set(site,Math.max(y-mall.top,heights.get(site)??0));
  }
  for(const a of plan){
    const h={rooflight:1.93,plant:1.8,bed:1.08}[a.kind];
    assert.ok(Math.abs(heights.get(a)-h)<.001);
  }
  assert.ok(mesh.nv<850&&mesh.ni/3<650);
  assert.ok(mesh.I.subarray(0,mesh.ni).every(i=>i<mesh.nv));
});

test('an incomplete tower group cannot place a bed across a missing tower',()=>{
  compactWonderlandDeck(mall,towers.slice(1),{inside:W.inside,buf:()=>assert.fail()});
});
