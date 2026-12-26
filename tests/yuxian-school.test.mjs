import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {yuxianSchool,yuxianPlan,yuxianCourts,yuxianShell} from '../yuxian-school.js';

const base=36.32,ground=()=>base-.16;
const batches={},fits=[],signs=[];
const buf=name=>batches[name]??=new W.Buf();
const parts=yuxianSchool({ground,buf,fits,lin:W.lin,sign:(...args)=>signs.push(args)},base);
const area=p=>p.reduce((sum,[x,z],i)=>sum+(z*p[(i+1)%p.length][0]-x*p[(i+1)%p.length][1])/2,0);
const near=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);
const vertex=(b,i)=>b.P.subarray(3*i,3*i+3);

test('Yuxian preserves the surveyed shell minus two courtyards and adds a track lobby',()=>{
  assert.deepEqual(W.pts(data.buildings[3][4]),yuxianShell);
  assert.equal(parts.length,7);
  assert.deepEqual(parts.map(s=>s.floors),[4,6,6,6,6,6,1]);
  assert.ok(parts.every(s=>area(s.p)>0&&s.top===base+s.height&&s.lo<ground()-.3));
  near(parts.slice(0,-1).reduce((n,s)=>n+area(s.p),0),
    area(yuxianShell)+yuxianCourts.reduce((n,p)=>n+area(p),0));
  assert.ok(area(parts.at(-1).p)>440);
  assert.ok(yuxianCourts.length===2&&yuxianCourts.every(p=>area(p)<-700));
  for(let x=1002.01;x<1082;x+=.69)for(let z=228.03;z<331;z+=.69){
    const inside=p=>W.inside(p,x,z);
    const expected=inside(yuxianShell)||inside(yuxianPlan.at(-1).p);
    assert.equal(parts.filter(s=>inside(s.p)).length+yuxianCourts.filter(inside).length,+expected);
  }
});

test('finite outward faces, closed foundations, registered tops and modest mesh cost',()=>{
  let low=Infinity,high=-Infinity,tris=0;
  // The lobby covers shell vertex 7. At ground level its two front
  // corners replace that internal corner in the exterior foundation.
  const outer=yuxianShell.slice(0,7).concat([parts.at(-1).p[0],parts.at(-1).p[3]]);
  const edge=new Set();
  for(const [name,b] of Object.entries(batches)){
    for(let j=0;j<b.nv;j++){
      const [X,Y,Z]=vertex(b,j);
      assert.ok(Number.isFinite(X+Y+Z));
      high=Math.max(high,Y);low=Math.min(low,Y);
      if(Y<ground()-.25)outer.forEach(([x,z],i)=>{
        if(Math.hypot(X-x,Z-z)<.001)edge.add(i);
      });
      if(['foyer','solarium'].includes(name))assert.ok(Y>ground()+.15);
      if(Z>266&&Z<276&&Y>base+2.8&&Y<base+6)
        assert.ok(X<1080.1+(Z-250.4)*1.4/79+.10,'clearance at the covered walk');
    }
    tris+=b.ni/3;
    for(let j=0;j<b.ni;j+=3){
      const [ia,ib,ic]=b.I.subarray(j,j+3);
      const a=vertex(b,ia),B=vertex(b,ib),C=vertex(b,ic);
      const [u,v,w]=B.map((q,k)=>q-a[k]),[x,y,z]=C.map((q,k)=>q-a[k]);
      const [nx,ny,nz]=b.N.subarray(4*ia,4*ia+3);
      assert.ok((v*z-w*y)*nx+(w*x-u*z)*ny+(u*y-v*x)*nz>.001,name+' '+j+' '+a);
    }
  }
  near(high,Math.max(...parts.map(s=>s.top)));
  near(low,Math.min(...parts.map(s=>s.lo)));
  assert.equal(edge.size,outer.length);
  assert.ok(tris<6000,'triangles '+tris);
});

test('both open courts have paving, six levels of galleries and sky above them',()=>{
  for(const p of yuxianCourts){
    const x=(p[0][0]+p[2][0])/2,z=(p[0][1]+p[2][1])/2;
    let paving=0;
    for(const [mat,b] of Object.entries(batches)){
      for(let j=0;j<b.ni;j+=3){
        const tri=Array.from(b.I.subarray(j,j+3),i=>vertex(b,i));
        if(!W.inside(tri.map(([X,,Z])=>[X,Z]),x,z))continue;
        assert.equal(mat,'pave');
        assert.ok(tri.every(([,y])=>y>ground()&&y<base));
        paving++;
      }
    }
    assert.ok(paving>0);
  }
  assert.ok(signs.some(([t])=>t.includes('运动')));
  assert.ok(signs.some(([t])=>t.includes('文明')));
  assert.equal(fits.filter(([,x,y,z])=>x>1025.4&&z<251.4&&y>base+5.45).length,50);
  const B=batches.foyer;
  let lobby=0,gallery=0;
  for(let j=0;j<B.nv;j++){
    const [x,y,z]=vertex(B,j);
    if(y>base+1)continue;
    if(z<243&&x>1028)lobby++;
    if(x>1080&&z>268&&z<274)gallery++;
  }
  assert.equal(gallery,8);
  assert.equal(lobby,16);
});
