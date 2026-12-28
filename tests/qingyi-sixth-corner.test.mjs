import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {compactQingyi} from '../qingyi-fronts.js';
import {sixthCorner,sixthPole,sixthFront} from '../qingyi-sixth-corner.js';
import {eastArmLift} from '../qingyi-east.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),district=W.pts(data.zones[6][3]),p=W.pts(data.buildings[409][4]);
const targets=roofs.filter(t=>t.p.some(([x,z])=>x> -318&&z< -203&&z> -295));
const mesh={},signs=[],posts=[],boxes=[],solids=[];
const model={...W,buf:m=>mesh[m]??=new W.Buf(),box:(...t)=>boxes.push(t),cyl:(...t)=>posts.push(t),
  solid:(...t)=>solids.push(t),sign:(...t)=>signs.push(t)};
for(const D of [{...W.D,eastArm:false},{...W.D,buildings:[]}]){
  sixthCorner({...model,D});
  assert.equal(boxes.length+signs.length+posts.length+solids.length,0);
}
sixthCorner(model);

test('the gate-side 青怡六街 plaque faces both approaches with its pole on the right from the gate',()=>{
  assert.equal(signs.length,2);
  assert.ok(Math.abs(signs[1][4]-signs[0][4]-Math.PI)<1e-7);
  for(const [,x,y,z,a,w,h,opts] of signs){
    assert.ok(x<sixthPole[0]&&z>sixthPole[1]&&y-W.ground(x,z)>2.8);
    assert.ok(w/h>1.7&&opts.streetPlate);
    const words=[];
    opts.draw({scale(){},fillRect(){},fillText:t=>words.push(t)},240,160);
    assert.deepEqual(words,['青怡','6','GREENARY','STREET','街']);
  }
  // Existing palms either side of the hanging sign.
  const palms=W.D.items.filter(([x,z,k])=>k===1&&x>=-1940&&x<=-1920&&z<=-2601&&z>=-2623);
  assert.equal(palms.length,2);
  for(const [X,Z] of palms)for(const [x,z,w,d] of solids){
    assert.ok(Math.hypot(Math.max(0,Math.abs(x-X/10)-w/2),Math.max(0,Math.abs(z-Z/10)-d/2))>.49);
  }
});

test('the scroll rail and camera post stay on the residential side of the driveway',()=>{
  const verify=(x,y,z)=>{
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z)&&W.inside(district,x,z));
    assert.ok(x>=-205&&x<=-191&&z>=-265&&z<=-259);
    assert.equal(eastArmLift(x,z),0);
  };
  for(const [,x,y,z] of [...posts,...boxes,...signs])verify(x,y,z);
  for(const b of Object.values(mesh))for(let i=0;i<b.nv;i++)verify(...b.P.subarray(3*i,3*i+3));
  assert.equal(boxes.filter(t=>t[0]==='white'&&t[5]===.078).length,4);
  assert.equal(solids.length,4);
});

test('the two renderers replace just the run east of the actual 六街2栋 entrance',()=>{
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText(){}},batches={};
  const s={...W,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>batches[m]??=new W.Buf(),box(){}};
  compactQingyi(s,targets);
  const e=s.tops.find(t=>t.bi===409).walkup;
  assert.equal(e.edge,0);
  const ends=[e.x+1.65*e.dx,e.z+1.65*e.dz,...p[1]];
  assert.ok(sixthFront(W.D,...ends));
  assert.equal(sixthFront(W.D,...ends.with(0,ends[0]+.1)),false);
  assert.equal(sixthFront(W.D,...p[0],e.x-1.65*e.dx,e.z-1.65*e.dz),false);
  const old=s.walls.filter(([x,z])=>x> -213&&x< -192&&Math.abs(z+263.07)<.22);
  assert.ok(old.length&&old.every(([x])=>x<e.x-1.5));
  for(const [x,z,w] of solids)assert.ok(x-w/2-e.x>1.47);
});
