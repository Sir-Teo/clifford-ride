import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {dquSiteIndex} from '../dqu-site.js';
import {dquBuilding} from '../dqu-elevation.js';

W.setData(raw);
W.prepRoads();
const house=[...dquSiteIndex(W.D,W).values()].find(t=>t.members[0]===1348);
const {base,door:{x,z,dx,dz}}=house;

for(const compact of [false,true])test('the right bay has two outward-facing lanterns tied to the beam, compact='+compact,()=>{
  const cells={};
  dquBuilding(house,{...W,bi:1348,base,lo:base-1.8,fits:[],compact,buf:m=>cells[m]??=new W.Buf()});
  const {plain,metal}=cells;
  for(const sign of [-1,1]){
    const centre=2.986+sign*1.28;
    function local(mesh,i){
      const [a,y,b]=mesh.P.subarray(i*3,i*3+3);
      return [(a-x)*dx+(b-z)*dz-centre,y-base,(b-z)*dx-(a-x)*dz];
    }
    const wire=[];
    for(let j=0;j<metal.nv;j++){
      if(metal.C[4*j]!==Math.floor(.054*32768))continue;
      const [u,y,d]=local(metal,j);
      if(Math.abs(u)>.03)continue;
      assert.ok(d>2.36&&d<2.42);
      wire.push(y);
    }
    assert.equal(wire.length,8);
    assert.ok(Math.max(...wire)>3.066-.071&&Math.max(...wire)<3.066);
    assert.ok(Math.min(...wire)<3.066-.397+.18);
    let red=0,gold=0;
    for(let j=0;j<plain.nv;j+=4){
      const [u,y,d]=local(plain,j);
      if(Math.abs(u)>.23||Math.abs(y-2.669)>.16||Math.abs(d-2.39)>.23)continue;
      const colour=plain.C[4*j];
      if(colour===Math.floor(.864*32768))gold++;
      else if(colour===Math.floor(.7*32768)||colour===Math.floor(.875*32768))red++;
      else continue;
      const edge=k=>[0,1,2].map(i=>plain.P[3*(j+k)+i]-plain.P[3*j+i]);
      const [a,b,c]=edge(1),[p,q,r]=edge(2),[X,Y,Z]=plain.N.subarray(j*4,j*4+3);
      assert.ok((b*r-c*q)*X+(c*p-a*r)*Y+(a*q-b*p)*Z>0);
    }
    assert.equal(red,48);
    assert.equal(gold,2);
  }
});
