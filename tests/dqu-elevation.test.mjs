import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {dquBuilding} from '../dqu-elevation.js';
import {threeStoreyD} from '../dqu-courts.js';
import {dquSiteIndex} from '../dqu-site.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);W.prepRoads();
const plans=[...dquSiteIndex(W.D,W).values()];

function model(t){
  const bins=new Map(),fits=[];
  const buf=m=>{
    if(!bins.has(m))bins.set(m,new W.Buf());
    return bins.get(m);
  };
  dquBuilding(t,{bi:t.members[0],base:t.base,lo:Math.min(...t.p.map(a=>W.ground(...a)))-.6,buf,fits,rng:W.rng,lin:W.lin});
  return {bins,fits};
}

test('windows are inside the wall, with a stable room per opening and no glass over a party wall',()=>{
  let panes=0;
  for(const t of plans){
    const {bins}=model(t);
    const glass=bins.get('dquPane');
    const floors=threeStoreyD(t)?3:4,levels=Array(floors).fill(0);
    const count=t.edges[t.frontEdge].count+t.edges.find(e=>e.kind==='rear').count;
    for(let j=0;j<glass.nv;j+=4){
      const x=glass.P[j*3],z=glass.P[j*3+2],y=glass.P[j*3+1]-t.base;
      const side=t.edges.find(e=>e.dx*glass.N[j*4+2]-e.dz*glass.N[j*4]>126);
      assert.ok(side.kind==='front'||side.kind==='rear');
      assert.ok(W.inside(t.p,x,z));
      const depth=(z-side.z)*side.dx-(x-side.x)*side.dz;
      assert.ok(depth<-.12&&depth>-.21);
      assert.ok(y>0&&y<3.1*floors);
      levels[Math.floor(y/3.1)]++;
      const room=glass.C[j*4+3];
      for(let i=j;i<j+4;i++){
        assert.equal(room,glass.C[i*4+3]);
        assert.ok(0<glass.U[i*2]&&glass.U[i*2]<.25);
        assert.ok(0<glass.U[i*2+1]&&glass.U[i*2+1]<.25);
      }
      panes++;
    }
    assert.deepEqual(levels,Array(floors).fill(count-1));
  }
  assert.equal(panes,8417);
});

test('D meshes have finite, bounded geometry and supported stair heads on every terrace',()=>{
  let triangles=0,southern=0;
  for(const t of plans){
    const {bins,fits}=model(t);
    for(const [name,b] of bins){
      b.orient();
      assert.ok(b.I.subarray(0,b.ni).every(n=>n<b.nv));
      assert.ok(b.U.subarray(0,b.nv*2).every(Number.isFinite));
      assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
      for(let j=0;j<b.nv;j++){
        const [x,y,z]=b.P.subarray(j*3,j*3+3);
        if(y>t.base+13.14)assert.ok(W.inside(t.p,x,z),'unsupported '+name+' '+t.members);
        assert.ok(y<t.base+15.05);
      }
      if(t.estimate)southern+=b.ni/3;else triangles+=b.ni/3;
    }
    assert.ok(fits.every(([kind,x,y,z,a,w,h])=>[kind,x,y,z,a,w,h].every(Number.isFinite)&&w>0&&h>0));
    assert.ok(bins.has('dquTrim')&&bins.has('pave')&&bins.has('metal'));
  }
  assert.ok(southern>0&&southern<52000,'southern D elevation triangle budget');
  assert.ok(triangles<750000,'static D elevation triangle budget');
});

test('continuous D plaster strips preserve the original upright panel area',()=>{
  let area=0,tall=0,triangles=0;
  for(const t of plans){
    const {P,N,nv,ni}=model(t).bins.get('plain');
    triangles+=ni/3;
    for(let i=0;i<nv*3;i+=12){
      const w=Math.hypot(P[i+3]-P[i],P[i+5]-P[i+2]),h=P[i+10]-P[i+1];
      // The same batch includes sloping faces on the 1348 lanterns.
      if(N[i/3*4+1]===0&&w>0&&h>0)area+=w*h;
      if(Math.abs(P[i+1]-t.base)<.001&&h>9.29)tall++;
    }
  }
  // Both versions of the lanterns give this upright-only baseline.
  assert.ok(Math.abs(area-162966.7789)<.02);
  assert.equal(tall,5084);
  assert.ok(triangles<297000);
});
