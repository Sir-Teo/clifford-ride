import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {cquApproaches,cquLift} from '../cqu-gardens.js';
import {mouthCorner,mouthCut,hedgeTurn,cornerLift,corners} from '../cqu-mouths.js';
import {cornerBikes} from '../cqu-growth.js';

W.setData(data);W.prepRoads();
const {ground,roads,roadY,D}=W,sites=D.cqu.sites,limit=(s,u)=>s.kerb(u);
const parts={lane:new W.Buf(),kerb:new W.Buf(),hedge:new W.Buf()};
const env={ground,roads,roadY,lin:W.lin,buf:m=>parts[m]};
const made=cquApproaches(sites,ground).gaps.filter(g=>{
  const n=corners.length;
  if(g.s.road!==4)mouthCorner(env,g,limit,.124);
  return corners.length>n;
});

test('the kerb turns at both sides of 二街 to 十街, south of 一街 and north of 七街',()=>{
  assert.equal(made.length,16);
  for(const g of made)assert.ok(g.end&&g.s.last&&g.s.x+g.U>585);
  for(const z of [-533.7,-493.2,-452.6,-412.1,-371.6,-329.8,-289])assert.ok(mouthCut(z));
  for(const z of [-553,-513,-470,-350,-310,-205])assert.ok(!mouthCut(z));
});

test('the corners keep clear of both lanes and are walked at footway height',()=>{
  const avenue=x=>600.7+.00395*(x+575.4),top=roadY(roads[230].c)+.12;
  const p=parts.kerb.P.subarray(0,parts.kerb.nv*3);
  let high=0;
  for(let i=0;i<p.length;i+=3){
    const [x,y,z]=[p[i],p[i+1],p[i+2]];
    assert.ok(avenue(z)-x>4.45,'kerb inside the avenue');
    const h=y-ground(x,z);
    assert.ok(h>-.01&&h<top+.01);
    high=Math.max(high,h);
  }
  assert.ok(Math.abs(high-top)<.01);
  // Inside the turn of each corner, then out on the street.
  for(const [c,k] of [[-533.7,-1],[-533.7,1],[-452.6,-1],[-452.6,1],[-329.8,1]]){
    const z=c+k*4.3,x=avenue(z)-6.1;
    assert.ok(Math.abs(cornerLift(x,z)-top)<1e-9);
    assert.ok(Math.abs(cquLift(x,z,sites,ground)-top)<1e-9);
    assert.equal(cornerLift(x,c+k*1.5),0);
  }
});

test('the hedge south of 七街 follows the turn and stays behind its kerb',()=>{
  const t=hedgeTurn(-364.5,-335.5);
  assert.equal(t.a,-364.5);
  assert.ok(t.b>-335&&t.b< -333);
  assert.equal(t.bend(-350),0);
  assert.ok(t.bend(t.b)>.3&&t.bend(t.b)<.8);
});

test('the rows of bicycles at the corners leave the mapped lanes free',()=>{
  for(const [x,z,,n] of cornerBikes)for(let i=0;i<n;i++)for(const d of [-.85,.85]){
    const gap=W.roadGap(x+.1+i*.5,z+d);
    assert.ok(gap>-.06,[x,z,i,gap]);
  }
});
