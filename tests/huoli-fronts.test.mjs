import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {compactHuoli,huoliProfile,huoliEnd} from '../huoli-fronts.js';
import {towerStackIndex} from '../tower-stacks.js';
import {lobbyIndex} from '../tower-entry.js';

W.setData(data);
W.prepRoads();
const {D,lin,ground,roadGap,inside}=W;
const zone='祈福新村活力花园',rows=D.buildings.map((b,i)=>huoliProfile(i,b,zone));
const lobbyAt=lobbyIndex(D,W.roads,W),reserve=towerStackIndex(D.buildings,ground);

function model(i){
  const b=D.buildings[i],p=W.pts(b[4]);
  if(p.reduce((area,[x,z],j)=>{
    const [u,v]=p[(j+1)%p.length];
    return area+x*v-u*z;
  },0)>0)p.reverse();
  let hi=-Infinity;
  p.forEach(([x,z],j)=>{
    const [u,v]=p[(j+1)%p.length],n=Math.ceil(Math.hypot(u-x,v-z)/2);
    for(let k=0;k<n;k++)hi=Math.max(hi,ground(x+(u-x)*k/n,z+(v-z)*k/n)+.25);
  });
  return {i,b,p,hi,lobby:lobbyAt(i,p,hi),ends:rows[i]};
}
const towers=Array.from({length:12},(_,i)=>model(i+875));

test('Phase I uses three shared pairs and six wrapping forms, with no Phase II match',()=>{
  assert.equal(rows.filter(Boolean).length,12);
  for(const {i,b,p,ends} of towers){
    assert.equal(ends.length,p.length);
    assert.equal(ends.filter(t=>t.party).length,i<881?1:0);
    for(const flag of ['lake','street','shoulder'])assert.equal(ends.filter(t=>t[flag]).length,1);
    assert.equal(huoliProfile(i,b,zone+'二期'),null);
    const clone=structuredClone(b);clone[4][2]++;
    assert.equal(huoliProfile(i,clone,zone),null);
    assert.equal(huoliProfile(i,[2,33,...b.slice(2)],zone),null);
  }
  for(const [i,j] of [[0,1],[2,3],[4,5]]){
    const seam=({p,ends})=>{
      const a=ends.findIndex(t=>t.party);
      return [p[a],p[(a+1)%p.length]];
    };
    assert.deepEqual(seam(towers[i]),seam(towers[j]).reverse());
    assert.notEqual(towers[i].ends.find(t=>t.lake).left,towers[j].ends.find(t=>t.lake).left);
  }
});

test('clipped bays, straight balcony rails and supported trellises avoid neighbours and entrances',()=>{
  let pairs=0,secondary=0,skips=0,tiles=0;
  const mats={plain:{clone:()=>({})}};
  const cv=(w,h)=>{tiles++;return [{w,h},{fillRect(){}}]};
  for(const {i,p,hi,lobby,ends} of towers){
    const stacks=reserve(i,p,hi),roof=hi+18*3.1;
    let triangles=0;
    for(const end of ends){
      const {edge:j,nb,u0}=end;
      const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],length=Math.hypot(X-x,Z-z);
      if(length<2)continue;
      const k=lobby.edge===j?1:0,bays=stacks.bays(j,nb,u0,1);
      const batches={},buf=m=>batches[m]??=new W.Buf();
      huoliEnd({buf,lin,mats,cv,tex:(c,srgb)=>({...c,srgb})},end,{p,hi,k,bays,stacks});
      const primary=end.street||end.lake;
      if(primary){
        assert.equal(bays[0],1);assert.equal(bays[4],1);
        assert.equal(batches.rail.nv,2*17*3*4);
        pairs++;
      }else if(end.shoulder){
        assert.equal(batches.rail.nv,17*3*4);
        secondary++;
      }else if(end.party){
        assert.deepEqual(Object.keys(batches),['huoliBrick','plain']);
        skips++;
      }
      let peak=0,slats=0;
      for(const [m,B] of Object.entries(batches)){
        B.orient();triangles+=B.ni/3;
        assert.ok(B.U.subarray(0,B.nv*2).every(Number.isFinite));
        for(let j=0;j<B.nv;j++){
          const [a,y,c]=B.P.subarray(3*j,3*j+3);
          const offset=((c-z)*(X-x)-(a-x)*(Z-z))/length;
          const place=i+'/'+end.edge+' '+m;
          if(!(y>ground(a,c)+.03&&roadGap(a,c)>.1))assert.fail('terrain or kerb intrusion '+place);
          if(k&&y<lobby.y+2.84)assert.fail('door canopy intrusion '+place);
          if(offset>.001&&inside(p,a,c))assert.fail('projection through host '+place);
          if(offset<-.01&&!inside(p,a,c))assert.fail('unsupported roof member '+place);
          if(Math.abs(offset)>.001&&towers.some(t=>i!==t.i&&inside(t.p,a,c)))
            assert.fail('adjacent tower intrusion '+place);
          if(y>roof+3&&offset>1.3)slats++;
          peak=Math.max(peak,y);
        }
        for(let t=0;t<B.ni;t+=3){
          const [a,b,c]=B.I.subarray(t,t+3);
          const diff=q=>[0,1,2].map(k=>B.P[q*3+k]-B.P[a*3+k]);
          const [u,v,w]=diff(b),[U,V,R]=diff(c),[nx,ny,nz]=B.N.subarray(a*4,a*4+3);
          if(!((v*R-w*V)*nx+(w*U-u*R)*ny+(u*V-v*U)*nz>.00001))assert.fail('invalid face '+i+'/'+j+' '+m);
        }
      }
      if(primary||end.shoulder)assert.ok(peak>roof+3.4&&peak<roof+5.2&&slats>=24);
    }
    assert.ok(triangles<9500,'tower geometry budget '+triangles);
  }
  assert.equal(tiles,1);
  assert.deepEqual(mats.huoliBrick.map,{w:256,h:256,srgb:true});
  assert.equal(mats.plain.map,undefined);
  assert.deepEqual([pairs,secondary,skips],[24,12,6]);
});

test('compact Phase I glazing stops at the top slab under matching open frames',()=>{
  const matches=compact.filter(t=>compactHuoli(t,null,null,lin));
  assert.equal(matches.length,12);
  for(const t of matches){
    const moved=structuredClone(t);
    moved.p[1][0]+=.01;
    assert.equal(compactHuoli(moved,null,null,lin),undefined);
    assert.equal(compactHuoli({...t,top:t.top+1},null,null,lin),undefined);
    const walls=new W.Buf(),roof=new W.Buf(),draw=compactHuoli(t,walls,roof,lin);
    for(let i=0;i<t.p.length;i++)assert.ok(draw(i,t.lo-.2));
    const peak=b=>Math.max(...b.P.subarray(0,b.nv*3).filter((_,j)=>j%3===1));
    assert.ok(Math.abs(peak(walls)-t.lo-18*3.1)<.001);
    assert.ok(Math.abs(peak(roof)-t.lo-18*3.1-5.1)<.001);
    const lights=walls.C.subarray(0,walls.nv*4).filter((_,j)=>j%4===3);
    assert.ok(lights.some(x=>x%16===11)&&lights.some(x=>x%16===13));
  }
});
