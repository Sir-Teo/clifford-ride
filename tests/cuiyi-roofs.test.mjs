import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {cuiyiRoof,cuiyiRoofPlan} from '../cuiyi-roofs.js';
import {qingluPlan} from '../qinglu-elevation.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const pairs=[...new Set(cuiyiIndex(W.D.buildings,W.roads).values())];
const area=p=>Math.abs(p.reduce((sum,[x,z],i)=>{
  const [u,v]=p[(i+1)%p.length];
  return sum+x*v-z*u;
},0)/2);

test('翠怡居 · each shared wall receives one deck and a crown suited to its plan',()=>{
  assert.equal(pairs.length,74);
  let narrow=0,twin=0,wide=0;
  for(const {members:[bi],p,site} of pairs){
    const plan=cuiyiRoofPlan(bi,p,site);
    assert.ok(plan,bi);
    const {x,z,rim,edge,front}=plan;
    assert.ok(W.inside(rim,x,z));
    assert.ok(area(p)-area(rim)>15);
    for(const [u,v] of rim)assert.ok(W.inside(p,u,v));
    const tiles=qingluPlan(p,{cuiyi:site});
    assert.deepEqual(tiles.flatMap((t,i)=>t.pediment?[i]:[]),plan.wide?[edge]:[]);
    if(plan.wide){
      wide++;
      assert.ok(plan.length>=12&&plan.length<13);
      assert.ok(site.seams.includes(edge));
    }else if(plan.twin){
      twin++;
      assert.equal(edge,site.frontEdge);
      for(const u of [-1.22,-1.02,1.02,1.22])for(const v of [.24,4.22])
        assert.ok(W.inside(p,...front(u,v)));
    }else narrow++;
  }
  assert.deepEqual([narrow,twin,wide],[20,21,33]);
  assert.equal(cuiyiRoof({bi:843,p:W.pts(W.D.buildings[843][4])}),false);
  assert.equal(cuiyiRoofPlan(40,[[0,0],[1,0],[1,1],[0,1]],pairs[0].site),undefined);
});

test('repair areas respect the roof recesses and leave the central hatch clear',()=>{
  const hits=[];
  for(const {members:[i],p,site} of pairs){
    const {cover,rim,x,z}=cuiyiRoofPlan(i,p,site);
    if(!cover)continue;
    const {piece,side,end}=cover;
    assert.ok(area(piece)>20&&area(piece)<area(rim)*.28);
    for(const [j,[a,b]] of piece.entries()){
      const [c,d]=piece[(j+1)%piece.length];
      assert.ok((a-x)*side>.9&&(b-z)*end>.35);
      for(let t=0;t<1;t+=.1)assert.ok(W.inside(rim,a+(c-a)*t,b+(d-b)*t));
    }
    hits.push([i,side,end]);
  }
  assert.deepEqual(hits.sort(([a],[b])=>a-b),[
    [44,1,1],[49,1,1],[50,1,1],[57,1,-1],[79,-1,1],[80,-1,-1],[87,1,1],
    [848,1,1],[849,-1,1],[850,1,1],[854,1,-1]
  ]);
});

test('the roof mesh spans the inset area exactly, without degenerate faces or duplicate triangles',()=>{
  let count=0;
  for(const {members:[bi],p,site} of pairs){
    const Q=new W.Buf(),tiles=new W.Buf(),plan=cuiyiRoofPlan(bi,p,site);
    const top=32.95,floor=33,buf=m=>{assert.equal(m,'tile');return tiles};
    assert.ok(cuiyiRoof({bi,p,site,Q,top,par:1,lin:W.lin,buf,cx:plan.x,cz:plan.z}));
    assert.equal(tiles.ni,plan.wide?24:0);
    let deck=0;
    const seen=new Set();
    for(const mesh of [Q,tiles]){
      const {P,I,nv,ni,U}=mesh;
      count+=ni/3;
      assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
      assert.ok(U.subarray(0,nv*2).every(Number.isFinite));
      for(let k=0;k<ni;k+=3){
        const vs=Array.from(I.subarray(k,k+3),j=>{
          assert.ok(j<nv);
          return Array.from(P.subarray(3*j,3*j+3));
        });
        const key=vs.slice().sort().join('/');
        assert.ok(!seen.has(key),'duplicate triangle at '+bi);
        seen.add(key);
        const [a,b,c]=vs;
        const [u,v,w]=a.map((n,j)=>n-b[j]),[l,m,n]=a.map((t,j)=>t-c[j]);
        assert.ok(Math.hypot(v*n-w*m,w*l-u*n,u*m-v*l)>.00001,'degenerate face '+bi);
        if(vs.every(t=>t[1]===floor))deck+=Math.abs(w*l-u*n)/2;
      }
    }
    assert.ok(Math.abs(deck-area(plan.rim))<.005,bi);
  }
  assert.ok(count<=18500,String(count));
});
