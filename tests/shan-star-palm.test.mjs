import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {circle,outer} from '../shan-star-plan.js';
import {circlePlanting,starPalm,redPost,southLamp} from '../shan-star-palm.js';
import {courtLift,courtBanks} from '../shan-court.js';

W.setData(data);
W.prepRoads();
const [x,z]=circle,base=W.ground(x,z);
const limits=[data.estate[0],data.zones[4][3]].map(W.pts);
const check=(X,Z)=>limits.forEach(p=>assert.ok(W.inside(p,X,Z)));
const walls=[],fans=[],stems=[];
starPalm({ground:W.ground,walls,box(m,x,y,z){check(x,z)},
  mesh(g,u,v,w){
    const {position:p,normal:n}=g.attributes;
    const fan=g.type==='BufferGeometry';
    if(fan)fans.push(g);
    for(let i=0;i<p.count;i++){
      const X=u+p.getX(i),Y=v+p.getY(i),Z=w+p.getZ(i);
      check(X,Z);
      if(!fan)continue;
      const radius=Math.hypot(X-x,Z-z);
      assert.ok(radius<3.65&&Y>base+2.25&&Y<base+9.1);
      assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.99);
      if(i===0)assert.deepEqual(stems.at(-1),[X,Y,Z]);
    }
  },
  bar(a,b){stems.push(b)}
});

test('The fans meet their stalks and all split blades have two faces at each crease',()=>{
  assert.equal(stems.length,34);
  assert.equal(fans.length,stems.length);
  for(const g of fans){
    assert.equal(g.index.count,19*8*3);
    assert.equal(new Set(g.index.array).size,g.attributes.position.count);
  }
  const bed=circlePlanting().filter(t=>Math.hypot(t.x-x,t.z-z)<2.16);
  assert.equal(bed.length,24);
  assert.ok(bed.every(t=>t.k===2&&t.c[1]>t.c[0]&&t.lift>.35));
  assert.ok(!courtBanks().some(t=>t.k===1&&t.x===x&&t.z===z));
});

test('The hydrant and south lamp stay in the verge, outside the stone circle and uphill walk',()=>{
  assert.equal(walls.length,2);
  for(const [i,[X,Z]] of [redPost,southLamp].entries()){
    check(X,Z);
    const [a,b,c,d]=walls[i];
    assert.ok(a<X&&c>X&&b===Z&&d===Z);
    assert.ok(Math.hypot(X-x,Z-z)>outer+.3);
    assert.equal(courtLift(X,Z,W.ground),0);
    assert.ok(W.roadGap(X,Z)>5);
    for(const t of courtBanks())if(t.k<2)assert.ok(Math.hypot(t.x-X,t.z-Z)>1);
  }
});
