import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import {Buf,inside,pts} from '../world.js';
import {diewuSite} from '../diewu-site.js';
import {walkupPlan} from '../diewu-elevation.js';
import {kangyiRoofPlan,kangyiParapet} from '../kangyi-parapet.js';
import {stairSetback} from '../kangyi-stair.js';

const area=p=>p.reduce((a,[x,z],k)=>{
  const [X,Z]=p[(k+1)%p.length];
  return a+.5*(X*z-x*Z);
},0);
const sites=[];
for(const [bi,b] of data.buildings.entries()){
  const site=diewuSite(b);
  if(!site)continue;
  const p=pts(b[4]);
  if(area(p)<0)p.reverse();
  const edge=site.frontEdge,bay=Math.floor(site.width/6.8);
  const elevations=walkupPlan(p,site,{edge,bay});
  sites.push({p,bi,elevations,cx:site.cx,cz:site.cz,site});
}

test('the coping follows the southern wings with an open notch over each centred landing',()=>{
  let south=0,cut=0,flat=0,tiled=0;
  for(const block of sites){
    const {site,p,elevations,bi}=block;
    const plan=kangyiRoofPlan(block);
    if(site.side==='north'){
      assert.equal(plan,undefined);
      continue;
    }
    south++;
    const {rim,shell,deck,caps}=plan;
    const stair=elevations.findIndex(e=>e.kangyiCentre);
    if(stair>=0){
      cut++;
      const [x,z]=p[stair],[X,Z]=p[(stair+1)%p.length];
      const w=Math.hypot(X-x,Z-z)/elevations[stair].cells.length;
      assert.ok(Math.abs(area(p)-area(shell)-w*stairSetback)<1e-6,bi);
      assert.ok(!caps.has(stair));
    }else assert.deepEqual(shell,p);
    for(const [a,b] of rim)assert.ok(inside(shell,a,b),bi);
    for(const [a,b] of deck)assert.ok(inside(rim,a,b),bi);
    for(const i of caps)assert.ok(elevations[i].long||elevations[i].wing);
    if(caps.size)tiled++;
    else flat++;
  }
  assert.equal(south,92);
  assert.ok(cut>=18&&tiled>30&&flat>30,[cut,tiled,flat]);
});

test('the roof patches stay in their source quadrants, clear of the hatch and stacks',()=>{
  let count=0,stacks=0;
  for(const block of sites){
    const plan=kangyiRoofPlan(block);
    if(!plan)continue;
    const {rim,covers,vents,x,z}=plan;
    for(const square of vents){
      stacks++;
      for(const [a,b] of square(.35)){
        assert.ok(inside(rim,a,b)&&Math.hypot(a-x,b-z)>3,block.bi);
        assert.ok(!covers.some(({piece})=>inside(piece,a,b)),block.bi);
      }
    }
    for(const {piece} of covers){
      count++;
      const side=Math.sign(piece[0][0]-x),end=Math.sign(piece[0][1]-z);
      assert.ok(area(piece)>10&&area(piece)<.28*area(rim),block.bi);
      if(block.bi===1011)assert.deepEqual([side,end],[1,1]);
      if(block.bi===1044)assert.deepEqual([side,end],[-1,1]);
      for(const [i,[a,b]] of piece.entries()){
        const [A,B]=piece[(i+1)%piece.length];
        assert.ok((a-x)*side>1&&(b-z)*end>.5);
        for(let k=0;k<10;k++)assert.ok(inside(rim,a+(A-a)*k/10,b+(B-b)*k/10),block.bi);
      }
    }
  }
  assert.equal(count,14);
  assert.equal(stacks,78);
});

test('flat decks cover the inset exactly once and tile slopes meet at the mitres',()=>{
  let count=0;
  for(const block of sites){
    const {bi}=block,plan=kangyiRoofPlan(block);
    const plain=new Buf(),tile=new Buf(),buf=m=>({plain,tile})[m];
    assert.equal(kangyiParapet({...block,top:32.9,par:1,trim:[1,1,1],buf}),!!plan);
    if(!plan)continue;
    const {rim,caps}=plan;
    const seen=new Set(),edges=new Map();
    let deck=0;
    assert.equal(tile.ni,caps.size*6);
    for(const m of [plain,tile]){
      count+=m.ni/3;
      assert.ok(m.U.subarray(0,m.nv*2).every(Number.isFinite));
      for(let k=0;k<m.ni;k+=3){
        const tri=Array.from(m.I.subarray(k,k+3),i=>{
          assert.ok(i<m.nv);
          return Array.from(m.P.subarray(i*3,i*3+3));
        });
        const id=tri.slice().sort().join('/');
        assert.ok(!seen.has(id),bi+' repeated '+id);
        seen.add(id);
        const [a,b,c]=tri,sub=t=>t.map((v,i)=>v-a[i]);
        const [x,y,z]=sub(b),[u,v,w]=sub(c);
        const cross=[y*w-z*v,z*u-x*w,x*v-y*u];
        assert.ok(Math.hypot(...cross)>1e-6,bi+' degenerate '+id);
        if(tri.every(p=>p[1]===33))deck+=Math.abs(cross[1])*.5;
      }
    }
    for(let k=0;k<tile.nv;k+=4){
      for(const [i,j] of [[0,3],[1,2]]){
        const pos=i=>tile.P.subarray((k+i)*3,(k+i)*3+3).join(',');
        const line=pos(i)+'/'+pos(j);
        edges.set(line,(edges.get(line)||0)+1);
      }
    }
    const joins=[...caps].filter(i=>caps.has((i+1)%block.p.length)).length;
    assert.equal([...edges.values()].filter(t=>t===2).length,joins);
    assert.ok(Math.abs(deck-area(rim))<.003,bi+' deck area '+deck+' vs '+area(rim));
  }
  assert.ok(count<21000,count);
});
