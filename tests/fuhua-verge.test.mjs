import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {bedCentre,bedWidth,fuhuaVerge,inFuhuaVerge} from '../fuhua-verge.js';
import {lensPosition} from '../street-lighting.js';
import {fuhuaEdges} from '../fuhua-paving.js';

W.setData(data);W.prepRoads();
const beds=[],site={...W,box:(...a)=>beds.push(a)};
const items=fuhuaVerge(site);
const old=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const road=W.roads[245];

test('two palm rows stay in the raised strips, clear of the crossing and through lanes',()=>{
  const palms=items.filter(t=>t.k===1);
  assert.equal(palms.length,16);
  for(const [side,dir] of [[0,-1],[1,1]]){
    const row=palms.filter(t=>(t.x-600)*dir>0);
    assert.equal(row.length,8);
    for(const {x,z,s} of row){
      assert.ok(Math.abs((x-fuhuaEdges(z)[side])*dir-bedCentre)<1e-6);
      assert.ok(Math.abs(z+832)>6&&Math.abs(z+854)>4);
      assert.ok(s>.65&&s<.96);
    }
  }
  for(const [,x,y,z,w,h,d] of beds){
    const [l,r]=fuhuaEdges(z);
    assert.ok(y+h>W.ground(x,z)+.28);
    assert.ok(x+w/2<l-.2||x-w/2>r+.2);
    assert.ok(Math.abs(z+854)-d/2>=3.39);
  }
  assert.deepEqual(fuhuaVerge({...site,box:()=>{}}),items);
  assert.deepEqual(fuhuaVerge({...site,roads:[]}),[]);
});

test('parked cars clear the palms, the club approach and road 245',()=>{
  const parked=items.filter(t=>t.k===4);
  const displaced=old.filter(t=>t.k===4&&inFuhuaVerge(t,road));
  assert.equal(displaced.length,5);
  assert.equal(parked.length,displaced.length);
  for(const {x,z,s} of parked){
    const extent=Math.abs(Math.sin(s))*2.4+Math.abs(Math.cos(s));
    const [l,r]=fuhuaEdges(z);
    assert.ok(x+extent<l-1.84||x-extent>r+1.84);
    assert.ok(W.roadGap(x,z)>extent);
    for(const {x:u,z:v,k} of old)if(k===4&&!inFuhuaVerge({x:u,z:v,k},road))
      assert.ok(Math.hypot(x-u,z-v)>5);
  }
  for(const o of old.filter(t=>t.x>619))assert.ok(!inFuhuaVerge(o,road));
});

test('lamp brackets reach over the kerbs towards the road',()=>{
  const lamps=items.filter(t=>t.k===3);
  assert.equal(lamps.length,6);
  for(const lamp of lamps){
    const [l,r]=fuhuaEdges(lamp.z),lens=lensPosition(lamp);
    assert.ok(lens.x>l&&lens.x<r);
    assert.ok(lamp.x<l||lamp.x>r);
  }
});

test('the palms leave a continuous walking strip between the kerb and planter',async()=>{
  const {fuhuaWalk}=await import('../fuhua-walk.js');
  assert.ok(bedCentre+bedWidth/2<=2.09);
  for(const side of [-1,1])for(let k=1050;k<=1750;k++){
    const d=k/10,[x,z,u,v]=W.at(road,d),{offset,turn}=fuhuaWalk(d,side);
    for(const s of [-1,1]){
      const X=x-v*(side*offset+s*turn)+s*.42*u,Z=z+u*(side*offset+s*turn)+s*.42*v;
      const dist=side*(fuhuaEdges(Z,true)[side>0?0:1]-X);
      assert.ok(dist>.19+.32,[X,Z,dist].join());
      if(Z< -837||Z> -826.7)assert.ok(dist+.32<bedCentre-bedWidth/2,[X,Z,dist].join());
      for(const pier of [589,609])assert.ok(Math.abs(Z+832)>1.03||Math.abs(X-pier)>.91,[X,Z].join());
    }
  }
});
