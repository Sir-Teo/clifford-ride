import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {cquAprons,cquLift,cquGate} from '../cqu-gardens.js';
import {streetRelief} from '../cqu-compact.js';
import {cquPoint,vergeKerb} from '../cqu-site.js';

W.setData(data);
W.prepRoads();
const sites=W.D.cqu.sites;

test('compact C ramps meet both wall depths and the kerb on the walking grade',()=>{
  const bins={};
  cquAprons({...W,buf:m=>bins[m]??=new W.Buf()},sites);
  const {P,nv}=bins.pave,avenue=sites.filter(s=>s.road===4);
  assert.equal(nv,8*avenue.length);
  let relief=0;
  for(const [i,s] of avenue.entries()){
    const depth=j=>(P[i*24+j*3+2]-s.z-(P[i*24+j*3]-s.x)*s.slope)*s.side;
    const at=j=>P[i*24+j*3+1];
    const wall=streetRelief(s)?11.335:11.4;
    if(streetRelief(s))relief++;
    assert.ok(depth(0)<wall&&depth(0)>wall-.08);
    for(const [a,b] of [[1,4],[2,7]]){
      for(let k=0;k<3;k++)assert.equal(P[24*i+a*3+k],P[24*i+b*3+k]);
    }
    const {v:gate,half}=cquGate(s);
    for(const [a,b,c,u] of [[0,1,5,-half],[3,2,6,half]]){
      assert.ok(depth(a)<gate&&depth(c)>gate);
      for(const v of [Math.max(11.34,wall),gate,depth(b)]){
        const [x,z]=cquPoint(s,u,v);
        const [l,r]=v<=depth(b)?[a,b]:[b,c];
        const h=at(l)+(at(r)-at(l))*(v-depth(l))/(depth(r)-depth(l));
        assert.ok(Math.abs(h-W.ground(x,z)-cquLift(x,z,sites,W.ground))<.0001,s.index);
      }
      assert.ok(Math.abs(depth(c)-s.kerb(u)+(s.road===4?2.1:0))<.0001);
    }
  }
  assert.equal(relief,avenue.length);
  // Elsewhere a tiled porch floor meets the cement slab at the planting.
  for(const s of sites.filter(s=>s.road!==4)){
    const {half}=cquGate(s),h=v=>{const [x,z]=cquPoint(s,half-.02,v);return W.ground(x,z)+cquLift(x,z,sites,W.ground)};
    assert.ok(Math.abs(h(11.5)-s.base-.007)<.001&&Math.abs(h(12.4)-s.base-.007)<.001);
    const [x,z]=cquPoint(s,half-.02,vergeKerb(s)-.01);
    assert.ok(Math.abs(cquLift(x,z,sites,W.ground)-.24)<.02);
  }
});
