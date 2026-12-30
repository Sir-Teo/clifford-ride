import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {mingduProfile,mingduEnd} from '../mingdu-fronts.js';
import {towerStackIndex} from '../tower-stacks.js';
import {lobbyIndex} from '../tower-entry.js';

W.setData(data);
W.prepRoads();
const {D,lin,ground,inside,roadGap}=W;
const zone='祈福名都',entry=lobbyIndex(D,W.roads,W);
const towers=D.buildings.flatMap((b,i)=>{
  const profile=mingduProfile(i,b,zone);
  if(!profile)return [];
  const p=W.pts(b[4]);
  let hi=-Infinity;
  for(const [j,[x,z]] of p.entries()){
    const [u,v]=p[(j+1)%p.length],n=Math.ceil(Math.hypot(u-x,v-z)/2);
    for(let q=0;q<n;q++)hi=Math.max(hi,ground(x+(u-x)*q/n,z+(v-z)*q/n)+.25);
  }
  return [{i,b,p,profile,hi,lobby:entry(i,p,hi)}];
});

test('Eleven source apartments, three pairs with shared walls, eleven lobby reservations',()=>{
  assert.equal(towers.length,11);
  const seams=new Map();
  for(const {i,b,p,profile,lobby} of towers){
    assert.equal(b[1],32);
    assert.equal(profile.length,p.length);
    assert.equal(profile.filter(t=>t.front).length,1);
    assert.equal(profile.filter(t=>t.back).length,1);
    assert.ok(lobby&&!profile[lobby.edge].party);
    const shifted=structuredClone(b);
    shifted[4][0]++;
    assert.equal(mingduProfile(i,shifted,zone),null);
    assert.equal(mingduProfile(i,b,zone+'公寓'),null);
    assert.equal(mingduProfile(i,[2,33,...b.slice(2)],zone),null);
    for(const {party,edge} of profile)if(party)
      seams.set(b[3],[p[edge],p[(edge+1)%p.length]]);
  }
  assert.equal(seams.size,6);
  for(const n of [3,5,10])assert.deepEqual(seams.get(n+'栋'),[...seams.get(n+1+'栋')].reverse());
});

test('Paired open balconies, enclosed rooms, gable trays and crown screens clear all towers and lobbies',()=>{
  const reserve=towerStackIndex(D.buildings,ground);
  for(const {i,p,hi,profile,lobby} of towers){
    const stacks=reserve(i,p,hi),roof=hi+32*3.1,fits=[];
    let triangles=0;
    for(const end of profile){
      const {edge:j,nb,u0,front,party}=end;
      const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],L=Math.hypot(X-x,Z-z);
      if(L<2)continue;
      const k=lobby.edge===j?1:0,bays=stacks.bays(j,nb,u0,1);
      const mesh={},buf=m=>mesh[m]??=new W.Buf();
      mingduEnd({buf,lin,fits},end,{p,hi,k,bays,stacks});
      if(party){
        assert.deepEqual(Object.keys(mesh),['plain']);
        assert.equal(mesh.plain.nv,8);
      }
      let open=0,closed=0,crown=0,peak=0;
      for(const [m,B] of Object.entries(mesh)){
        B.orient();
        triangles+=B.ni/3;
        for(let a=0;a<B.nv;a++){
          const u=B.P[3*a],y=B.P[3*a+1],v=B.P[3*a+2];
          const d=((v-z)*(X-x)-(u-x)*(Z-z))/L;
          const fail=what=>assert.fail(i+'/'+j+' '+m+' '+what);
          if(!(y>ground(u,v)+.02&&roadGap(u,v)>.05))fail('terrain or kerb');
          if(k&&y<lobby.y+2.84)fail('canopy');
          if(d>.001&&inside(p,u,v))fail('reentrant corner');
          if(d>.001&&y<hi+7.6&&D.mingdu.shops.some(s=>inside(s,u,v)))fail('shop return');
          if(d<-.001&&!inside(p,u,v))fail('roof overhang');
          if(Math.abs(d)>.001&&towers.some(t=>i!==t.i&&inside(t.p,u,v)))fail('neighbour');
          if(y>roof+3)crown++;
          if(m==='dquPane'&&front){
            if(d>1.2)closed++;
            if(d<.1&&(y-hi)%3.1<.24)open++;
            if(end.retail&&y<hi+9&&d>.2)fail('retail wing');
          }
          peak=Math.max(peak,y);
        }
        for(let a=0;a<B.ni;a+=3){
          const k=B.I[a],l=B.I[a+1],r=B.I[a+2];
          const diff=t=>[0,1,2].map(j=>B.P[t*3+j]-B.P[k*3+j]);
          const [u,v,w]=diff(l),[A,C,E]=diff(r),[nx,ny,nz]=B.N.subarray(k*4,k*4+3);
          if(!((v*E-w*C)*nx+(w*A-u*E)*ny+(u*C-v*A)*nz>.00001))
            assert.fail('invalid face '+i+'/'+j+' '+m);
        }
      }
      if(front){
        assert.ok(peak>roof+5&&peak<roof+5.5&&crown>200);
        assert.ok(open>closed&&closed>0&&mesh.rail.nv>32*2*4);
      }
    }
    assert.ok(fits.length>5&&fits.every(([kind,x,y,z])=>kind===3&&y>hi&&!inside(p,x,z)));
    assert.ok(triangles<18000,'tower geometry budget '+triangles);
  }
});

test('wing ribbons have a continuous shadow above the lintel and gables share two vertical runs',()=>{
  for(const {p,hi,profile} of towers){
    for(const end of profile.filter(e=>e.wing||e.gable)){
      const quads=[];
      const buf=m=>({quad:(a,b,c)=>quads.push({m,y:a[1]-hi,h:c[1]-a[1],w:Math.hypot(a[0]-b[0],a[2]-b[2])})});
      mingduEnd({buf,lin},end,{p,hi,k:0,stacks:{balcony:()=>3}});
      const near=(a,b)=>Math.abs(a-b)<1e-6;
      if(end.gable){
        const runs=quads.filter(q=>q.m==='plain'&&q.h>80&&near(q.w,.046));
        assert.equal(runs.length,2);
        assert.ok(runs.every(q=>near(q.y+q.h,32*3.1)));
      }else{
        const ribbons=quads.filter(q=>q.m==='metal'&&near(q.h,2.35));
        const lintels=quads.filter(q=>q.m==='plain'&&near(q.h,.125));
        assert.ok(ribbons.length>=58&&ribbons.length===lintels.length);
        assert.ok(ribbons.every(q=>lintels.some(t=>near(t.y,q.y+1.98)&&near(t.w,q.w))));
      }
    }
  }
});
