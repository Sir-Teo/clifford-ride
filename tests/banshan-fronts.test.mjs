import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {banshanProfile,banshanEnd} from '../banshan-fronts.js';
import {towerStackIndex} from '../tower-stacks.js';
import {lobbyIndex} from '../tower-entry.js';

W.setData(data);
W.prepRoads();
const {D,ground,lin,inside,roadGap}=W;
const zone='祈福·半山臻品',entry=lobbyIndex(D,W.roads,W);
const towers=D.buildings.flatMap((b,i)=>{
  const ends=banshanProfile(i,b,zone);
  if(!ends)return [];
  const p=W.pts(b[4]);
  let hi=-Infinity;
  p.forEach(([x,z],j)=>{
    const [u,v]=p[(j+1)%p.length],n=Math.ceil(Math.hypot(u-x,v-z)/2);
    for(let q=0;q<n;q++)hi=Math.max(hi,ground(x+(u-x)*q/n,z+(v-z)*q/n)+.25);
  });
  return [{b,i,ends,p,hi,lobby:entry(i,p,hi)}];
});

test('Only the three numbered 半山臻品 footprints match, facing the wooded southwest',()=>{
  assert.deepEqual(towers.map(t=>t.b[3]),['3栋','1栋','2栋']);
  for(const {b,i,p,ends,lobby} of towers){
    assert.equal(ends.length,p.length);
    assert.equal(b[1],32);
    assert.equal(ends.flatMap(s=>s.stacks).length,8);
    assert.ok(ends[lobby.edge].side);
    for(const s of ends.filter(t=>t.forest||t.school)){
      const [x,z]=p[s.edge],[u,v]=p[s.edge+1];
      const length=Math.hypot(u-x,v-z);
      assert.ok(s.forest?u>x&&v>z&&length>19&&length<20:u<x&&v<z&&length>25&&length<26);
    }
    const shifted=structuredClone(b);
    shifted[4][1]++;
    assert.equal(banshanProfile(i,shifted,zone),null);
    assert.equal(banshanProfile(i,b,'祈福名都'),null);
    assert.equal(banshanProfile(i,[2,33,...b.slice(2)],zone),null);
  }
});

test('Balconies, corner glass, screened core and roof frames retain road, lobby and hill clearances',()=>{
  const reserve=towerStackIndex(D.buildings,ground);
  for(const {i,p,ends,hi,lobby} of towers){
    const stacks=reserve(i,p,hi),fits=[];
    let tris=0;
    for(const s of ends){
      const {edge:j,nb,u0}=s,k=lobby.edge===j?1:0;
      const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],L=Math.hypot(X-x,Z-z);
      const mesh={},buf=m=>mesh[m]??=new W.Buf(),bays=stacks.bays(j,nb,u0,1);
      banshanEnd({buf,lin,fits},s,{p,hi,k,bays,stacks});
      const fail=msg=>assert.fail(i+'/'+j+' '+msg);
      let high=0,returns=0;
      if(s.side)assert.equal(mesh.rail.nv,(31-k)*4);
      if(s.forest||s.school)assert.equal(mesh.rail.nv,31*6*4);
      for(const [mat,B] of Object.entries(mesh)){
        B.orient();
        tris+=B.ni/3;
        for(let q=0;q<B.nv;q++){
          const u=B.P[q*3],y=B.P[q*3+1],v=B.P[q*3+2];
          const d=((v-z)*(X-x)-(u-x)*(Z-z))/L;
          if(!(ground(u,v)+.025<y&&roadGap(u,v)>.15))fail('grade or kerb');
          if(k&&y<lobby.y+2.84)fail('entrance');
          if(d>.001&&inside(p,u,v))fail('re-entrant corner');
          if(d<-.001&&!inside(p,u,v))fail('unsupported screen');
          if(mat==='dquPane'&&d>.5)returns++;
          high=Math.max(high,y-hi);
        }
        for(let t=0;t<B.ni;t+=3){
          const [a,b,c]=B.I.subarray(t,t+3);
          const diff=q=>[0,1,2].map(k=>B.P[q*3+k]-B.P[a*3+k]);
          const [u,v,w]=diff(b),[U,V,R]=diff(c),[nx,ny,nz]=B.N.subarray(a*4,a*4+3);
          if(!((v*R-w*V)*nx+(w*U-u*R)*ny+(u*V-v*U)*nz>.00001))fail('invalid '+mat+' face');
        }
      }
      if(s.school||s.forest){
        assert.ok(returns>31*4);
        assert.ok(high>32*3.1+(s.school?4:3)&&high<32*3.1+5);
      }
    }
    assert.ok(tris<19500);
    assert.ok(fits.length>5&&fits.every(([type,x,y,z])=>type===3&&y>hi&&!inside(p,x,z)));
  }
});
