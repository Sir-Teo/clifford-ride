import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {cuiyiRoof,cuiyiRoofPlan} from '../cuiyi-roofs.js';
import {seg} from '../navigation.js';
import {compactCuiyiEast} from '../cuiyi-east.js';
import {compactSixteen} from '../cuiyi-sixteen.js';
import {sixteenCrown} from '../cuiyi-crowns.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';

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

test('only the twelve matched projections on 十六街 and 十七街 depart from the regular straight profile',()=>{
  const estate=W.pts(W.D.estate[0]),found=[];
  for(const {members:[i],p,site} of pairs){
    const {edge,crown}=cuiyiRoofPlan(i,p,site),walls=qingluPlan(p,{cuiyi:site});
    assert.deepEqual(walls.flatMap((w,j)=>w.crown?[[j,w.crown]]:[]),crown?[[edge,crown]]:[]);
    if(!crown)continue;
    found.push([i,crown]);
    const a=p[edge],b=p[(edge+1)%p.length];
    assert.equal(sixteenCrown([a[0]+.1,a[1]],b),undefined);
    assert.equal(sixteenCrown(b,a),undefined);
    for(const [x,z] of p){
      const south17=[900,901,903].includes(i),north17=[40,913,915].includes(i);
      assert.ok((north17?z> -581&&z< -563:south17?z> -551&&z< -530:z> -521&&z< -470)&&W.inside(estate,x,z));
      assert.ok(estate.every((a,j)=>seg(x,z,a,estate[(j+1)%estate.length])[0]>(north17?322:south17?352:382)));
    }
  }
  assert.deepEqual(found.sort(([a],[b])=>a-b),[[40,'pair'],[43,'pair'],[44,'pair'],[45,'pair'],[50,'pair'],[51,'pair'],[52,'arch'],[900,'pair'],[901,'pair'],[903,'pair'],[913,'pair'],[915,'pair']]);
});

test('the arched stair and paired mouldings appear at the same height on the six compact shells',()=>{
  const roofs=JSON.parse(readFileSync(new URL('../data/compact.json',import.meta.url)));
  const site=()=>{
    const mesh={};
    return {...W,mesh,tops:[],walls:[],fits:[],night:[],mats:{},buf:m=>mesh[m]??=new W.Buf(),box(){},cyl(){},solid(){}};
  };
  const compact=site();
  compactCuiyiEast(compact,roofs);
  compactSixteen(compact,roofs);
  const positions=q=>{
    const result=new Set();
    for(let i=0;i<3*q.nv;i+=3)result.add(q.P.subarray(i,i+3).join());
    return result;
  };
  const shell=positions(compact.mesh.plain),hang=positions(compact.mesh.cloth);
  for(const bi of [43,44,45,50,51,52]){
    const t=compact.tops.find(t=>t.bi===bi);
    const {cuiyi,p,lo,top:lip}=t,top=lip-1,q=site(),Q=q.buf('plain');
    const {edge,front,length}=cuiyiRoofPlan(bi,p,cuiyi),plan=qingluPlan(p,t)[edge];
    const a=p[edge],b=p[(edge+1)%p.length];
    cuiyiRoof({bi,p,site:cuiyi,Q,top,par:1,lin:W.lin,buf:q.buf});
    qingluTrim(plan,{a,b,hi:lo,top,par:1,bi,Q,trim:[1,1,1],tint:[1,1,1],buf:q.buf,rng:W.rng,fits:q.fits});
    const keys=positions(Q);
    for(const k of keys)assert.ok(shell.has(k),bi+': '+k);
    const hit=(offset,d,h)=>{
      const [x,z]=front(offset,-d);
      return keys.has(new Float32Array([x,h,z]).join());
    };
    if(bi===52){
      assert.ok(hit(0,1.242,lip+.982)&&hit(2.1,1.242,lip+.622));
      assert.ok(hit(0,1.125,lip-1.073)&&hit(-1.05,1.125,lip-1.73));
      assert.equal(q.mesh.cloth.nv,(15+6+8+3)*4);
      for(const k of positions(q.mesh.cloth))assert.ok(hang.has(k));
    }else{
      // Twin projecting caps with a clear recess over the middle landing.
      const span=length/6-.437-.19-.298;
      for(const sign of [-1,1]){
        assert.ok(hit(sign*span,1.565,lip+1.129));
        assert.ok(hit(sign*(length/2+.338),1.565,lip+1.129));
      }
      assert.ok(!hit(0,1.565,lip+1.129));
      assert.ok(hit(0,.49,lip+1.08));
    }
  }
});
