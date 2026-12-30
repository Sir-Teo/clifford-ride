import test from 'node:test';
import assert from 'node:assert/strict';
import {breezeProfile,breezeEnd,compactBreeze} from '../breeze-fronts.js';
import compact from '../data/compact.json' with {type:'json'};
import {towerStackIndex} from '../tower-stacks.js';
import {lobbyIndex} from '../tower-entry.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {D,pts,ground,roads,inside,roadGap,lin}=W;
const index=lobbyIndex(D,roads,W),reserve=towerStackIndex(D.buildings,ground);
const zone=i=>D.zones[i<1118?24:23][0];
const get=(b,i)=>breezeProfile(i,b,zone(i));
const models=D.buildings.map(get);
function ring(b){
  const p=pts(b[4]);
  const area=p.reduce((t,[x,z],j)=>{const [u,v]=p[(j+1)%p.length];return t+x*v-u*z},0);
  if(area>0)p.reverse();
  return p;
}
const towers=D.buildings.map((b,i)=>b[0]===2?{i,p:ring(b),b}:null).filter(Boolean);

test('only the two known groups of 栋-labelled towers match the plan signatures',()=>{
  assert.equal(models.filter(Boolean).length,14);
  for(let i=1110;i<1124;i++){
    const b=D.buildings[i],ends=models[i].filter(Boolean);
    assert.equal(ends.length,2);
    assert.equal(ends[0].rainbow,i>=1118);
    assert.equal(ends[0].compact,[1110,1111,1115].includes(i));
    assert.equal(breezeProfile(i,b,zone(i<1118?1118:1110)),null);
    const clone=structuredClone(b);clone[4][1]++;
    assert.equal(get(clone,i),null);
    assert.equal(get([2,b[1]+1,...b.slice(2)],i),null);
    assert.equal(get([2,b[1],1,'4栋',b[4]],i),null);
  }
});

// Reproduce the existing planner in exactly the order used for reservations,
// including non-custom walls and all adjacent tower footprints.
function build(){
  const study=[];
  for(const {i,p,b} of towers){
    let hi=-Infinity;
    for(const [e,[x,z]] of p.entries()){
      const [u,v]=p[(e+1)%p.length],steps=Math.ceil(Math.hypot(u-x,v-z)/2);
      for(let j=0;j<steps;j++)hi=Math.max(hi,ground(x+(u-x)*j/steps,z+(v-z)*j/steps)+.25);
    }
    const lobby=index(i,p,hi),stacks=reserve(i,p,hi);
    for(const [j,[x,z]] of p.entries()){
      const [X,Z]=p[(j+1)%p.length],l=Math.hypot(X-x,Z-z);
      if(l<2)continue;
      const end=models[i]?.[j],k=lobby?.edge===j?1:0;
      const nb=end?.nb??Math.max(1,Math.round(l/3.4));
      const u0=end?.u0??(l>13?0:l>6?3:j%2?2:1);
      const bays=stacks.bays(j,nb,u0,1);
      if(l>5.5)for(let q=0;q<nb;q++){
        if(end?q!==1&&q!==2:(u0+q)%4!==0)continue;
        const first=stacks.balcony(j,nb,q,true);
        if(!end)continue;
        assert.equal(first,1,'paired balcony clear at '+i+'/'+j);
        const w=l/nb,dx=(X-x)/l,dz=(Z-z)/l;
        for(let m=0;m<=3;m++){
          const t=m/3,u=q*w+.18+t*(w-.36);
          const v=1.56*(.42+.58*Math.sqrt(1-(2*t-1)**2));
          assert.ok(roadGap(x+dx*u-dz*v,z+dz*u+dx*v)>.05,'lip over street '+i+'/'+j);
        }
      }
      if(!end)continue;
      assert.equal(bays[3],1);
      const batches={};
      const buf=m=>batches[m]??=new W.Buf();
      breezeEnd({buf,lin},end,{p,hi,k,bays});
      const d=([a,,c])=>((c-z)*(X-x)-(a-x)*(Z-z))/l;
      const u=([a,,c])=>((a-x)*(X-x)+(c-z)*(Z-z))/l;
      study.push({p,i,hi,batches,end,k,d,u,w:l/nb,b});
    }
  }
  return study;
}
const study=build();
const vertex=(b,i)=>b.P.subarray(i*3,i*3+3);

