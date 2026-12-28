import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {hupanEnv} from '../hupan-kit.js';
import {fitYue} from '../yue-site.js';
import {yueWings} from '../yue-wings.js';
import {starWing,starWindows,starConifer} from '../shan-star-wing.js';
import {starBorder} from '../shan-star.js';
import {circle,outer} from '../shan-star-plan.js';
import {shanGardens} from '../shan-gardens.js';

W.setData(raw);
W.prepRoads();
const sites=W.D.shan.sites,s=fitYue(sites[17],W.ground);
const limits=[raw.estate[0],raw.zones[4][3]].map(W.pts);
function check(x,z){
  for(const limit of limits)assert.ok(W.inside(limit,x,z));
  assert.ok(Math.hypot(x-circle[0],z-circle[1])>outer+1.12);
  assert.ok(W.roadGap(x,z)>4.5);
}
function context(compact){
  const mesh={},parts=[],walls=[],fits=[],trunks=[];
  const env={ground:W.ground,lin:W.lin,rng:W.rng,compact,walls,fits,box:(...a)=>parts.push(a),
    cyl:(...a)=>trunks.push(a),buf:m=>mesh[m]??=new W.Buf()};
  return {mesh,parts,walls,fits,trunks,env};
}

test('Only the west service slot of the apartment by the star gets the six fitted units',()=>{
  assert.deepEqual(sites.filter(starWing).map(t=>t.source),[5445]);
  assert.ok(!starWing({...s,source:5446}));
  const {env,fits}=context(false);
  yueWings(hupanEnv(env,s),s);
  assert.ok(fits.some(([,x,,z])=>x<s.x&&z<s.z));
  assert.ok(!fits.some(([,x,,z])=>x<s.x&&z>s.z));
});

for(const compact of [true,false])test('Six condenser shelves, paired pipes and two projecting bays, compact='+compact,()=>{
  const {env,parts,mesh}=context(compact);
  starWindows(hupanEnv(env,s),s,compact);
  const units=parts.filter(b=>b[4]===.913&&b[5]===.647&&b[6]===.479);
  assert.equal(units.length,6);
  assert.equal(parts.filter(b=>b[4]===.093&&b[5]===18.81).length,2);
  assert.equal(parts.filter(b=>b[5]===2.96&&b[6]===.339).length,2);
  for(const [i,[,x,y,z]] of units.entries()){
    const shelf=parts.find(b=>b[4]===1.142&&b[1]===x&&b[3]===z&&Math.abs(b[2]-y+.113)<1e-6);
    assert.ok(shelf&&Math.abs(shelf[2]+shelf[5]-y)<.01);
    assert.ok(Math.abs(y-s.base-1.76-i*2.96)<1e-6);
    assert.ok(x<s.x&&z>s.z);
    assert.ok(!W.inside(s.p,x,z));
  }
  assert.equal(mesh.dquPane.nv,compact?264:216);
  for(const b of Object.values(mesh))for(let i=0;i<b.nv;i++)check(b.P[3*i],b.P[3*i+2]);
});

test('The narrow conifer clears the round paving, the bay and the older trees',()=>{
  for(const compact of [true,false]){
    const {env,mesh,walls,trunks}=context(compact);
    starConifer(env);
    assert.equal(trunks.length,1);
    assert.equal(walls.length,1);
    const [,x,,z]=trunks[0],b=mesh.hedge;
    assert.equal(b.nv,23*(compact?11:15)*16);
    for(let i=0;i<b.nv;i++){
      const [u,h,v]=b.P.subarray(3*i,3*i+3);
      check(u,v);
      assert.ok(h>W.ground(x,z)+1.63&&h<W.ground(x,z)+14);
      assert.ok(!W.inside(s.p,u,v)&&Math.hypot(u-x,v-z)<1.65);
    }
    const plants=starBorder();
    assert.equal(plants.filter(t=>t.k===2).length,16);
    assert.equal(plants.filter(t=>t.k===1).length,1);
    for(const t of plants)check(t.x,t.z);
    const prior=shanGardens(sites,W.roads,W.D.items);
    assert.equal(prior.length,1620);
    for(const t of prior)if(t.k===0)assert.ok(Math.hypot(t.x-x,t.z-z)>4);
  }
});
