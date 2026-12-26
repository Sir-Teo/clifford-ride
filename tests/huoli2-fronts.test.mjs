import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {huoli2Profile,huoli2End} from '../huoli2-fronts.js';
import {towerStackIndex} from '../tower-stacks.js';
import {lobbyIndex} from '../tower-entry.js';

W.setData(data);
W.prepRoads();
const {D,lin,ground,inside,roadGap}=W;
const zone='祈福新村活力花园二期',entry=lobbyIndex(D,W.roads,W);
const towers=D.buildings.flatMap((b,i)=>{
  const profile=huoli2Profile(i,b,zone);
  if(!profile)return [];
  const p=W.pts(b[4]);
  let hi=-Infinity;
  for(const [j,[x,z]] of p.entries()){
    const [u,v]=p[(j+1)%p.length],n=Math.ceil(Math.hypot(u-x,v-z)/2);
    for(let q=0;q<n;q++)hi=Math.max(hi,ground(x+(u-x)*q/n,z+(v-z)*q/n)+.25);
  }
  return [{i,b,p,profile,hi,lobby:entry(i,p,hi)}];
});

test('Phase II selects two exact unnamed outlines and stays clear of the named lobby set',()=>{
  assert.equal(D.huoli2,true);
  assert.deepEqual(towers.map(t=>t.i),[5787,5788]);
  for(const {i,b,p,profile,lobby} of towers){
    assert.equal(b[1],33);
    assert.ok(p.every(([x,z])=>inside(W.pts(D.zones[37][3]),x,z)));
    assert.equal(profile.length,p.length);
    assert.equal(profile.filter(t=>t.front).length,1);
    assert.equal(profile.filter(t=>t.service).length,4);
    assert.ok(!lobby);
    const shifted=structuredClone(b);
    shifted[4][0]++;
    assert.equal(huoli2Profile(i,shifted,zone),null);
    assert.equal(huoli2Profile(i,b,zone+'公寓'),null);
    assert.equal(huoli2Profile(i,[2,32,...b.slice(2)],zone),null);
  }
});

test('Twin towers have clear bays, open and enclosed loggias, and a diagonal rooftop core',()=>{
  const reserve=towerStackIndex(D.buildings,ground);
  for(const {i,p,hi,profile} of towers){
    const stacks=reserve(i,p,hi),roof=hi+33*3.1,fits=[];
    let triangles=0;
    for(const end of profile){
      const {edge:j,nb,u0,front}=end;
      const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],L=Math.hypot(X-x,Z-z);
      if(L<2)continue;
      const k=0,bays=stacks.bays(j,nb,u0,1);
      const mesh={},buf=m=>mesh[m]??=new W.Buf();
      huoli2End({buf,lin,fits},end,{p,hi,k,bays,stacks});
      let open=0,closed=0,crown=0,peak=0;
      for(const [m,B] of Object.entries(mesh)){
        B.orient();
        triangles+=B.ni/3;
        for(let a=0;a<B.nv;a++){
          const u=B.P[3*a],y=B.P[3*a+1],v=B.P[3*a+2];
          const d=((v-z)*(X-x)-(u-x)*(Z-z))/L;
          const fail=what=>assert.fail(i+'/'+j+' '+m+' '+what);
          if(!(y>ground(u,v)+.02&&roadGap(u,v)>5))fail('terrain or kerb');
          if(d>.001&&inside(p,u,v))fail('reentrant corner');
          if(d<-.001&&!inside(p,u,v))fail('roof overhang');
          if(Math.abs(d)>.001&&towers.some(t=>i!==t.i&&inside(t.p,u,v)))fail('neighbour');
          if(y>roof+3)crown++;
          if(m==='dquPane'&&front){
            if(d>1.2)closed++;
            if(d<.1&&(y-hi)%3.1<.24)open++;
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
        assert.ok(peak>roof+4.7&&peak<roof+5&&crown>30);
        assert.ok(open>closed&&closed>0&&mesh.rail.nv>32*2*4);
      }
    }
    assert.ok(fits.length>5&&fits.every(([kind,x,y,z])=>kind===3&&y>hi&&!inside(p,x,z)));
    assert.ok(triangles<23000,'tower geometry budget '+triangles);
  }
});