test('all 28 exposed ends have open slats, supported roofs, clear doors and single balcony stacks',()=>{
  assert.equal(study.length,28);
  for(const {i,p,hi,batches,end,k,d,u,w,b} of study){
    const top=hi+b[1]*3.1;
    let peak=0,slats=0,tris=0;
    const nearby=towers.filter(t=>t.i!==i&&t.i>=1110&&t.i<=1123);
    for(const [key,B] of Object.entries(batches)){
      tris+=B.ni/3;
      for(let j=0;j<B.nv;j++){
        const V=vertex(B,j),[x,y,z]=V;
        const offset=d(V),along=u(V);
        if(!(y>=hi+3.1*k-.001))assert.fail('lobby intrusion '+i);
        if(!(y>ground(x,z)+.05))assert.fail('below grade '+i);
        if(roadGap(x,z)<.05)assert.fail('road encroachment '+i);
        if(offset<-.28&&!inside(p,x,z))assert.fail('unsupported pier or plant '+i);
        if(offset>.002&&y<=top&&along>w+.17&&along<w*3-.17&&offset>.165)
          assert.fail('second balcony at '+i);
        if(nearby.some(t=>inside(t.p,x,z)))assert.fail('touching another tower '+i);
        peak=Math.max(peak,y);
        if(y>top+4.2&&offset>1)slats++;
      }
      for(let j=0;j<B.ni;j+=3){
        const [a,m,r]=B.I.subarray(j,j+3);
        const A=vertex(B,a),M=vertex(B,m),R=vertex(B,r);
        const [x,y,z]=M.map((q,k)=>q-A[k]),[X,Y,Z]=R.map((q,k)=>q-A[k]);
        const [nx,ny,nz]=B.N.subarray(4*a,4*a+3);
        const area=(y*Z-z*Y)*nx+(z*X-x*Z)*ny+(x*Y-y*X)*nz;
        if(!(area>.0001))assert.fail('degenerate or reversed face '+i+'/'+end.edge+' '+key+' '+j);
      }
    }
    assert.equal(batches.dquPane.ni,(b[1]-1)*2*6);
    assert.ok(peak>top+4.5&&peak<top+6.2);
    assert.ok(slats>=72);
    assert.ok(tris<2800,'end detail cost '+tris);
  }
});

test('the peach ceramic plinth shares a repeat texture across towers',()=>{
  let sheets=0;
  const mats={plain:{clone:()=>({})}},wall={quad:()=>{}};
  const cv=(w,h)=>{sheets++;return [{w,h},{fillRect(){}}]};
  const tex=(canvas,srgb)=>({...canvas,srgb});
  const env={buf:()=>wall,lin,mats,cv,tex};
  for(const {p,end,hi,k} of [study[0],study.at(-1)]){
    breezeEnd(env,end,{p,hi,k,bays:[Infinity,Infinity,Infinity,1]});
  }
  assert.equal(sheets,1);
  assert.deepEqual(mats.breezeTile.map,{w:256,h:256,srgb:true});
  assert.equal(mats.plain.map,undefined);
});

test('the five tall Breeze towers have a raised central rib and nine exposed beam ends',()=>{
  const tall=study.filter(({end})=>!end.compact&&!end.rainbow);
  assert.equal(tall.length,10);
  for(const {batches:{plain},u,d,w,hi,end} of tall){
    const level=hi+end.floors*3.1+5.05;
    const tips=[];
    for(let j=0;j<plain.nv;j+=4){
      const p=[0,1,2,3].map(k=>vertex(plain,j+k));
      if(!p.every(v=>d(v)>1.2&&v[1]>level+.36))continue;
      const centre=p.reduce((s,v)=>s+u(v),0)/4;
      tips.push(centre);
      const middle=Math.abs(centre-2*w)<.01;
      assert.ok(Math.abs(d(p[0])-(middle?1.69:1.21))<.001);
      assert.ok(Math.abs(Math.max(...p.map(v=>v[1]))-level-(middle?.85:.664))<.001);
    }
    assert.equal(tips.length,9);
    assert.ok(Math.abs(tips[4]-2*w)<.001);
    assert.ok(tips.slice(1).every((x,k)=>x-tips[k]>1.3));
  }
});

test('the compact bowed fronts only replace the sixteen ends of the eight Breeze plans',()=>{
  let towers=0,ends=0;
  for(const t of compact){
    const walls=[],caps=[];
    const face=compactBreeze(t,{quad:(...args)=>walls.push(args)},{quad:(...args)=>caps.push(args)},lin,D);
    if(!face)continue;
    towers++;
    const moved=structuredClone(t);
    moved.p[0][0]+=.01;
    for(const other of [moved,{...t,floors:t.floors+1},{...t,p:t.p.toReversed()}])
      assert.equal(compactBreeze(other,null,null,lin,D),undefined);
    for(let i=0;i<t.p.length;i++){
      walls.length=caps.length=0;
      if(!face(i,t.lo-.2))continue;
      ends++;
      assert.ok(walls.length+caps.length<=20);
      const bows=walls.filter(q=>q[0][1]>t.lo);
      assert.equal(bows.length,9);
      for(let j=0;j<9;j++){
        const q=bows[j],uv=q[5];
        assert.equal(q[7]%16,11);
        assert.equal(uv[3][1],t.floors);
        assert.ok(Math.abs(uv[0][1]-1)<1e-6);
        assert.ok(Math.abs(Math.hypot(...q[4])-1)<1e-6);
        if(j){
          assert.equal(q[7],bows[j-1][7]);
          assert.deepEqual(uv[0],bows[j-1][5][1]);
          assert.deepEqual(q[0],bows[j-1][1]);
        }
      }
      assert.equal(caps.filter(q=>q[4][1]===1).length,3);
      assert.equal(caps.filter(q=>q[4][1]===-1).length,3);
      assert.equal(walls.at(-1)[7]%16,15);
    }
  }
  assert.equal(towers,8);
  assert.equal(ends,16);
});
